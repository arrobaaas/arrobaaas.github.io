#!/usr/bin/env bash
# Regenera assets/CV_Nicolas_Reyes_Orellana.pdf a partir de content/es.json.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 -I scripts/generate-cv.py "$PWD" "$tmp/cv.html"
google-chrome --headless --disable-gpu --no-first-run --user-data-dir="$tmp/chrome" \
  --no-pdf-header-footer --print-to-pdf="$PWD/assets/CV_Nicolas_Reyes_Orellana.pdf" \
  "file://$tmp/cv.html" 2>/dev/null
echo "CV generado en assets/CV_Nicolas_Reyes_Orellana.pdf"
