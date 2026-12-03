// Tests de la lógica de tema (theme.js) con jsdom.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  STORAGE_KEY,
  applyTheme,
  getStoredTheme,
  initTheme,
  resolveTheme,
  storeTheme,
  toggleTheme,
} from '../src/js/theme.js';

/** Simula window.matchMedia con una preferencia de sistema fija. */
function fakeWindow({ prefersLight = false, storage = window.localStorage } = {}) {
  return {
    localStorage: storage,
    matchMedia: vi.fn().mockReturnValue({ matches: prefersLight, addEventListener: vi.fn() }),
  };
}

/** Un localStorage que siempre lanza error (modo privado, cookies bloqueadas). */
const brokenStorage = {
  getItem: () => {
    throw new Error('bloqueado');
  },
  setItem: () => {
    throw new Error('bloqueado');
  },
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.body.innerHTML = '<button data-theme-toggle aria-pressed="false"></button>';
});

describe('resolveTheme', () => {
  it('usa la preferencia del sistema si no hay nada guardado', () => {
    expect(resolveTheme(localStorage, fakeWindow({ prefersLight: true }))).toBe('light');
    expect(resolveTheme(localStorage, fakeWindow({ prefersLight: false }))).toBe('dark');
  });

  it('la elección guardada tiene prioridad sobre el sistema', () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    expect(resolveTheme(localStorage, fakeWindow({ prefersLight: true }))).toBe('dark');
  });

  it('ignora valores guardados inválidos', () => {
    localStorage.setItem(STORAGE_KEY, 'rosado');
    expect(getStoredTheme(localStorage)).toBeNull();
  });

  it('es oscuro por defecto si matchMedia no existe', () => {
    expect(resolveTheme(localStorage, {})).toBe('dark');
  });
});

describe('localStorage bloqueado', () => {
  it('no lanza errores al leer ni al guardar', () => {
    expect(getStoredTheme(brokenStorage)).toBeNull();
    expect(() => storeTheme('light', brokenStorage)).not.toThrow();
  });

  it('el toggle sigue funcionando sin persistencia', () => {
    applyTheme('dark');
    expect(toggleTheme(document, brokenStorage)).toBe('light');
  });
});

describe('toggleTheme', () => {
  it('alterna el tema, lo guarda y actualiza aria-pressed', () => {
    applyTheme('dark');
    expect(toggleTheme()).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
    expect(document.querySelector('[data-theme-toggle]').getAttribute('aria-pressed')).toBe(
      'false',
    );

    expect(toggleTheme()).toBe('dark');
    expect(document.querySelector('[data-theme-toggle]').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('initTheme', () => {
  it('aplica el tema resuelto y conecta el botón', () => {
    initTheme(document, fakeWindow({ prefersLight: true }));
    expect(document.documentElement.dataset.theme).toBe('light');

    document.querySelector('[data-theme-toggle]').click();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  });
});
