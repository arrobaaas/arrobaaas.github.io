// Tests de proyectos: filtros, tarjetas, enlaces seguros y casos de estudio.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { applyFilter, filterProjects, renderProjects } from '../src/js/projects.js';
import { renderCaseStudy } from '../src/js/case-study.js';

const root = (p) => resolve(import.meta.dirname, '..', p);
const data = JSON.parse(readFileSync(root('content/projects.json'), 'utf8'));
const es = JSON.parse(readFileSync(root('content/es.json'), 'utf8'));

describe('content/projects.json', () => {
  it('el orden de los destacados es Agro-Colab, Segundo Cerebro, PACS Web', () => {
    expect(data.featured.map((p) => p.id)).toEqual(['agro-colab', 'segundo-cerebro', 'pacs-web']);
  });

  it('no incluye el repo personal nuestra-historia', () => {
    expect(JSON.stringify(data)).not.toContain('nuestra-historia');
  });

  it('cada proyecto tiene textos en es.json', () => {
    for (const p of [...data.featured, ...data.secondary]) {
      expect(es.projects.items[p.id], p.id).toBeDefined();
    }
  });

  it('las imágenes y páginas referenciadas existen', () => {
    for (const p of data.featured) {
      expect(existsSync(root(p.page)), p.page).toBe(true);
      for (const img of [p.image, ...p.gallery.map((g) => g.src)]) {
        expect(existsSync(root(`${img}-800.webp`)), img).toBe(true);
        expect(existsSync(root(`${img}-1200.webp`)), img).toBe(true);
      }
    }
  });

  it('los filtros usados están declarados y tienen etiqueta', () => {
    for (const p of [...data.featured, ...data.secondary]) {
      for (const f of p.filters) expect(data.filters).toContain(f);
    }
    for (const f of data.filters) expect(es.projects.ui.filters[f]).toBeTypeOf('string');
  });
});

describe('filterProjects', () => {
  it('"all" devuelve todos', () => {
    expect(filterProjects(data.featured, 'all')).toHaveLength(3);
  });

  it('"ia" devuelve solo Segundo Cerebro', () => {
    expect(filterProjects(data.featured, 'ia').map((p) => p.id)).toEqual(['segundo-cerebro']);
  });
});

describe('renderProjects', () => {
  let el;
  beforeEach(() => {
    document.body.innerHTML = '<div id="p"></div>';
    el = document.getElementById('p');
    renderProjects(el, data, es.projects);
  });

  it('renderiza 3 destacados y los secundarios', () => {
    expect(el.querySelectorAll('li[data-filters]')).toHaveLength(
      data.featured.length + data.secondary.length,
    );
  });

  it('los enlaces externos usan rel="noopener noreferrer"', () => {
    const external = [...el.querySelectorAll('a[target="_blank"]')];
    expect(external.length).toBeGreaterThan(0);
    for (const a of external) expect(a.rel).toBe('noopener noreferrer');
  });

  it('las imágenes tienen alt, width/height y lazy', () => {
    for (const img of el.querySelectorAll('img')) {
      expect(img.alt.length).toBeGreaterThan(10);
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
      expect(img.getAttribute('loading')).toBe('lazy');
    }
  });

  it('al filtrar oculta tarjetas y marca el botón con aria-pressed', () => {
    el.querySelector('[data-filter="infraestructura"]').click();
    const visible = [...el.querySelectorAll('li[data-filters]')].filter((li) => !li.hidden);
    expect(visible.every((li) => li.dataset.filters.includes('infraestructura'))).toBe(true);
    expect(el.querySelector('[data-filter="infraestructura"]').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(el.querySelector('[data-filter="all"]').getAttribute('aria-pressed')).toBe('false');
  });

  it('volver a "Todos" muestra todo otra vez', () => {
    applyFilter(el, 'ia');
    expect(applyFilter(el, 'all')).toBe(data.featured.length + data.secondary.length);
  });
});

describe('renderCaseStudy', () => {
  for (const p of data.featured) {
    it(`renderiza el caso de estudio de ${p.id} en el orden pedido`, () => {
      const html = readFileSync(root(p.page), 'utf8');
      document.documentElement.innerHTML = new DOMParser().parseFromString(
        html,
        'text/html',
      ).documentElement.innerHTML;
      const article = document.querySelector('[data-case]');
      renderCaseStudy(article, data, es, '../');

      const headings = [...article.querySelectorAll('h2')].map((h) => h.textContent);
      const s = es.projects.ui.sections;
      const expected = [
        s.problem,
        s.solution,
        s.role,
        s.architecture,
        s.decisions,
        s.security,
        s.testing,
        s.results,
      ];
      expect(headings.slice(0, expected.length)).toEqual(expected);

      // El diagrama se movió a la sección de arquitectura y tiene descripción accesible.
      const svg = article.querySelector('#cs-architecture').parentElement.querySelector('svg');
      expect(svg.getAttribute('aria-label')).toBe(es.projects.items[p.id].case.diagramAlt);

      // Los bloques opcionales vacíos no dejan texto "null".
      expect(article.textContent).not.toContain('null');

      // Botones de demo y código.
      const links = [...article.querySelectorAll('a[target="_blank"]')].map((a) => a.href);
      expect(links).toContain(p.demo);
      expect(links).toContain(p.repo);
    });
  }
});
