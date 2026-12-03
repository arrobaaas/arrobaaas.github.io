# arrobaaas.github.io — Portafolio de Nicolás Reyes Orellana

Portafolio profesional publicado en **https://arrobaaas.github.io**: proyectos, casos de estudio, habilidades y contacto.

> 🚧 En construcción (Fase 1 de 8: setup del proyecto).

## Stack

- HTML5 semántico + **Tailwind CSS v4** (compilado, sin CDN) + **JavaScript vanilla** (ES modules)
- Fuentes auto-hospedadas: Inter y JetBrains Mono
- Calidad: ESLint, Prettier, Vitest
- Despliegue: GitHub Pages con GitHub Actions

## Estructura

```
/
├── index.html
├── proyectos/          # páginas de caso de estudio
├── assets/             # img/, fonts/, css/ (generado), CV en PDF
├── content/            # textos del sitio en JSON (es, en, proyectos)
├── src/
│   ├── css/input.css   # entrada de Tailwind + tokens de diseño
│   └── js/             # módulos JavaScript
├── tests/              # tests de Vitest
└── .github/workflows/  # CI y despliegue
```

## Desarrollo local

Requisitos: Node.js 20+ y Python 3 (solo para el servidor local).

```bash
npm install          # instalar dependencias
npm run dev          # compilar Tailwind en modo watch (dejar abierto)
npm run serve        # en otra terminal: http://localhost:8000
```

Otros comandos:

```bash
npm run build         # CSS minificado para producción
npm run lint          # ESLint
npm run format        # Prettier (formatear)
npm run format:check  # Prettier (solo verificar)
npm test              # Vitest
```

## Licencia

Código bajo licencia [MIT](LICENSE). Los textos, el CV y las imágenes son de Nicolás Reyes Orellana.
