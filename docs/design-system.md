# Design System — Syntaxis Skill Check

> Documentação viva da camada de design system no código após o **Épico 48a**
> (`DESIGN.md` v5.0, tokens DTCG v4.0.0, Patterns v2). As fontes de verdade
> continuam sendo `DESIGN.md` (regras de marca) e `design/tokens.json` (valores),
> ambos cópias byte a byte de `brand/`. O histórico das versões anteriores
> (Tailwind, Recharts, `components/patterns/`) está em `GOLIVE.md`,
> `specs/epicos/` e `design/archive/`.

## 1. Fonte de verdade

| O que                                                            | Onde                                                                      |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Regras de marca (voz, paleta, tipografia, padrões, checklist)    | `DESIGN.md` (v5.0, cópia byte a byte de `brand/DESIGN.md`)                |
| Valores de token (cor, tipografia, raio, sombra, padrão) — DTCG  | `design/tokens.json` (v4.0.0, cópia de `brand/tokens/…`)                  |
| Pacote do design system (Ant Design 6 + ECharts + variáveis CSS) | `vendor/syntaxis-theme/` (cópia do `dist` de `brand/sistema`)             |
| Provider de tema e extração SSR de CSS-in-JS                     | `components/providers.tsx` (`AntdRegistry` + `SyntaxisThemeCoreProvider`) |
| Estilos locais por componente                                    | CSS Modules (`*.module.css`) consumindo variáveis `--stx-*`               |
| Fontes de tela (Plus Jakarta Sans, Inter, IBM Plex Mono)         | `public/fonts/` (carregadas por `@font-face` com nome literal)            |
| Tokens/catálogos substituídos (nunca apagados)                   | `design/archive/`                                                         |

O build da Vercel clona apenas este repositório (`brand/` não existe no
ambiente de produção), por isso `DESIGN.md`, `design/tokens.json` e
`vendor/syntaxis-theme/` são cópias versionadas aqui. Para atualizar, regenere
o pacote em `brand/sistema` (`npm run pack:theme`), copie os artefatos de
`brand/` para cá e rode `npm run check:brand-sync`.

## 2. Gates e sincronização

Todos os gates abaixo rodam automaticamente em `npm run prebuild` e no CI:

```bash
npm run check:brand-sync       # DESIGN.md, design/tokens.json e vendor/syntaxis-theme/ idênticos a brand/
npm run check:tokens-breaking  # diff de design/tokens.json contra v3.1.0 limitado ao que o changelog v4.0.0 declara
npm run lint:colors            # falha se encontrar literal hex/rgb/hsl fora dos tokens (inclui CSS Modules)
npm run audit:contrast         # recalcula design/contrast-report.md e cobra WCAG AA em claro/escuro
npm run lint:patterns          # impede usar os dois patterns (Arranjo e Sinal) no mesmo arquivo
```

`lint:colors` e `audit:contrast` aceitam apenas as exceções documentadas em
`KNOWN_SUBSTITUTES` (`scripts/audit-contrast.mjs`). O tema (claro, escuro e
sistema) é gravado em `syntaxis-color-scheme`; um script em `app/layout.tsx`
aplica o tema antes do primeiro paint para evitar flash ou divergência de
hidratação.

## 3. Patterns (Patterns v2, `DESIGN.md` §6)

`components/brand/BrandPattern.tsx` é o único ponto de entrada para os patterns
da marca no app, usando os componentes de `@syntaxis/antd-theme` renderizados
após a hidratação (sem divergência de tema no HTML inicial):

| Componente / modo                             | Onde                                       | Regra                                                                            |
| --------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| `<BrandPattern kind="sinal" mode="edge" />`   | `/` (`components/landing/HeroSection.tsx`) | Faixa na borda direita do hero, estática, nunca atrás de texto; oculta < 560 px  |
| `<BrandPattern kind="sinal" bands={...} />`   | `/resultado` (`DimensionScoreCards.tsx`)   | Modo de dado: uma faixa por dimensão, com legenda e texto alternativo descritivo |
| `<BrandPattern kind="arranjo" mode="edge" />` | `/` (`FinalCtaSection.tsx`)                | Banda Ink de fechamento, longe do Sinal                                          |

Regras travadas por gate e convenção:

- Um pattern por bloco, estáticos, nunca atrás de texto e nunca em Lime.
- `npm run lint:patterns` reprova se um arquivo usar `arranjo` e `sinal` juntos.
- As demais rotas (`/quiz`, `/lead`, `/newsletter`, `/privacidade` e 404) não
  levam pattern nesta versão.

## 4. Pipeline de assets generativos

Imagens ilustrativas são geradas via Nano Banana Pro através do `agy`
(Antigravity CLI), nunca desenhadas à mão nem geradas ad-hoc:

