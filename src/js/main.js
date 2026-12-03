/**
 * main.js — punto de entrada del sitio (ES module, cargado con `defer` implícito).
 * Inicializa cada módulo de forma independiente: si uno falla, el resto sigue.
 */
import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initHeroGraph } from './hero-graph.js';

function safe(name, fn) {
  try {
    fn();
  } catch (error) {
    console.error(`[portafolio] Error al iniciar ${name}:`, error);
  }
}

safe('tema', () => initTheme());
safe('navegación', () => initNav());
safe('grafo del hero', () => initHeroGraph(document.getElementById('hero-graph')));

// Año actual en el footer.
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
