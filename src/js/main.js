/**
 * main.js — punto de entrada del sitio (ES module, se ejecuta tras parsear el HTML).
 * Inicializa cada módulo de forma independiente: si uno falla, el resto sigue.
 */
import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initHeroGraph } from './hero-graph.js';
import { loadContent, loadProjects, renderAll } from './content.js';
import { renderProjects } from './projects.js';
import { renderCaseStudy } from './case-study.js';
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
const lang = document.documentElement.lang || 'es';

Promise.all([loadContent(lang, base), loadProjects(base)])
  .then(([content, projects]) => {
    safe('secciones', () => renderAll(content));

    const projectsRoot = document.querySelector('[data-render="projects"]');
    if (projectsRoot)
      safe('proyectos', () => renderProjects(projectsRoot, projects, content.projects, base));

    const caseRoot = document.querySelector('[data-case]');
    if (caseRoot) safe('caso de estudio', () => renderCaseStudy(caseRoot, projects, content, base));
  })
  .catch((error) => console.error('[portafolio] Error al cargar el contenido:', error))
  .finally(() => safe('animaciones', () => initReveal()));
