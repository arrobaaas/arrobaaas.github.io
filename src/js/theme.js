/**
 * theme.js — modo claro/oscuro.
 * - Respeta `prefers-color-scheme` mientras el usuario no elija nada.
 * - Recuerda la elección en localStorage (envuelto en try/catch: puede fallar).
 * - Si el usuario no ha elegido, sigue los cambios del sistema en vivo.
 */

export const STORAGE_KEY = 'theme';
const THEMES = ['dark', 'light'];

/** Lee el tema guardado; devuelve null si no hay o si localStorage falla. */
export function getStoredTheme(storage = globalThis.localStorage) {
  try {
    const value = storage?.getItem(STORAGE_KEY);
    return THEMES.includes(value) ? value : null;
  } catch {
    return null;
  }
}

/** Guarda el tema; ignora errores de almacenamiento. */
export function storeTheme(theme, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, theme);
  } catch {
    // Sin persistencia: el tema funciona igual durante la visita.
  }
}

/** Tema del sistema operativo/navegador (oscuro si no se puede saber). */
export function getSystemTheme(win = globalThis.window) {
  return win?.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/** Tema efectivo: guardado → sistema → oscuro. */
export function resolveTheme(storage, win) {
  return getStoredTheme(storage) ?? getSystemTheme(win);
}

/** Aplica el tema al documento y actualiza el estado accesible del botón. */
export function applyTheme(theme, doc = document) {
  doc.documentElement.setAttribute('data-theme', theme);
  doc.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    // aria-pressed = true cuando está activo el modo oscuro.
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  });
}

/** Alterna entre claro y oscuro, guarda la elección y devuelve el nuevo tema. */
export function toggleTheme(doc = document, storage = globalThis.localStorage) {
  const current = doc.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next, doc);
  storeTheme(next, storage);
  return next;
}

/** Conecta los botones [data-theme-toggle] y escucha cambios del sistema. */
export function initTheme(doc = document, win = globalThis.window) {
  applyTheme(resolveTheme(win?.localStorage, win), doc);

  doc.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => toggleTheme(doc, win?.localStorage));
  });

  // Si el usuario nunca eligió, seguir al sistema cuando este cambie.
  win?.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', () => {
    if (!getStoredTheme(win.localStorage)) applyTheme(getSystemTheme(win), doc);
  });
}
