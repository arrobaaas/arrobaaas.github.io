# Pendientes

Lo que falta revisar o decidir. Última revisión: 3 dic. 2026 (Fase 8). No quedan marcadores `TODO` en el código.

## Para revisar (Nicolás)

- [ ] **CV** (`assets/CV_Nicolas_Reyes_Orellana.pdf`): se genera desde `content/es.json` con `npm run cv`, sin teléfono ni dirección. Revísalo; si cambias textos del sitio, vuelve a correr `npm run cv`.
- [ ] Leer las secciones **"Qué aprendí"** de los 3 casos de estudio (`content/es.json`): están redactadas a partir de lo que muestran los repos, pero son tu voz; cámbialas si no te representan.
- [ ] Revisar la traducción al inglés (`content/en.json`).
- [ ] Agro-Colab no tiene "Próximos pasos" en su README; si el equipo tiene planes, se agregan en `content/es.json`.
- [ ] Segundo Cerebro: confirmar el período "oct. – nov. 2026" (sacado del historial de commits).
- [ ] Probar un envío real del formulario de contacto (Formspree) desde el sitio publicado.
- [ ] Revisar la vista previa en LinkedIn con https://www.linkedin.com/post-inspector/ (pegar `https://arrobaaas.github.io`).
- [ ] Opcional: registrar el sitio en Google Search Console y enviar `sitemap.xml`.

## PACS Web (demo)

- [ ] Supabase pausa los proyectos gratuitos tras ~1 semana sin uso: si la demo deja de cargar casos, entra al panel de Supabase y reactívalo. En la Fase 9 se propondrá una solución (issue).
- [ ] Confirmar en Supabase que **"Allow new users to sign up"** está desactivado (Authentication → Sign In / Providers), para que nadie pueda crearse una cuenta de docente.

## Hecho

- [x] Paleta **B · Cian ingeniería**, foto de LinkedIn (sin metadatos) y formulario con Formspree (`mrpkzkpv`).
- [x] Cifras verificadas corriendo los repos (3 dic. 2026): Agro-Colab **290 tests**, **37 endpoints**; PACS Web **81 tests**, **88,81 %** de cobertura. El sitio y el CV usan estas cifras.
- [x] Demos verificadas: Agro-Colab, Segundo Cerebro y PACS Web (conectada al nuevo proyecto de Supabase; el caso de cerebro sin archivo se retiró).
- [x] Capturas de los proyectos tomadas de `docs/capturas/` de cada repo.
- [x] **Lighthouse CI** en cada push: 99–100 en rendimiento y 100 en accesibilidad, buenas prácticas y SEO en las 4 páginas.
- [x] CI con lint, formato, 134 tests, validación de HTML, `npm audit` y chequeo de enlaces rotos.

## Notas

- Segundo Cerebro comparte origen (`arrobaaas.github.io`) con este portafolio: el portafolio no debe cargar **nunca** scripts de terceros (la CSP `script-src 'self'` lo garantiza).
- GitHub Pages no permite cabeceras HTTP propias, así que la CSP va en `<meta>` y no se puede usar `frame-ancestors` (protección anti-iframe), que solo funciona como cabecera.
- 69 commits de Agro-Colab figuran con el autor "Tu Nombre" (git mal configurado en algún equipo). No se reescribió el historial (repo de equipo).
