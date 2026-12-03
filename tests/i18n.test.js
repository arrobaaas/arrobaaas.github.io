// Tests del selector de idioma y de la coherencia entre HTML, es.json y en.json.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  getStoredLang,
  initLangToggle,
  lookup,
  otherLang,
  storeLang,
  translatePage,
} from '../src/js/i18n.js';

const read = (p) => readFileSync(resolve(import.meta.dirname, '..', p), 'utf8');
const es = JSON.parse(read('content/es.json'));
const en = JSON.parse(read('content/en.json'));
const PAGES = [
  'index.html',
  '404.html',
  'proyectos/agro-colab.html',
  'proyectos/segundo-cerebro.html',
  'proyectos/pacs-web.html',
];
const normalize = (t) => t.replace(/\s+/g, ' ').trim();

/** Lista de rutas "a.b.c" de todas las hojas del objeto (los arrays cuentan su largo). */
function shape(value, path = '') {
  if (Array.isArray(value))
    return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [`${path}:${value === null ? 'null' : typeof value}`];
}

describe('es.json y en.json', () => {
  it('tienen exactamente la misma estructura', () => {
    expect(shape(en)).toEqual(shape(es));
  });

  it('en.json no tiene textos en español olvidados en lo visible', () => {
    // Revisión gruesa: palabras muy frecuentes en español que no deberían aparecer.
    const visible = JSON.stringify({ ...en, diagrams: undefined });
    for (const word of [' Ver ', 'Proyecto personal', 'Sobre mí', ' para ']) {
      expect(visible).not.toContain(word);
    }
  });
});

describe.each(PAGES)('%s', (page) => {
  const doc = new DOMParser().parseFromString(read(page), 'text/html');

  it('cada data-i18n existe en ambos idiomas y el HTML coincide con es.json', () => {
    for (const el of doc.querySelectorAll('[data-i18n]')) {
      const key = el.dataset.i18n;
      expect(lookup(es, key), `falta "${key}" en es.json`).toBeTypeOf('string');
      expect(lookup(en, key), `falta "${key}" en en.json`).toBeTypeOf('string');
      expect(normalize(el.textContent), `texto distinto en "${key}"`).toBe(
        normalize(lookup(es, key)),
      );
    }
  });

  it('cada data-i18n-attrs existe en ambos idiomas y coincide con es.json', () => {
    for (const el of doc.querySelectorAll('[data-i18n-attrs]')) {
      for (const pair of el.dataset.i18nAttrs.split(';')) {
        const [attr, key] = pair.split(':');
        expect(lookup(es, key), `falta "${key}" en es.json`).toBeTypeOf('string');
        expect(lookup(en, key), `falta "${key}" en en.json`).toBeTypeOf('string');
        expect(el.getAttribute(attr), `${attr} distinto en "${key}"`).toBe(lookup(es, key));
      }
    }
  });

  it('tiene botón de idioma', () => {
    expect(doc.querySelector('[data-lang-toggle]')).not.toBeNull();
  });
});

describe('translatePage', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <a data-i18n="nav.about">Sobre mí</a>
      <img alt="Foto" data-i18n-attrs="alt:hero.photoAlt" />
      <button data-i18n="nav.langCode" data-i18n-attrs="aria-label:nav.langLabel;title:nav.langLabel">EN</button>
      <span data-i18n="no.existe">respaldo</span>`;
  });

  it('cambia textos y atributos al inglés', () => {
    translatePage(en);
    expect(document.querySelector('a').textContent).toBe('About');
    expect(document.querySelector('img').alt).toBe(en.hero.photoAlt);
    const btn = document.querySelector('button');
    expect(btn.textContent).toBe('ES');
    expect(btn.getAttribute('aria-label')).toBe(en.nav.langLabel);
    expect(btn.getAttribute('title')).toBe(en.nav.langLabel);
  });

  it('deja el texto de respaldo si falta la clave', () => {
    translatePage(en);
    expect(document.querySelector('span').textContent).toBe('respaldo');
  });

  it('vuelve al español sin perder nada', () => {
    translatePage(en);
    translatePage(es);
    expect(document.querySelector('a').textContent).toBe('Sobre mí');
  });
});

describe('preferencia de idioma', () => {
  beforeEach(() => localStorage.clear());

  it('español por defecto (null si no hay nada guardado)', () => {
    expect(getStoredLang()).toBeNull();
  });

  it('recuerda la elección y descarta valores inválidos', () => {
    storeLang('en');
    expect(getStoredLang()).toBe('en');
    localStorage.setItem('lang', 'fr');
    expect(getStoredLang()).toBeNull();
  });

  it('no falla si localStorage está bloqueado', () => {
    const broken = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('bloqueado');
      },
    };
    expect(getStoredLang(broken)).toBeNull();
    expect(() => storeLang('en', broken)).not.toThrow();
  });

  it('el botón pide el otro idioma', () => {
    document.body.innerHTML = '<button data-lang-toggle>EN</button>';
    let current = 'es';
    initLangToggle(
      () => current,
      (next) => (current = next),
    );
    document.querySelector('button').click();
    expect(current).toBe('en');
    expect(otherLang('en')).toBe('es');
  });
});
