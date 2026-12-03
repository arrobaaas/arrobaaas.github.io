# Pendientes

Datos o decisiones que faltan. Cada uno tiene su `TODO` en el código cuando corresponde.

## Decisiones

- [x] Paleta elegida: **B · Cian ingeniería**.
- [x] Formulario conectado a Formspree (`https://formspree.io/f/mrpkzkpv`). Probar un envío real cuando el sitio esté publicado.
- [x] Foto de LinkedIn agregada (`assets/img/nicolas-reyes-*.webp`, sin metadatos).

## Datos por confirmar

- [x] Demo de **Segundo Cerebro** (del README): https://arrobaaas.github.io/segundo-cerebro/web/
- [ ] Confirmar que la demo de **PACS Web** está publicada (https://arrobaaas.github.io/Web_Dicom_Medical/).
- [x] PACS Web verificado (3 dic. 2026): 81 tests, 88,81 % de cobertura de líneas.
- [x] Agro-Colab verificado (3 dic. 2026): **290 tests** (no 139), **37 endpoints** (no ~40), 193 commits. El sitio usa las cifras reales.
- [ ] **Actualizar el CV** con las cifras reales de Agro-Colab (290 tests, 37 endpoints) y el total de 370+ tests.

## Archivos que aporta Nicolás

- [ ] `assets/CV_Nicolas_Reyes_Orellana.pdf` (versión actualizada).
- [ ] Capturas de los proyectos (o se toman de `docs/capturas/` de cada repo).

## Configuración

- [x] `gh` con sesión y permiso `workflow`; Pages publica con GitHub Actions.

## Revisar textos (Fase 4)

- [ ] Leer las secciones **"Qué aprendí"** de los 3 casos de estudio (`content/es.json`): están redactadas a partir de lo que muestran los repos, pero son tu voz; cámbialas si no te representan.
- [ ] Agro-Colab no tiene "Próximos pasos" en su README; si el equipo tiene planes, se agregan en `content/es.json`.
- [ ] Segundo Cerebro: el período es "oct. – nov. 2026" (sacado del historial de commits).

## Notas

- El README de **Web_Dicom_Medical** ya está actualizado (tests, arquitectura, hoja de ruta). La Fase 9 será más corta de lo previsto.
- Segundo Cerebro comparte origen (`arrobaaas.github.io`) con este portafolio: el portafolio no debe cargar **nunca** scripts de terceros (la CSP `script-src 'self'` lo garantiza).

## SEO y difusión (Fase 6)

- [x] **Lighthouse CI** en cada push (Fase 7): 99–100 en rendimiento y 100 en accesibilidad, buenas prácticas y SEO en las 4 páginas.
- [ ] Cuando subas el CV, quitar la excepción `CV_Nicolas_Reyes_Orellana.pdf` de `scripts/check-links.mjs` para que el chequeo de enlaces lo verifique.
- [ ] Al publicar, revisar la vista previa en LinkedIn con https://www.linkedin.com/post-inspector/ (pegar `https://arrobaaas.github.io`).
- [ ] Opcional: registrar el sitio en Google Search Console y enviar `sitemap.xml`.
- Nota: GitHub Pages no permite cabeceras HTTP propias, así que la CSP va en `<meta>` y no se puede usar `frame-ancestors` (protección anti-iframe), que solo funciona como cabecera.