1. Prompt versionado em `assets/prompts/<slug>.md` (+ bloco compartilhado em
   `assets/prompts/_brand-block.md`).
2. Geração via `.agents/skills/gerar-asset-marca/SKILL.md`, saída bruta em
   `assets/generated/raw/<slug>/<data>-vN.png`.
3. Gate de revisão humana contra o checklist de marca (`DESIGN.md` §11).
4. Publicação: `npm run assets:process -- <slug> --raw <path> --dark <hex> --light <hex> --widths <n,n,...>`
   (duotone, variantes AVIF/WebP e atualização de `assets/manifest.json`).
5. `npm run assets:verify-manifest` e `npm run assets:verify-palette` (no
   `prebuild`) garantem origem rastreável, orçamento de peso e aderência à
   paleta.

## 5. Logo / wordmark

O símbolo oficial e o wordmark em Plus Jakarta Sans (dimensionados pelo glifo)
vêm diretamente do componente `SyntaxisLogo` de `@syntaxis/antd-theme`, usado
em:

- `components/site-header.tsx` (`<SyntaxisLogo size="sm" />`)
- `components/site-footer.tsx` (`<SyntaxisLogo size="sm" />`)
- `components/result/ReportHeader.tsx` (`<SyntaxisLogo size="sm" />`)

## 6. Gráficos e card compartilhável

- **Radar e prioridades (`/resultado`):** `components/result/RadarSection.tsx`
  e `components/result/PriorityCareerSkills.tsx` usam `SyntaxisEChart`
  (`@syntaxis/antd-theme` / ECharts), seguindo a forma de ênfase da
  `DESIGN.md` §10.
- **Card compartilhável (`components/result/ShareRadarButton.tsx`):** gera um
  PNG 1080×1080 no navegador via **Canvas 2D**, sem PII, consumindo tokens de
  `@syntaxis/antd-theme` (`SYNTAXIS_PALETTE`, `SYNTAXIS_INK_SCALE`, `withAlpha`),
  tipografia Plus Jakarta Sans e IBM Plex Mono, e **sem pattern**.

## 7. Componentes e acessibilidade

| Componente                                                               | Onde               | Regra                                                                                                                                                                    |
| ------------------------------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NextStepBand` / `NextStepRepeat` (`components/result/NextStepBand.tsx`) | `/resultado`       | Banda Ink logo depois da banda Deep Forest das prioridades; único botão Lime da página. A repetição no fim é outline.                                                    |
| `SaveShareRow` (`components/result/SaveShareRow.tsx`)                    | `/resultado`       | Reenvio por e-mail, card do radar, PDF. Só outline.                                                                                                                      |
| `NewsletterPage` (`components/newsletter/`)                              | `/newsletter`      | Hero com posts reais, bloco por segmento (um eixo, FEAR ou GREED), "o que chega", quem escreve, perguntas e fechamento em Ink fixa, sem pattern. `SubscribeButton` Lime. |
| `AuthorBlock` (`components/newsletter/AuthorBlock.tsx`)                  | `/newsletter`, `/` | Card na escala `radius.*` da v5.0 com hairline. Sem retrato, o símbolo da marca em Chalk sobre Deep Forest — nunca foto de outra pessoa. Some quando `author` é `null`.  |
| `HowItWorksSection` (`components/landing/HowItWorksSection.tsx`)         | `/`                | Três passos numerados em Plex Mono, hairline entre eles, sem ícone nem pattern.                                                                                          |
| `FaqSection` (`components/landing/FaqSection.tsx`)                       | `/`                | `details`/`summary` nativos, coluna de leitura, sem pattern.                                                                                                             |
| `QuestionCard` (`components/quiz/QuestionCard.tsx`)                      | `/quiz`            | Faixas do meio (rola só ela) e da base (botão fixo). Alternativas em escala confortável, linha de 44 px, anel de foco visível.                                           |
| `app/not-found.tsx`                                                      | 404                | Eyebrow, título e botão. Sem imagem nem pattern.                                                                                                                         |

**Foco:** contorno sólido de 2 px com offset de 2 px (contraste ≥ 3:1 entre
estados, SC 2.4.13). **Banner de consentimento (`ConsentBanner.tsx`):** sem
Lime; enquanto aberto, reserva a própria altura em `scroll-padding-bottom` e
no fim do `body` para o foco nunca ficar atrás dele (SC 2.4.11).

## 8. Evidência de go-live

Auditorias de QA visual, acessibilidade, desempenho e checklists de conferência
humana (incluindo Épicos 42–47 e a migração para a v5.0 no Épico 48a) estão
documentadas em `GOLIVE.md`.
