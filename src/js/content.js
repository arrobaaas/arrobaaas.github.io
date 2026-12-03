/**
 * content.js — carga los textos desde /content/<idioma>.json y renderiza las
 * secciones con datos (Sobre mí, métricas, habilidades, experiencia).
 * Para cambiar textos o agregar elementos basta con editar el JSON.
 */
import { h, icon } from './dom.js';

/** Íconos de los pilares de "Sobre mí" (paths de 24x24). */
const PILLAR_ICONS = {
  stack: ['M12 3 3 8l9 5 9-5-9-5z', 'm3 13 9 5 9-5', 'm3 17.5 9 5 9-5'],
  shield: ['M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3z', 'm9 12 2 2 4-4'],
  check: ['M9 11l3 3 8-8', 'M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9'],
};

/** Descarga el JSON de contenido de un idioma (ruta relativa a la página). */
export async function loadContent(lang = 'es', base = '') {
  const response = await fetch(`${base}content/${lang}.json`);
  if (!response.ok) throw new Error(`No se pudo cargar content/${lang}.json (${response.status})`);
  return response.json();
}

/** Descarga los datos neutros de los proyectos (enlaces, imágenes, stack, filtros). */
export async function loadProjects(base = '') {
  const response = await fetch(`${base}content/projects.json`);
  if (!response.ok) throw new Error(`No se pudo cargar content/projects.json (${response.status})`);
  return response.json();
}

/** Chip/badge reutilizable. */
const chip = (text, extra = '') =>
  h(
    'li',
    { class: `rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs ${extra}` },
    text,
  );

export function renderAbout(root, about) {
  root.replaceChildren(
    h('div', { class: 'grid gap-10 lg:grid-cols-5' }, [
      h('div', { class: 'space-y-4 lg:col-span-3', 'data-reveal': true }, [
        h('p', { class: 'text-xl font-semibold text-balance sm:text-2xl' }, about.lead),
        ...about.paragraphs.map((p) => h('p', { class: 'text-muted' }, p)),
      ]),
      h(
        'ul',
        { class: 'grid gap-4 lg:col-span-2' },
        about.pillars.map((pillar) =>
          h(
            'li',
            { class: 'rounded-xl border border-border bg-surface p-5', 'data-reveal': true },
            [
              h('div', { class: 'flex items-center gap-3' }, [
                h(
                  'span',
                  { class: 'grid size-10 place-items-center rounded-lg bg-bg text-accent' },
                  [icon(PILLAR_ICONS[pillar.icon] ?? PILLAR_ICONS.check, 'size-5')],
                ),
                h('h3', { class: 'font-semibold' }, pillar.title),
              ]),
              h('p', { class: 'mt-3 text-sm text-muted' }, pillar.text),
            ],
          ),
        ),
      ),
    ]),
  );
}

export function renderMetrics(root, metrics) {
  root.replaceChildren(
    ...metrics.map((m) =>
      h(
        'div',
        {
          class: 'flex flex-col rounded-xl border border-border bg-surface p-5',
          'data-reveal': true,
        },
        [
          // <dt>/<dd>: el lector de pantalla lee "tests automatizados: 370+".
          h('dt', { class: 'text-sm font-medium' }, m.label),
          // order-first: el valor se ve arriba aunque en el DOM va después de la etiqueta.
          h(
            'dd',
            { class: 'order-first font-mono text-3xl font-bold text-accent sm:text-4xl' },
            m.value,
          ),
          m.note ? h('dd', { class: 'mt-1 text-xs text-muted' }, m.note) : null,
        ],
      ),
    ),
  );
}

export function renderSkills(root, skills) {
  const group = (title, items, extra) =>
    h('div', { 'data-reveal': true }, [
      h('h3', { class: 'mb-3 font-mono text-sm text-muted' }, title),
      h(
        'ul',
        { class: 'flex flex-wrap gap-2' },
        items.map((item) => chip(item, extra)),
      ),
    ]);

  root.replaceChildren(
    h('div', { class: 'grid gap-8 sm:grid-cols-2 lg:grid-cols-3' }, [
      ...skills.groups.map((g) => group(g.name, g.items)),
    ]),
    h('div', { class: 'mt-10 grid gap-8 border-t border-border pt-8 sm:grid-cols-2' }, [
      group(skills.softTitle, skills.soft, 'text-accent-2'),
      group(skills.languagesTitle, skills.languages, 'text-accent-2'),
    ]),
  );
}

/** Un ítem de la línea de tiempo (trabajo o estudios). */
function timelineItem(item) {
  return h('li', { class: 'relative pb-10 pl-8 last:pb-0', 'data-reveal': true }, [
    // Punto de la línea de tiempo.
    h('span', {
      class: `absolute top-1.5 -left-[7px] size-3.5 rounded-full border-2 border-bg ${
        item.current ? 'bg-accent' : 'bg-muted'
      }`,
      'aria-hidden': 'true',
    }),
    h('p', { class: 'font-mono text-xs text-accent' }, item.period),
    h('h4', { class: 'mt-1 text-lg font-semibold' }, item.role),
    h('p', { class: 'text-sm text-muted' }, `${item.org} · ${item.meta}`),
    h(
      'ul',
      { class: 'mt-3 list-disc space-y-1 pl-5 text-sm marker:text-accent' },
      item.bullets.map((b) => h('li', {}, b)),
    ),
    item.tags.length
      ? h(
          'ul',
          { class: 'mt-3 flex flex-wrap gap-2' },
          item.tags.map((t) => chip(t)),
        )
      : null,
  ]);
}

export function renderExperience(root, experience) {
  const column = (title, items) =>
    h('div', {}, [
      h('h3', { class: 'mb-6 font-mono text-sm text-muted' }, title),
      h('ol', { class: 'border-l border-border' }, items.map(timelineItem)),
    ]);

  root.replaceChildren(
    h('div', { class: 'grid gap-12 md:grid-cols-2' }, [
      column(experience.workTitle, experience.work),
      column(experience.educationTitle, experience.education),
    ]),
  );
}

/** Renderiza todas las secciones cuyo contenedor exista en la página. */
export function renderAll(content, doc = document) {
  const targets = {
    about: [renderAbout, content.about],
    metrics: [renderMetrics, content.metrics],
    skills: [renderSkills, content.skills],
    experience: [renderExperience, content.experience],
  };
  for (const [key, [render, data]] of Object.entries(targets)) {
    const root = doc.querySelector(`[data-render="${key}"]`);
    if (root && data) render(root, data);
  }
}
