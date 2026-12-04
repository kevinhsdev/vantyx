#!/usr/bin/env sh
# Ajusta o build da web para o GitHub Pages (rodado depois de `expo export -p web`).
set -e
BASE="${EXPO_BASE_URL:-/vantyx}"
# favicon: o index.html não aponta para ele e o navegador procuraria na raiz do domínio
sed -i "s#</head>#<link rel=\"icon\" href=\"$BASE/favicon.ico\" /></head>#" dist/index.html
# abrir /vantyx/perfil direto: o Pages entrega o 404.html, que é o próprio app
cp dist/index.html dist/404.html
# sem Jekyll, para pastas como node_modules e _expo serem servidas
touch dist/.nojekyll
