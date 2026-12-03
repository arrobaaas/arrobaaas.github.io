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
import { DEFAULT_LANG, getStoredLang, initLangToggle, storeLang, translatePage } from './i18n.js';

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

// Contenido desde JSON. `data-base` en <html> indica la ruta a la raíz ("", "../" o "/").
const base = document.documentElement.dataset.base ?? '';
let lang = getStoredLang() ?? DEFAULT_LANG;
let projectsData = null;

/** Carga el idioma pedido y vuelve a pintar todo lo que depende del texto. */
async function render(newLang) {
  const [content, projects] = await Promise.all([
    loadContent(newLang, base),
    projectsData ?? loadProjects(base),
  ]);
  projectsData = projects;
  lang = newLang;
  document.documentElement.lang = newLang;

  safe('traducción', () => translatePage(content));
  safe('secciones', () => renderAll(content));

  const projectsRoot = document.querySelector('[data-render="projects"]');
  if (projectsRoot)
    safe('proyectos', () => renderProjects(projectsRoot, projects, content.projects, base));

  const caseRoot = document.querySelector('[data-case]');
  if (caseRoot) safe('caso de estudio', () => renderCaseStudy(caseRoot, projects, content, base));

  safe('animaciones', () => initReveal());
}

render(lang).catch((error) => {
  console.error('[portafolio] Error al cargar el contenido:', error);
  safe('animaciones', () => initReveal()); // que nada quede oculto
});

safe('idioma', () =>
  initLangToggle(
    () => lang,
    (next) => {
      storeLang(next);
      render(next).catch((error) => console.error('[portafolio] Error al cambiar idioma:', error));
    },
  ),
);
