#!/bin/sh
# Junta as partes de src/ num só index.html (ficheiro único, sem dependências locais).
# tools/spec.js gera primeiro src/specdoc.js, FORMAT.md e formato.html a partir de src/spec.md.
cd "$(dirname "$0")" && node tools/spec.js >/dev/null && cat src/head.html src/vocab.js src/i18n.js src/geo.js src/mid.js src/font.js src/export.js src/specdoc.js src/format.js src/panel.js > index.html
