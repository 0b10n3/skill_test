# Fontes da marca, servidas do próprio repo (Épicos 39 e 48)

O build não baixa fonte da rede: `next/font/google` falhava de forma intermitente no Turbopack e
derrubou um deploy de produção (Épico 39). No Épico 48 (nova identidade, DESIGN.md v5.0 Q1) o trio
de tela passou a Plus Jakarta Sans, Inter e IBM Plex Mono.

| Arquivo                                                                    | Uso                                                                   |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `plus-jakarta-sans-latin-wght.woff2`, `inter-latin-wght.woff2` (variáveis) | site — `@font-face` em `app/globals.css`, preload em `app/layout.tsx` |
| `ibm-plex-mono-{400,500,600,700}-latin.woff2`                              | site — idem (eyebrow, dados, tabular)                                 |
| `plus-jakarta-sans-700.woff`, `inter-400.woff`                             | `app/opengraph-image.tsx` (o Satori não lê woff2)                     |

Não use `next/font/local`: ele renomeia a família, e os tokens do design system
(`@syntaxis/antd-theme`, `--stx-font-*`, tema do antd e do ECharts) e o Canvas do card de radar usam
o nome literal (`'Plus Jakarta Sans Variable'`, `'Inter Variable'`, `'IBM Plex Mono'`). Por isso os
`@font-face` declaram exatamente esses nomes.

Licença: SIL Open Font License 1.1 (`OFL-*.txt`).
