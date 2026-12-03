/**
 * case-study.js — renderiza una página de caso de estudio desde el JSON.
 * La página (proyectos/<id>.html) solo trae <head> propio (SEO), header, footer
 * y el diagrama SVG de arquitectura; el resto sale de projects.json + <idioma>.json.
 *
 * Orden: problema → solución → mi rol → arquitectura → decisiones → seguridad
 *        → pruebas/CI → resultados → qué aprendí / próximos pasos → demo y código.
 */
import { h } from './dom.js';
import { externalLink, projectImage } from './projects.js';

const section = (id, title, children) =>
  h('section', { 'aria-labelledby': `cs-${id}`, class: 'mt-14', 'data-reveal': true }, [
    h('h2', { id: `cs-${id}`, class: 'text-2xl font-bold tracking-tight' }, title),
    h('div', { class: 'mt-4 space-y-4 text-muted' }, children),
  ]);

const paragraphs = (list) => list.map((t) => h('p', {}, t));
const bullets = (list) =>
  h(
    'ul',
    { class: 'list-disc space-y-2 pl-5 marker:text-accent' },
    list.map((t) => h('li', {}, t)),
  );

function buttons(project, ui, text) {
  const primary =
    'inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 font-semibold text-on-accent transition hover:brightness-110';
  const secondary =
    'inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 font-semibold transition hover:border-accent';
  return h('div', {}, [
    h('div', { class: 'flex flex-wrap gap-3' }, [
      externalLink(project.demo, ui.demo, ui, primary),
      externalLink(project.repo, ui.code, ui, secondary),
    ]),
    text.demoNote ? h('p', { class: 'mt-3 text-sm text-muted' }, text.demoNote) : null,
  ]);
}

export function renderCaseStudy(root, data, content, base = '../') {
  const id = root.dataset.case;
  const project = data.featured.find((p) => p.id === id);
  const { ui } = content.projects;
  const text = content.projects.items[id];
  if (!project || !text) throw new Error(`Proyecto desconocido: ${id}`);
  const c = text.case;
  const s = ui.sections;

  // El diagrama viene en el HTML (SVG inline, usa los colores del tema).
  const diagram = root.querySelector('[data-diagram]');
  diagram?.querySelector('svg')?.setAttribute('aria-label', c.diagramAlt);

  const metrics = h(
    'dl',
    { class: 'grid grid-cols-2 gap-4 sm:grid-cols-4' },
    c.metrics.map((m) =>
      h('div', { class: 'flex flex-col rounded-xl border border-border bg-surface p-4' }, [
        h('dt', { class: 'text-sm text-fg' }, m.label),
        h('dd', { class: 'order-first font-mono text-2xl font-bold text-accent' }, m.value),
      ]),
    ),
  );

  // Se arma la lista y se descartan los bloques opcionales vacíos (null), porque
  // replaceChildren convertiría null en el texto "null".
  const blocks = [
    // Encabezado
    h('header', {}, [
      h(
        'a',
        {
          href: `${base}index.html#proyectos`,
          class: 'font-mono text-sm text-muted hover:text-accent',
        },
        `← ${ui.back}`,
      ),
      h('p', { class: 'mt-8 font-mono text-xs text-muted' }, `${text.type} · ${text.period}`),
      h('h1', { class: 'mt-2 text-4xl font-bold tracking-tight sm:text-5xl' }, text.title),
      h('p', { class: 'mt-2 text-lg text-accent' }, text.tagline),
      h('p', { class: 'mt-4 max-w-3xl text-lg text-muted' }, text.summary),
      h('div', { class: 'mt-6' }, buttons(project, ui, text)),
      h('figure', { class: 'mt-10 overflow-hidden rounded-xl border border-border' }, [
        projectImage(base + project.image, project.imageSize, text.imageAlt, {
          sizes: '(min-width: 1024px) 1024px, 100vw',
          eager: true,
        }),
      ]),
    ]),

    section('problem', s.problem, paragraphs(c.problem)),
    section('solution', s.solution, [...paragraphs(c.solution), bullets(c.features)]),
    section('role', s.role, paragraphs(c.role)),
    section('architecture', s.architecture, [h('p', {}, c.architecture), diagram]),
    c.story
      ? h(
          'aside',
          { class: 'mt-10 rounded-xl border border-accent/40 bg-surface p-6', 'data-reveal': true },
          [
            h('h3', { class: 'font-mono text-sm text-accent' }, c.story.title),
            h('p', { class: 'mt-3' }, c.story.text),
          ],
        )
      : null,
    section(
      'decisions',
      s.decisions,
      h(
        'dl',
        { class: 'grid gap-4 sm:grid-cols-2' },
        c.decisions.map((d) =>
          h('div', { class: 'rounded-xl border border-border bg-surface p-5' }, [
            h('dt', { class: 'font-semibold text-fg' }, d.title),
            h('dd', { class: 'mt-2 text-sm' }, d.text),
          ]),
        ),
      ),
    ),
    section('security', s.security, bullets(c.security)),
    section('testing', s.testing, bullets(c.testing)),
    section('results', s.results, metrics),
    section('stack', s.stack, [
      h(
        'ul',
        { class: 'flex flex-wrap gap-2' },
        project.stack.map((t) =>
          h(
            'li',
            {
              class:
                'rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-fg',
            },
            t,
          ),
        ),
      ),
    ]),
    section('gallery', s.gallery, [
      h(
        'div',
        { class: 'grid gap-4 sm:grid-cols-2' },
        project.gallery.map((img, i) =>
          h('figure', { class: 'overflow-hidden rounded-xl border border-border bg-surface' }, [
            projectImage(base + img.src, img.size, text.gallery[i], {
              sizes: '(min-width: 640px) 50vw, 100vw',
            }),
            h('figcaption', { class: 'p-3 text-sm' }, text.gallery[i]),
          ]),
        ),
      ),
    ]),
    section('learned', s.learned, bullets(c.learned)),
    c.next.length ? section('next', s.next, bullets(c.next)) : null,
    h('div', { class: 'mt-14 border-t border-border pt-10' }, buttons(project, ui, text)),
  ];
  root.replaceChildren(...blocks.filter(Boolean));
}
