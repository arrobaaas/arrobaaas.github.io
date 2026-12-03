// Tests de la sección de contacto: copiar correo y envío del formulario.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initContactForm, initCopyEmail } from '../src/js/contact.js';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('copiar correo', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button data-copy="yo@ejemplo.cl" data-copied-text="Copiado" data-error-text="Error"
              aria-describedby="st">Copiar</button>
      <p id="st"></p>`;
  });

  it('copia el correo y lo anuncia', async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue() };
    initCopyEmail(document, clipboard);
    document.querySelector('button').click();
    await flush();
    expect(clipboard.writeText).toHaveBeenCalledWith('yo@ejemplo.cl');
    expect(document.getElementById('st').textContent).toBe('Copiado');
  });

  it('muestra un error si el portapapeles falla', async () => {
    initCopyEmail(document, { writeText: vi.fn().mockRejectedValue(new Error('no')) });
    document.querySelector('button').click();
    await flush();
    expect(document.getElementById('st').textContent).toBe('Error');
  });
});

describe('formulario de contacto', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <form action="https://formspree.io/f/test" data-contact-form
            data-success-text="OK" data-error-text="FALLO">
        <input name="nombre" required />
        <input name="email" type="email" required />
        <textarea name="mensaje" required></textarea>
        <button type="submit">Enviar</button>
        <p data-form-status></p>
      </form>`;
    // Valores escritos "por el usuario" (no como valor por defecto, para probar form.reset()).
    document.querySelector('[name="nombre"]').value = 'Ana';
    document.querySelector('[name="email"]').value = 'ana@ejemplo.cl';
    document.querySelector('[name="mensaje"]').value = 'Hola';
  });

  const submit = () =>
    document.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));

  it('envía a Formspree con fetch y muestra éxito', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true });
    initContactForm(document, fetchFn);
    submit();
    await flush();
    const [url, options] = fetchFn.mock.calls[0];
    expect(url).toBe('https://formspree.io/f/test');
    expect(options.method).toBe('POST');
    expect(options.headers.Accept).toBe('application/json');
    expect(document.querySelector('[data-form-status]').textContent).toBe('OK');
    expect(document.querySelector('[name="nombre"]').value).toBe(''); // formulario limpio
  });

  it('muestra error si el servidor responde mal y reactiva el botón', async () => {
    initContactForm(document, vi.fn().mockResolvedValue({ ok: false, status: 422 }));
    submit();
    await flush();
    expect(document.querySelector('[data-form-status]').textContent).toBe('FALLO');
    expect(document.querySelector('button').disabled).toBe(false);
  });

  it('no envía si faltan campos obligatorios', async () => {
    const fetchFn = vi.fn();
    initContactForm(document, fetchFn);
    document.querySelector('[name="mensaje"]').value = '';
    submit();
    await flush();
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
