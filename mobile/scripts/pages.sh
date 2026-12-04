#!/usr/bin/env sh
# Ajusta o build da web para o GitHub Pages (rodado depois de `expo export -p web`).
set -e
BASE="${EXPO_BASE_URL:-/vantyx}"
# favicon: o index.html não aponta para ele e o navegador procuraria na raiz do domínio
sed -i "s#</head>#<link rel=\"icon\" href=\"$BASE/favicon.ico\" /></head>#" dist/index.html
# iPhone: o app ocupa a tela inteira (atrás da câmera) e a faixa de cima fica grafite, não branca.
# viewport-fit=cover libera env(safe-area-inset-*), que o react-native-safe-area-context usa para as margens.
sed -i 's#width=device-width, initial-scale=1, shrink-to-fit=no#width=device-width, initial-scale=1, viewport-fit=cover#' dist/index.html
sed -i 's#</head>#<meta name="theme-color" content="\#121419" /><meta name="color-scheme" content="dark" /><meta name="apple-mobile-web-app-capable" content="yes" /><meta name="mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" /><meta name="apple-mobile-web-app-title" content="VANTYX" /><link rel="apple-touch-icon" href="'"$BASE"'/apple-touch-icon.png" /><style>html,body{background:\#121419;height:100%;height:100dvh;overscroll-behavior:none}\#root{min-height:100dvh}</style></head>#' dist/index.html
# abrir /vantyx/perfil direto: o Pages entrega o 404.html, que é o próprio app
cp dist/index.html dist/404.html
# sem Jekyll, para pastas como node_modules e _expo serem servidas
touch dist/.nojekyll
