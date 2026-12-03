/**
 * i18n.js — selector de idioma ES / EN.
 * - Español por defecto; la elección se recuerda en localStorage (con try/catch).
 * - Los textos fijos del HTML llevan data-i18n="ruta.en.el.json" (textContent)
 *   y data-i18n-attrs="atributo:ruta;otro:ruta" para atributos (aria-label, alt...).
 * - Las secciones con datos se vuelven a renderizar desde content/<idioma>.json.
 * Los textos en español del HTML sirven de respaldo si no hay JavaScript.
 */

export const LANGS = ['es', 'en'];
export const DEFAULT_LANG = 'es';
const STORAGE_KEY = 'lang';

/** Lee el idioma guardado (null si no hay, si es inválido o si localStorage falla). */
export function getStoredLang(storage = globalThis.localStorage) {
  try {
    const value = storage?.getItem(STORAGE_KEY);
    return LANGS.includes(value) ? value : null;
  } catch {
    return null;
  }
}

export function storeLang(lang, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, lang);
  } catch {
    // Sin persistencia: el cambio de idioma funciona igual durante la visita.
  }
}

/** El otro idioma (para el botón). */
export const otherLang = (lang) => (lang === 'es' ? 'en' : 'es');

/** Busca un valor con una ruta tipo "contact.formTitle" o "diagrams.pacs-web.0". */
export function lookup(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

/** Aplica las traducciones a todos los elementos marcados del documento. */
export function translatePage(content, doc = document) {
  doc.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = lookup(content, el.dataset.i18n);
    if (typeof value === 'string') el.textContent = value;
  });

  doc.querySelectorAll('[data-i18n-attrs]').forEach((el) => {
    for (const pair of el.dataset.i18nAttrs.split(';')) {
      const [attr, path] = pair.split(':').map((s) => s.trim());
      const value = lookup(content, path);
      if (attr && typeof value === 'string') el.setAttribute(attr, value);
    }
  });
}

/** Conecta los botones [data-lang-toggle]; onChange recibe el idioma nuevo. */
export function initLangToggle(getLang, onChange, doc = document) {
  doc.querySelectorAll('[data-lang-toggle]').forEach((button) => {
    button.addEventListener('click', () => onChange(otherLang(getLang())));
  });
}
