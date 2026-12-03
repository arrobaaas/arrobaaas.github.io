/**
 * check-links.mjs — busca enlaces rotos en el sitio armado (_site/).
 * 1. Levanta un servidor estático mínimo sobre _site/.
 * 2. Recorre todas las páginas con linkinator (internos + externos).
 * 3. Revisa además los enlaces que viven en content/projects.json (demos y repos),
 *    porque esos se pintan con JavaScript y un rastreador no los ve en el HTML.
 * Uso: npm run links   (requiere `npm run build:site` antes)
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { LinkChecker } from 'linkinator';

const ROOT = join(import.meta.dirname, '..', '_site');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

// Enlaces que no se pueden verificar automáticamente (o que aún faltan a propósito).
const SKIP = [
  /linkedin\.com/, // LinkedIn responde 999 a cualquier bot
  /formspree\.io/, // es el destino del formulario (POST), no una página
  /CV_Nicolas_Reyes_Orellana\.pdf$/, // TODO: quitar cuando se suba el CV (ver PENDIENTES.md)
];

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const file = join(ROOT, path.endsWith('/') ? `${path}index.html` : path);
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end(await readFile(join(ROOT, '404.html')));
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const projects = JSON.parse(await readFile(join(ROOT, 'content', 'projects.json'), 'utf8'));
const jsonLinks = projects.featured.flatMap((p) => [p.demo, p.repo]);

const checker = new LinkChecker();
const broken = [];
checker.on('link', (link) => {
  if (link.state === 'BROKEN') broken.push(link);
});

const options = {
  linksToSkip: (url) => Promise.resolve(SKIP.some((re) => re.test(url))),
  retry: true,
  timeout: 20000,
  concurrency: 8,
};

// 1) Páginas propias: recursivo (sigue los enlaces internos y verifica los externos
//    que aparecen en ellas, sin rastrear dentro de los otros sitios).
const pages = ['/', '/404.html', ...projects.featured.map((p) => `/${p.page}`)];
await checker.check({ ...options, path: pages.map((p) => base + p), recurse: true });

// 2) Enlaces de projects.json: solo se verifica que respondan. Se usa fetch y no
//    linkinator porque linkinator analiza la página destino entera (en GitHub, cientos
//    de recursos propios de GitHub que no nos importan).
for (const url of jsonLinks) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
    if (!res.ok) broken.push({ url, status: res.status, parent: 'content/projects.json' });
  } catch (error) {
    broken.push({ url, status: error.name, parent: 'content/projects.json' });
  }
}
server.close();

if (broken.length) {
  console.error(`\n✖ ${broken.length} enlace(s) roto(s):`);
  for (const l of broken)
    console.error(`  [${l.status}] ${l.url}  (en ${l.parent ?? 'projects.json'})`);
  process.exit(1);
}
console.log('✔ Sin enlaces rotos.');
