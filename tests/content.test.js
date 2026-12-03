// (Rutas con node:path: en jsdom, URL es la del navegador y no acepta file://.)
// Tests del contenido: el JSON es válido, se renderiza y el HTML no se desalinea de él.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderAll } from '../src/js/content.js';

const es = JSON.parse(readFileSync(resolve(import.meta.dirname, '../content/es.json'), 'utf8'));
const indexHtml = readFileSync(resolve(import.meta.dirname, '../index.html'), 'utf8');

/** Busca un valor en el JSON con una ruta tipo "contact.formTitle". */
const get = (obj, path) => path.split('.').reduce((acc, k) => acc?.[k], obj);
const normalize = (text) => text.replace(/\s+/g, ' ').trim();

describe('content/es.json', () => {
  it('tiene las secciones esperadas', () => {
    for (const key of ['sections', 'about', 'metrics', 'skills', 'experience', 'contact']) {
      expect(es).toHaveProperty(key);
    }
  });

  it('no publica el teléfono (privacidad)', () => {
    expect(JSON.stringify(es)).not.toMatch(/\+?56\s?9\s?\d{4}\s?\d{4}/);
  });
});

describe('textos del HTML ([data-i18n])', () => {
  it('cada clave existe en es.json y coincide con el texto del HTML', () => {
    const doc = new DOMParser().parseFromString(indexHtml, 'text/html');
    const nodes = [...doc.querySelectorAll('[data-i18n]')];
    expect(nodes.length).toBeGreaterThan(0);
    for (const node of nodes) {
      const key = node.dataset.i18n;
      const value = get(es, key);
      expect(value, `falta "${key}" en es.json`).toBeTypeOf('string');
      expect(normalize(node.textContent), `texto distinto en "${key}"`).toBe(normalize(value));
    }
  });
});

describe('renderAll', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div data-render="about"></div>
      <dl data-render="metrics"></dl>
      <div data-render="skills"></div>
      <div data-render="experience"></div>`;
    renderAll(es);
  });

  it('renderiza los 3 pilares de "Sobre mí"', () => {
    expect(document.querySelectorAll('[data-render="about"] h3')).toHaveLength(3);
  });

  it('renderiza las métricas como pares dt/dd', () => {
    const dts = [...document.querySelectorAll('[data-render="metrics"] dt')];
    expect(dts.map((d) => d.textContent)).toEqual(es.metrics.map((m) => m.label));
  });

  it('renderiza un chip por cada habilidad', () => {
    const total =
      es.skills.groups.reduce((n, g) => n + g.items.length, 0) +
      es.skills.soft.length +
      es.skills.languages.length;
    expect(document.querySelectorAll('[data-render="skills"] li')).toHaveLength(total);
  });

  it('renderiza la experiencia y la formación', () => {
    const roles = [...document.querySelectorAll('[data-render="experience"] h4')].map(
      (h) => h.textContent,
    );
    expect(roles).toContain('Barista');
    expect(roles).toContain('Ingeniería Civil en Computación e Informática');
  });

  it('no interpreta HTML del JSON (usa textContent)', () => {
    document.body.innerHTML = '<dl data-render="metrics"></dl>';
    renderAll({ metrics: [{ value: '<img src=x onerror=alert(1)>', label: 'x' }] });
    expect(document.querySelector('img')).toBeNull();
  });
});
