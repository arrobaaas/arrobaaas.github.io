/**
 * main.js — punto de entrada del sitio (ES module, se ejecuta tras parsear el HTML).
 * Inicializa cada módulo de forma independiente: si uno falla, el resto sigue.
 */
import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initHeroGraph } from './hero-graph.js';
import { loadContent, renderAll } from './content.js';
import { initCopyEmail, initContactForm } from './contact.js';
import { initReveal } from './reveal.js';

function safe(name, fn) {
  try {
    return fn();
  } catch (error) {
    console.error(`[portafolio] Error al iniciar ${name}:`, error);
  }
}

safe('tema', () => initTheme());
safe('navegación', () => initNav());
safe('grafo del hero', () => initHeroGraph(document.getElementById('hero-graph')));
safe('copiar correo', () => initCopyEmail());
safe('formulario', () => initContactForm());

// Año actual en el footer.
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

// Contenido desde JSON. `data-base` en <html> indica la ruta a la raíz ("" o "../").
const base = document.documentElement.dataset.base ?? '';
loadContent(document.documentElement.lang || 'es', base)
  .then((content) => renderAll(content))
  .catch((error) => console.error('[portafolio] Error al cargar el contenido:', error))
  .finally(() => safe('animaciones', () => initReveal()));
