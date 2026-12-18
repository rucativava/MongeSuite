#!/bin/sh
# Junta as partes de src/ num só index.html (ficheiro único, sem dependências locais).
cd "$(dirname "$0")" && cat src/head.html src/vocab.js src/i18n.js src/geo.js src/mid.js src/font.js src/export.js src/format.js src/panel.js > index.html
node tools/spec.js >/dev/null
