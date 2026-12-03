/*
 * theme-init.js — se carga como <script> clásico (bloqueante) en el <head>.
 * Fija data-theme en <html> ANTES de pintar la página para evitar el "flash"
 * de tema incorrecto. Es un archivo externo (no inline) para cumplir la CSP.
 * Orden de prioridad: elección guardada → preferencia del sistema → oscuro.
 * La lógica completa (y testeada) del toggle vive en theme.js.
 */
(function () {
  var theme = null;
  try {
    theme = localStorage.getItem('theme');
  } catch (_e) {
    // localStorage puede estar bloqueado (modo privado, cookies desactivadas).
  }
  if (theme !== 'light' && theme !== 'dark') {
    var prefersLight =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    theme = prefersLight ? 'light' : 'dark';
  }
  document.documentElement.setAttribute('data-theme', theme);
  // Marca que hay JavaScript: el CSS solo oculta lo animable si existe esta clase.
  document.documentElement.classList.add('js');
})();
