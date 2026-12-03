# arrobaaas.github.io — Portafolio de Nicolás Reyes Orellana

[![CI](https://github.com/arrobaaas/arrobaaas.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/arrobaaas/arrobaaas.github.io/actions/workflows/ci.yml)
[![Despliegue](https://github.com/arrobaaas/arrobaaas.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/arrobaaas/arrobaaas.github.io/actions/workflows/deploy.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue.svg)](LICENSE)

Mi portafolio profesional, publicado en **https://arrobaaas.github.io**. Reúne mis proyectos con sus casos de estudio, mis habilidades, mi experiencia y un formulario de contacto, en español e inglés.

Este sitio también es un proyecto del portafolio: lo construí para que aplique lo mismo que muestro en los otros (seguridad, pruebas automatizadas y CI/CD).

![Portada del portafolio en escritorio y en celular, tema oscuro](docs/captura.webp)

## Puntos destacados

| Área                  | Qué hice                                                                                                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rendimiento**       | Lighthouse CI en cada push: 99–100 en rendimiento y 100 en accesibilidad, buenas prácticas y SEO, en 4 páginas. Fuentes propias, imágenes WebP con `srcset` y `modulepreload`.                                                      |
| **Accesibilidad**     | WCAG 2.1 AA: contraste verificado en ambos temas, navegación por teclado, foco visible, "Saltar al contenido" y respeto de `prefers-reduced-motion`.                                                                                |
| **Seguridad**         | CSP estricta en `<meta>` sin JavaScript en línea (`script-src 'self'`), contenido insertado siempre como texto (nunca `innerHTML`), `noopener noreferrer` en enlaces externos, acciones de GitHub fijadas por SHA y `security.txt`. |
| **Contenido en JSON** | Todos los textos viven en `content/es.json`, `content/en.json` y `content/projects.json`: se agrega un proyecto sin tocar el HTML.                                                                                                  |
| **i18n**              | Español e inglés con cambio en vivo; los tests verifican que ambos idiomas tengan exactamente las mismas claves.                                                                                                                    |
| **Calidad**           | 134 tests con Vitest + jsdom, ESLint, Prettier, validación de HTML, chequeo de enlaces rotos y `npm audit` en CI.                                                                                                                   |

## Stack

- HTML5 semántico + **Tailwind CSS v4** (compilado, sin CDN) + **JavaScript vanilla** (ES modules, sin bundler)
- Fuentes auto-hospedadas: Inter y JetBrains Mono
- Formulario de contacto con [Formspree](https://formspree.io) (sin backend propio)
- Calidad: Vitest, ESLint, Prettier, html-validate, linkinator y Lighthouse CI
- Despliegue: GitHub Pages con GitHub Actions

## Arquitectura

```
                    ┌──────────────────────────── GitHub Actions ───────────────────────────┐
 push / PR ───────▶ │ ci.yml:     lint · formato · tests · HTML · audit · enlaces · Lighthouse│
 push a main ─────▶ │ deploy.yml: lint · tests · build:site (_site/) ──▶ GitHub Pages         │
                    └────────────────────────────────────────────────────────────────────────┘

 Navegador:  index.html ──▶ theme-init.js (tema e idioma antes de pintar)
                       └──▶ main.js ──▶ carga content/{es|en}.json + projects.json
                                        └─▶ renderiza secciones, tarjetas y casos de estudio
```

- **Sin JavaScript en línea:** `theme-init.js` es un script externo bloqueante para que no haya parpadeo de tema y la CSP siga estricta.
- **Mejora progresiva:** el HTML trae el texto en español; JavaScript lo traduce y completa las secciones desde los JSON.
- **Casos de estudio:** `proyectos/*.html` contienen el diagrama SVG de arquitectura (sus textos también se traducen) y `case-study.js` arma el resto desde el JSON.

## Estructura

```
/
├── index.html · 404.html · robots.txt · sitemap.xml
├── proyectos/          # páginas de caso de estudio (agro-colab, segundo-cerebro, pacs-web)
├── assets/             # img/, fonts/, css/ (generado en el build), CV en PDF, og-image.png
├── content/            # textos del sitio: es.json, en.json, projects.json
├── src/
│   ├── css/input.css   # entrada de Tailwind + tokens de diseño (paleta cian)
│   └── js/             # módulos: tema, idioma, contenido, proyectos, contacto…
├── tests/              # Vitest + jsdom
├── scripts/            # build del sitio, chequeo de enlaces y generación del CV
├── .well-known/        # security.txt
└── .github/workflows/  # ci.yml y deploy.yml
```

## Desarrollo local

Requisitos: Node.js 20+ y Python 3 (solo para el servidor local).

```bash
npm install          # instalar dependencias
npm run dev          # compilar Tailwind en modo watch (dejar abierto)
npm run serve        # en otra terminal: http://localhost:8000
```

Otros comandos:

| Comando              | Qué hace                                                               |
| -------------------- | ---------------------------------------------------------------------- |
| `npm run check`      | ESLint + Prettier + tests + validación de HTML (lo mismo que el CI)    |
| `npm test`           | Tests con Vitest                                                       |
| `npm run build:site` | Arma `_site/` con solo los archivos que se publican                    |
| `npm run links`      | Busca enlaces rotos en `_site/` (requiere `build:site`)                |
| `npm run cv`         | Regenera el CV en PDF desde `content/es.json` (requiere Google Chrome) |
| `npm run format`     | Formatea todo con Prettier                                             |

### Agregar un proyecto

1. Agrega su entrada en `content/projects.json` (`featured` o `secondary`).
2. Agrega sus textos en `content/es.json` y `content/en.json`, bajo `projects.items.<id>`.
3. Corre `npm test`: los tests avisan si falta una clave en alguno de los dos idiomas.

## Cómo lo construí

Lo desarrollé por fases (setup, layout, contenido, proyectos, i18n, SEO/seguridad, CI y revisión final), con un commit por fase. Usé **Claude Code** como asistente: revisé, probé y entendí cada cambio antes de integrarlo, y las cifras que muestra el sitio (tests, endpoints, cobertura) las verifiqué corriendo los repos de cada proyecto.

## Licencia

Código bajo licencia [MIT](LICENSE). Los textos, el CV y las imágenes son de Nicolás Reyes Orellana.
