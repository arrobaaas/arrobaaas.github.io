/**
 * contact.js — sección de contacto.
 * - Botón "Copiar correo" con la API del portapapeles (y mensaje accesible).
 * - Envío del formulario a Formspree con fetch, sin recargar la página.
 *   Sin JavaScript el formulario igual funciona: hace un POST normal a Formspree.
 * - Campo trampa (_gotcha) contra bots: si viene lleno, Formspree lo descarta.
 */

/** Muestra un mensaje en una región aria-live y lo colorea según el estado. */
function setStatus(el, text, state) {
  if (!el) return;
  el.textContent = text;
  el.dataset.state = state; // 'ok' | 'error' | 'info' (estilos en CSS)
}

export function initCopyEmail(doc = document, clipboard = globalThis.navigator?.clipboard) {
  doc.querySelectorAll('[data-copy]').forEach((button) => {
    const status = doc.getElementById(button.getAttribute('aria-describedby') ?? '');
    button.addEventListener('click', async () => {
      try {
        await clipboard.writeText(button.dataset.copy);
        setStatus(status, button.dataset.copiedText ?? 'Copiado', 'ok');
      } catch {
        setStatus(status, button.dataset.errorText ?? 'No se pudo copiar', 'error');
      }
    });
  });
}

export function initContactForm(doc = document, fetchFn = globalThis.fetch) {
  const form = doc.querySelector('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    // Validación nativa del navegador (required, type="email", maxlength).
    if (!form.reportValidity()) return;

    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = form.dataset.sendingText ?? 'Enviando…';
    setStatus(status, '', 'info');

    try {
      const response = await fetchFn(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      setStatus(status, form.dataset.successText ?? 'Mensaje enviado', 'ok');
    } catch {
      setStatus(status, form.dataset.errorText ?? 'No se pudo enviar', 'error');
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });
}
