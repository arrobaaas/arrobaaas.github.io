// Tests del menú móvil (nav.js).
import { beforeEach, describe, expect, it } from 'vitest';
import { initNav } from '../src/js/nav.js';

beforeEach(() => {
  document.body.innerHTML = `
    <button data-nav-toggle aria-controls="menu-movil" aria-expanded="false">Menú</button>
    <nav id="menu-movil" hidden><a href="#proyectos">Proyectos</a></nav>`;
  initNav(document, {});
});

const button = () => document.querySelector('[data-nav-toggle]');
const menu = () => document.getElementById('menu-movil');

describe('menú móvil', () => {
  it('abre y cierra con el botón', () => {
    button().click();
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(menu().hidden).toBe(false);

    button().click();
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(menu().hidden).toBe(true);
  });

  it('se cierra al elegir un enlace', () => {
    button().click();
    menu().querySelector('a').click();
    expect(menu().hidden).toBe(true);
  });

  it('se cierra con Escape y devuelve el foco al botón', () => {
    button().click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(menu().hidden).toBe(true);
    expect(document.activeElement).toBe(button());
  });
});
