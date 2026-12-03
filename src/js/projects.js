/**
 * projects.js — tarjetas de proyectos con filtros por tecnología.
 * Datos neutros (enlaces, imágenes, stack, filtros) en content/projects.json;
 * textos por idioma en content/<idioma>.json → "projects".
 */
import { h, icon } from './dom.js';

const ARROW = ['M5 12h14', 'm13 6 6 6-6 6'];
const EXTERNAL = [
  'M14 4h6v6',
  'M10 14 20 4',
  'M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5',
];

/** Devuelve los proyectos que tienen el filtro (o todos si el filtro es 'all'). */
export function filterProjects(projects, filter) {
  if (!filter || filter === 'all') return projects;
  return projects.filter((p) => p.filters.includes(filter));
}

/** <picture>-less: WebP en 800/1200 px con srcset, lazy y tamaño fijo (evita CLS). */
export function projectImage(base, [width, height], alt, { sizes, eager = false } = {}) {
  return h('img', {
    src: `${base}-800.webp`,
    srcset: `${base}-800.webp 800w, ${base}-1200.webp 1200w`,
    sizes: sizes ?? '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw',
    width,
    height,
    alt,
    loading: eager ? false : 'lazy',
    decoding: 'async',
    class: 'h-full w-full object-cover object-top',
  });
}

/** Enlace externo con rel seguro y aviso de pestaña nueva para lectores de pantalla. */
export function externalLink(href, label, ui, className) {
  return h('a', { href, target: '_blank', rel: 'noopener noreferrer', class: className }, [
    label,
    h('span', { class: 'sr-only' }, ` ${ui.newTab}`),
    icon(EXTERNAL, 'size-4'),
  ]);
}

function featuredCard(project, text, ui, base) {
  return h(
    'li',
    {
      'data-filters': project.filters.join(' '),
      'data-reveal': true,
      class:
        'group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition hover:border-accent',
    },
    [
      h('div', { class: 'aspect-[16/10] overflow-hidden border-b border-border' }, [
        projectImage(base + project.image, project.imageSize, text.imageAlt),
      ]),
      h('div', { class: 'flex flex-1 flex-col p-5' }, [
        h('p', { class: 'font-mono text-xs text-muted' }, `${text.type} · ${text.period}`),
        h('h3', { class: 'mt-2 text-xl font-semibold' }, [
          // El enlace principal cubre toda la tarjeta (patrón "card link") pero solo
          // el título queda como texto del enlace.
          h(
            'a',
            { href: base + project.page, class: 'after:absolute after:inset-0 focus:outline-none' },
            text.title,
          ),
        ]),
        h('p', { class: 'text-sm text-accent' }, text.tagline),
        h('p', { class: 'mt-3 flex-1 text-sm text-muted' }, text.summary),
        h(
          'ul',
          { class: 'mt-4 flex flex-wrap gap-1.5', 'aria-label': 'Stack' },
          project.stack
            .slice(0, 6)
            .map((s) =>
              h(
                'li',
                { class: 'rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] text-muted' },
                s,
              ),
            ),
        ),
        // Los enlaces secundarios van por encima del enlace-tarjeta (relative z-10).
        h(
          'div',
          {
            class:
              'relative z-10 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium',
          },
          [
            h(
              'a',
              {
                href: base + project.page,
                class: 'inline-flex items-center gap-1 text-accent hover:underline',
              },
              [ui.caseStudy, icon(ARROW, 'size-4')],
            ),
            externalLink(
              project.demo,
              ui.demo,
              ui,
              'inline-flex items-center gap-1 text-muted hover:text-fg',
            ),
            externalLink(
              project.repo,
              ui.code,
              ui,
              'inline-flex items-center gap-1 text-muted hover:text-fg',
            ),
          ],
        ),
      ]),
    ],
  );
}

function secondaryCard(project, text) {
  return h(
    'li',
    {
      'data-filters': project.filters.join(' '),
      'data-reveal': true,
      class: 'rounded-xl border border-border bg-surface p-5',
    },
    [
      h('p', { class: 'font-mono text-xs text-muted' }, `${text.type} · ${text.period}`),
      h('h4', { class: 'mt-2 font-semibold' }, text.title),
      h('p', { class: 'mt-2 text-sm text-muted' }, text.summary),
      project.stack.length
        ? h(
            'ul',
            { class: 'mt-3 flex flex-wrap gap-1.5' },
            project.stack.map((s) =>
              h(
                'li',
                { class: 'rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] text-muted' },
                s,
              ),
            ),
          )
        : null,
    ],
  );
}

/** Muestra/oculta tarjetas según el filtro y actualiza los botones (aria-pressed). */
export function applyFilter(root, filter) {
  root.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
  });
  let visible = 0;
  root.querySelectorAll('li[data-filters]').forEach((card) => {
    const show = filter === 'all' || card.dataset.filters.split(' ').includes(filter);
    card.hidden = !show;
    if (show) visible++;
  });
  const empty = root.querySelector('[data-empty]');
  if (empty) empty.hidden = visible > 0;
  // Anuncio para lectores de pantalla.
  const live = root.querySelector('[data-filter-status]');
  if (live) live.textContent = `${visible} ${root.dataset.countLabel ?? ''}`.trim();
  return visible;
}

export function renderProjects(root, data, text, base = '') {
  const { ui, items } = text;
  const filterButton = (id, label) =>
    h(
      'button',
      {
        type: 'button',
        'data-filter': id,
        'aria-pressed': String(id === 'all'),
        class:
          'rounded-full border border-border px-3 py-1.5 font-mono text-xs transition hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent',
      },
      label,
    );

  root.dataset.countLabel = ui.countLabel;
  root.replaceChildren(
    h('p', { class: 'max-w-2xl text-lg text-muted' }, ui.intro),
    h('div', { role: 'group', 'aria-label': ui.filterLabel, class: 'mt-8 flex flex-wrap gap-2' }, [
      filterButton('all', ui.all),
      ...data.filters.map((f) => filterButton(f, ui.filters[f])),
    ]),
    h('p', { 'data-filter-status': true, class: 'sr-only', 'aria-live': 'polite' }),
    h(
      'ul',
      { class: 'mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3' },
      data.featured.map((p) => featuredCard(p, items[p.id], ui, base)),
    ),
    h('h3', { class: 'mt-16 font-mono text-sm text-muted' }, ui.otherTitle),
    h(
      'ul',
      { class: 'mt-4 grid gap-4 md:grid-cols-3' },
      data.secondary.map((p) => secondaryCard(p, items[p.id])),
    ),
    h('p', { 'data-empty': true, hidden: true, class: 'mt-6 text-muted' }, ui.empty),
  );

  // Delegación de eventos: un solo listener aunque se vuelva a renderizar (cambio de idioma).
  if (!root.dataset.filtersBound) {
    root.dataset.filtersBound = 'true';
    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (button) applyFilter(root, button.dataset.filter);
    });
  }
}
