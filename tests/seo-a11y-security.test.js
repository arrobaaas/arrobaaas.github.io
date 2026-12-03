// Revisión automática de SEO, accesibilidad básica y seguridad en todas las páginas.
// (Lighthouse completo corre en CI; esto atrapa errores antes de llegar ahí.)
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const parse = (p) => new DOMParser().parseFromString(read(p), 'text/html');
const SITE = 'https://arrobaaas.github.io';

const PUBLIC_PAGES = [
  'index.html',
  'proyectos/agro-colab.html',
  'proyectos/segundo-cerebro.html',
  'proyectos/pacs-web.html',
];
const ALL_PAGES = [...PUBLIC_PAGES, '404.html'];

describe.each(PUBLIC_PAGES)('SEO · %s', (page) => {
  const doc = parse(page);
  const meta = (sel) => doc.querySelector(sel)?.getAttribute('content');

  it('tiene título y meta description de largo razonable', () => {
    expect(doc.title.length).toBeGreaterThan(10);
    expect(doc.title.length).toBeLessThanOrEqual(90);
    const description = meta('meta[name="description"]');
    expect(description.length).toBeGreaterThan(50);
    expect(description.length).toBeLessThanOrEqual(200);
  });

  it('tiene canonical absoluto que apunta a sí misma', () => {
    const expected = page === 'index.html' ? `${SITE}/` : `${SITE}/${page}`;
    expect(doc.querySelector('link[rel="canonical"]').href).toBe(expected);
    expect(meta('meta[property="og:url"]')).toBe(expected);
  });

  it('tiene Open Graph y Twitter Card con imagen absoluta existente', () => {
    for (const p of ['og:title', 'og:description', 'og:image', 'og:type']) {
      expect(meta(`meta[property="${p}"]`), p).toBeTruthy();
    }
    expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    const image = meta('meta[property="og:image"]');
    expect(image.startsWith(`${SITE}/`)).toBe(true);
    expect(existsSync(resolve(ROOT, image.replace(`${SITE}/`, '')))).toBe(true);
  });

  it('está en el sitemap', () => {
    const url = page === 'index.html' ? `${SITE}/` : `${SITE}/${page}`;
    expect(read('sitemap.xml')).toContain(`<loc>${url}</loc>`);
  });
});

describe('SEO · archivos del sitio', () => {
  it('robots.txt permite todo y apunta al sitemap', () => {
    const robots = read('robots.txt');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  it('el JSON-LD de Person es válido y no expone el teléfono', () => {
    const block = parse('index.html').querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(block.textContent);
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe('Nicolás Reyes Orellana');
    expect(data.sameAs).toContain('https://github.com/arrobaaas');
    expect(data).not.toHaveProperty('telephone');
  });

  it('la 404 no se indexa', () => {
    expect(parse('404.html').querySelector('meta[name="robots"]').content).toBe('noindex');
  });
});

describe.each(ALL_PAGES)('Accesibilidad · %s', (page) => {
  const doc = parse(page);

  it('declara idioma y tiene un solo h1', () => {
    expect(doc.documentElement.lang).toBe('es');
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
  });

  it('todas las imágenes tienen alt, width y height', () => {
    for (const img of doc.querySelectorAll('img')) {
      expect(img.hasAttribute('alt'), img.outerHTML).toBe(true);
      expect(img.getAttribute('width'), img.outerHTML).toBeTruthy();
      expect(img.getAttribute('height'), img.outerHTML).toBeTruthy();
    }
  });

  it('botones y enlaces tienen nombre accesible', () => {
    for (const el of doc.querySelectorAll('button, a[href]')) {
      const name = (el.getAttribute('aria-label') ?? el.textContent).trim();
      expect(name.length, el.outerHTML.slice(0, 120)).toBeGreaterThan(0);
    }
  });

  it('el nombre accesible incluye el texto visible (WCAG 2.5.3)', () => {
    for (const el of doc.querySelectorAll('button[aria-label], a[aria-label]')) {
      const visible = el.textContent.replace(/\s+/g, ' ').trim();
      if (!visible) continue; // botones solo con ícono
      expect(el.getAttribute('aria-label').toLowerCase()).toContain(visible.toLowerCase());
    }
  });

  it('los ids son únicos', () => {
    const ids = [...doc.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.each(ALL_PAGES)('Seguridad · %s', (page) => {
  const doc = parse(page);
  const html = read(page);

  it('tiene CSP estricta: solo scripts propios y sin unsafe-inline/eval', () => {
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]').content;
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval/);
  });

  it('no hay JavaScript inline ni manejadores on*', () => {
    for (const script of doc.querySelectorAll('script')) {
      const isData = script.type === 'application/ld+json';
      expect(isData || script.hasAttribute('src'), script.outerHTML.slice(0, 80)).toBe(true);
    }
    expect(html).not.toMatch(/\son[a-z]+\s*=\s*["']/i);
    expect(html).not.toMatch(/style\s*=\s*["']/i); // style-src 'self' tampoco permite style=""
  });

  it('no carga scripts ni estilos de otros dominios', () => {
    for (const el of doc.querySelectorAll(
      'script[src], link[rel="stylesheet"], link[rel="preload"]',
    )) {
      const url = el.getAttribute('src') ?? el.getAttribute('href');
      expect(url, url).not.toMatch(/^(https?:)?\/\//);
    }
  });

  it('los enlaces que abren pestaña nueva usan noopener noreferrer', () => {
    for (const a of doc.querySelectorAll('a[target="_blank"]')) {
      expect(a.rel).toBe('noopener noreferrer');
    }
  });

  it('no publica el teléfono', () => {
    expect(html).not.toMatch(/\+?56\s?9\s?\d{4}\s?\d{4}/);
  });
});

describe('Seguridad · repositorio', () => {
  it('security.txt tiene contacto y fecha de expiración', () => {
    const txt = read('.well-known/security.txt');
    expect(txt).toMatch(/^Contact: mailto:/m);
    expect(txt).toMatch(/^Expires: \d{4}-\d{2}-\d{2}T/m);
  });

  it('.gitignore excluye secretos', () => {
    expect(read('.gitignore')).toMatch(/^\.env$/m);
  });
});
