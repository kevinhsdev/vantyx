# VANTYX

App para jogadores de Fortnite: aprender, achar parceiros e jogar competitivo. Protótipo navegável em Expo (React Native), em português, com dados de demonstração.

> VANTYX é independente e não é afiliado à Epic Games.

## Rodar

```bash
cd mobile
npm install
npx expo start
```

Leia o QR code com o Expo Go no celular, ou aperte `w` para abrir no navegador.

## Pastas

- `mobile/` o app (rotas em `mobile/src/app`, tema em `mobile/src/theme.ts`)
- Site: https://kevinhsdev.github.io/vantyx/ (publicado pelo GitHub Actions a cada push na main)
- `brand/` logo, ícone e marca em SVG (gerados por `mobile/scripts/make-brand.py`)
- `PRODUCT.md` e `DECISOES-DESIGN.md` produto e direção visual
- `.impeccable/` brief, perguntas e capturas da revisão de design

## Marca do APP

| Cor | Hex | Uso |
|---|---|---|
| Amarelo placar | `#F2C230` | progresso e ação principal |
| Grafite | `#121419` | fundo |
| Giz | `#F4F4F2` | texto |
| Vermelho | `#D93A40` | só ao vivo e erro |

Fontes: Barlow Condensed (títulos) e a fonte do sistema (texto). Avatares: DiceBear Notionists (CC0).
