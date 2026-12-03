#!/usr/bin/env bash
# Arma la carpeta _site/ con SOLO los archivos que se publican (lo mismo que sube
# el despliegue y lo que audita Lighthouse CI). Uso: npm run build:site
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build --silent             # CSS de Tailwind minificado
rm -rf _site && mkdir _site
cp -r index.html 404.html robots.txt sitemap.xml proyectos assets content .well-known _site/
mkdir -p _site/src && cp -r src/js _site/src/
echo "Sitio armado en _site/ ($(find _site -type f | wc -l) archivos)"
