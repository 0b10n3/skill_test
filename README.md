# Syntaxis Skill Check

[![CI](https://github.com/0b10n3/skill_test/actions/workflows/ci.yml/badge.svg)](https://github.com/0b10n3/skill_test/actions/workflows/ci.yml)

Quiz adaptativo de diagnóstico de conhecimento técnico em finanças/matemática financeira, com seleção de perguntas por senioridade, scoring no servidor e captura de lead via MailerLite.

Especificação completa do produto em [`/specs`](./specs).

## Rotas

| Rota           | O que é                                                                                        | Indexável |
| -------------- | ---------------------------------------------------------------------------------------------- | --------- |
| `/`            | Landing: hero, como funciona, o que avaliamos, metodologia, quem escreve, perguntas frequentes | sim       |
| `/quiz`        | Senioridade + 15 questões, em três faixas dentro de `h-dvh`                                    | não       |
| `/lead`        | Nome, e-mail e opt-in (MailerLite)                                                             | não       |
| `/resultado`   | Relatório: veredito, radar, prioridades, ponte para a página final, gabarito                   | não       |
| `/newsletter`  | Página final: inscrição no Substack, personalizada pelo diagnóstico                            | sim       |
| `/privacidade` | Política de privacidade                                                                        | sim       |
| qualquer outra | 404 da marca (`app/not-found.tsx`)                                                             | não       |

Respostas e resultado vivem só em memória (`lib/quiz-context.tsx`); com respostas e sem
resultado, recarregar a página pede confirmação. Toda execução local que envia o `/lead` leva
`MAILERLITE_API_KEY=e2e-invalid` — a chave real criaria inscritos de teste no MailerLite.

## Stack

- Next.js 15 (App Router) + TypeScript estrito
- Design system da marca: `@syntaxis/antd-theme` (Ant Design 6 + ECharts), vendorizado em
  `vendor/syntaxis-theme/` a partir de `brand/sistema` (Épico 48)
- `@ant-design/nextjs-registry` (CSS-in-JS extraído no servidor) e CSS Modules por componente
- Zod (validação client + server)
- MailerLite (`@mailerlite/mailerlite-nodejs`, captura de lead)
- ESLint + Prettier
- Vitest + Testing Library (unitário/integração) + Playwright + axe-core (E2E, acessibilidade, visual)
- Deploy: Vercel (preview por PR, produção a partir de `main`)

## Setup local

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Copie `.env.example` para `.env.local` e preencha as variáveis necessárias (ver seção abaixo).

**Leads de teste:** a `.env.local` tem a `MAILERLITE_API_KEY` real. Toda execução local que envia
o formulário de `/lead` (dev, `npm run test:e2e`, Lighthouse do fluxo) deve levar
`MAILERLITE_API_KEY=e2e-invalid` no comando — a variável do shell vence a do arquivo, e a falha
do MailerLite não bloqueia o fluxo. Sem isso, cada rodada grava leads `@example.com` na conta
real:

```bash
MAILERLITE_API_KEY=e2e-invalid npm run test:e2e
```

## Scripts disponíveis

| Script                              | Descrição                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                       | Servidor de desenvolvimento (Turbopack)                                                                             |
| `npm run build`                     | Build de produção                                                                                                   |
| `npm run start`                     | Roda o build de produção localmente                                                                                 |
| `npm run lint`                      | ESLint                                                                                                              |
| `npm run typecheck`                 | `tsc --noEmit`                                                                                                      |
| `npm run format`                    | Formata o código com Prettier                                                                                       |
| `npm run format:check`              | Verifica formatação sem alterar arquivos                                                                            |
| `npm run test`                      | Suíte de testes unitários/integração (Vitest)                                                                       |
| `npm run test:e2e`                  | Suíte E2E (Playwright) contra um build de produção                                                                  |
| `npm run test:e2e:update-snapshots` | Regenera os snapshots visuais do Playwright                                                                         |
| `npm run test:lighthouse`           | Auditoria Lighthouse (Performance/A11y/SEO) contra `/`                                                              |
| `npm run test:lighthouse:flow`      | Auditoria Lighthouse nas 4 rotas públicas via User Flow (ver [`GOLIVE.md`](./GOLIVE.md))                            |
| `npm run check:tokens-breaking`     | Falha se o diff de `design/tokens.json` contra a v3.1.0 sair do que o changelog da v4.0.0 declara                   |
| `npm run check:brand-sync`          | Falha se `DESIGN.md`, `design/tokens.json` ou `vendor/syntaxis-theme/` divergirem de `brand/`                       |
| `npm run lint:colors`               | Falha se algum `.ts`/`.tsx` em `app/`, `components/`, `lib/`, `content/` tiver cor hex/rgb/hsl fora dos tokens      |
| `npm run audit:contrast`            | Gera `design/contrast-report.md` checando contraste WCAG AA de todos os pares semânticos claro/escuro               |
| `npm run lint:patterns`             | Falha se algum arquivo usar os dois patterns (Arranjo e Sinal) — "um pattern por bloco" (`DESIGN.md` §6)            |
| `npm run assets:process`            | Corrige cor (duotone), gera variantes AVIF/WebP e publica um asset aprovado em `public/img/` (ver `--help` no uso)  |
| `npm run assets:verify-manifest`    | Falha se algum asset publicado não tiver origem/orçamento no manifest, ou se houver arquivo órfão em `public/img/`  |
| `npm run assets:verify-palette`     | Falha se a amostragem de pixels de algum asset publicado cair fora da tolerância de paleta da marca                 |
| `npm run validate:questions`        | Valida `content/questions.json` contra o blueprint de senioridade (`docs/metodologia.md`)                           |
| `npm run item-stats`                | Agrega os logs de telemetria de itens em taxa de acerto/distribuição por alternativa (ver `docs/metodologia.md` §7) |

## Variáveis de ambiente

Ver [`.env.example`](./.env.example) para a lista completa e documentada. Nenhuma chave sensível é commitada — `.env.local` está no `.gitignore`.

## Banco de questões

`content/questions.json` é o banco canônico (v2, desde o Épico 10): 5
dimensões de competência × 5 senioridades, com seleção determinística de 15
itens por nível (3 por dimensão) em `lib/quiz-selection.ts`, conforme o
blueprint descrito em [`docs/metodologia.md`](./docs/metodologia.md). Toda
alteração de item passa por `npm run validate:questions` (também bloqueante
em CI). Bancos substituídos vão para `data/archive/` (nunca apagados) — ver
`data/archive/README.md`.

O motor de diagnóstico (`lib/diagnostico/`) transforma as respostas em
score por dimensão, classificação, prioridades de carreira e pontos
fortes/atenção — modelo completo em `docs/metodologia.md`. Cada submissão
também alimenta a telemetria de itens (taxa de acerto e distribuição por
alternativa, por item e por nível) via `npm run item-stats`.

## Marca, tema e patterns (Épico 48)

A interface é o design system da marca: `@syntaxis/antd-theme`, gerado em `brand/sistema`
(`npm run pack:theme`) e vendorizado em `vendor/syntaxis-theme/`, porque o build da Vercel clona
só este repositório. `DESIGN.md` (regra, v5.0) e `design/tokens.json` (valores, DTCG v4.0.0) são
cópias byte a byte de `brand/`. `npm run check:brand-sync` (parte do `prebuild`) confere as três
cópias; para atualizar, copie de `brand/` e rode o check. `check:tokens-breaking` só aceita as
quebras que o changelog da v4.0.0 declara.

- **Tema:** `components/providers.tsx` monta o `AntdRegistry` e o `SyntaxisThemeCoreProvider`
  (claro, escuro e sistema, gravado em `syntaxis-color-scheme`); um script em `app/layout.tsx`
  aplica o tema antes do primeiro paint. Fontes servidas de `public/fonts` (Plus Jakarta Sans e
  Inter; Plex Mono nos dados).
- **Cor:** só de token. `npm run lint:colors` reprova literal hex/rgb/hsl fora dos tokens e
  `npm run audit:contrast` reprova par semântico abaixo do AA (exceções documentadas em
  `KNOWN_SUBSTITUTES`, `scripts/audit-contrast.mjs`).
- **Patterns (Patterns v2, `DESIGN.md` §6):** `components/brand/BrandPattern.tsx` é a porta de
  entrada para o #02 Sinal (hero e resultado) e o #04 Arranjo (fechamento), desenhados pelo
  pacote depois da hidratação. Um por bloco, na borda, nunca atrás de texto —
  `npm run lint:patterns` trava os dois no mesmo arquivo. O card compartilhável do resultado
  (`ShareRadarButton.tsx`) não tem pattern.
- **Gráficos:** `SyntaxisEChart` do pacote (radar e prioridades em `components/result/`), com a
  forma de ênfase da `DESIGN.md` §10.

O histórico das versões anteriores (Tailwind, Recharts, `components/patterns/`) está em
`GOLIVE.md`, `specs/epicos/` e `design/archive/`.

## Pipeline de assets generativos (Épico 16)

> **Estado atual: lote inicial gerado e publicado.** Este épico foi
> entregue como _scaffold_ — a geração de imagem real via Nano Banana Pro
> depende do `agy` (Antigravity CLI), que não estava disponível no
> ambiente onde o pipeline foi montado. Os 9 assets do lote inicial foram
> gerados e aprovados posteriormente (via `agy`, fora deste ambiente) e já
> estão em `assets/manifest.json`/`public/img/`, consumidos pelos Épicos
> 17-18.

Geração de imagem tratada como build reprodutível (`docs/design-system.md`
§4): o
prompt versionado é código-fonte, a saída bruta é artefato imutável, a
aprovação é registrada, o publicado é sempre derivado por script.

- **`assets/prompts/<slug>.md`** — um arquivo por asset (frontmatter com
  uso/proporção/resolução/variantes/orçamento de peso + corpo com o
  prompt e restrições negativas específicas). `assets/prompts/_brand-block.md`
  é o bloco de marca compartilhado (paleta, direção estética, proibições)
  — nunca copiado dentro de cada prompt individual, sempre concatenado na
  hora de montar o prompt final.
- **`.agents/skills/gerar-asset-marca/SKILL.md`** — contrato completo de
  como invocar o Nano Banana Pro via `agy` a partir de um slug, gravar a
  saída versionada em `assets/generated/raw/<slug>/<data>-vN.png` (nunca
  sobrescrevendo), e como iterar um prompt reprovado no gate de revisão
  humana.
- **`npm run assets:process -- <slug> --raw <path> --dark <hex> --light <hex> --widths <n,n,...>`**
  (`scripts/process-asset.mjs`) — publica um asset aprovado: aplica
  correção de cor por **duotone** (remapeia cada pixel para um ponto
  exato na reta entre dois hexes dos tokens — aderência à paleta garantida
  por construção, não "aproximada"), gera as variantes AVIF/WebP
  configuradas em `public/img/<slug>/`, e atualiza `assets/manifest.json`.
- **`npm run assets:verify-manifest`** / **`npm run assets:verify-palette`**
  (parte do `prebuild`) — todo asset publicado tem origem (prompt + raw
  aprovado) e orçamento no manifest, nenhum arquivo em `public/img/` fica
  órfão; e todo pixel amostrado de cada asset publicado cai dentro da
  tolerância de paleta documentada em `scripts/lib/palette.mjs` (o
  segmento dark↔light do duotone registrado no manifest, não uma lista
  solta de cores — ver comentário no topo de `scripts/verify-asset-palette.mjs`
  para o porquê).

## SEO e Analytics (Épico 21)

Camada única de tracking: `lib/analytics/track.ts` exporta `track(evento,
params)` — nenhum componente chama `gtag`/`fbq` diretamente. Sanitiza PII
por chave e por formato de valor antes de despachar para GA4 e Meta Pixel
(taxonomia completa em `lib/analytics/track.ts`, testada em
`__tests__/analytics-track.test.ts`).

GA4/Meta Pixel só carregam depois de aceite explícito no banner de
consentimento LGPD (`components/analytics/ConsentBanner.tsx` +
`lib/analytics/consent.ts`) — nada é montado antes disso, então nenhuma
requisição sai (coberto por `e2e/consent.spec.ts`, que intercepta rede). O
banner não aparece em `/quiz`/`/lead` (viewport único, sem scroll — um
banner fixo no rodapé colidiria com o CTA da tarefa); o consentimento é
resolvido na landing na maioria dos casos, ou reaparece em `/resultado`.
IDs via `NEXT_PUBLIC_GA_MEASUREMENT_ID`/`NEXT_PUBLIC_META_PIXEL_ID` (ver
`.env.example`) — nunca hardcoded, em branco fora de produção.

`/quiz`, `/lead` e `/resultado` têm `metadata.robots: noindex` (conteúdo
transacional/pessoal); `app/robots.ts` e `app/sitemap.ts` (gerados pelo
framework) refletem a mesma regra — `/` e `/newsletter` estão no sitemap;
`/privacidade` é indexável, fora do sitemap. JSON-LD `Organization`+`WebSite` na home (`app/page.tsx`).
`lib/site-url.ts` centraliza a resolução do domínio ativo (Vercel
production URL → Vercel URL → localhost), fonte única para
`metadataBase`, sitemap, robots e JSON-LD.

**Épico 44.** `/newsletter` é a página final do funil: personalizada pelo diagnóstico em
memória ou pela query `?n&d&c`, indexável. Copy em `content/newsletter.ts`, bio em
`content/author.ts`, segmento em `lib/newsletter-perfil.ts`.

**Épico 42.** Eventos do funil: `quiz_start` → `question_answered` (só GA4) → `quiz_complete`
→ `lead_submitted` (`generate_lead`/`Lead`) → `report_viewed` → `next_step_click` (ponte para a
página final) → `cta_offer_click` (clique que sai para o Substack, com `posicao`). O GA4 não
recebe `page_view` manual: a Medição Otimizada do fluxo conta as trocas de rota; o Meta recebe
`PageView` manual a cada troca. A contagem com os IDs reais se verifica com
`e2e/analytics-count.spec.ts` (ver `GOLIVE.md`). O link de inscrição vem de
`lib/substack.ts`, com UTMs. "Preferências de cookies", no rodapé, reabre a escolha.

`scripts/lighthouse-flow-check.mjs` exige SEO ≥ 95 na home, mas não cobra
SEO nas 3 rotas `noindex` — o próprio audit `is-crawlable` do Lighthouse
reprova qualquer página `noindex` por definição, então cobrar SEO ali
contradiria a própria regra de indexação (score continua impresso, só não
é gate). Acessibilidade e boas práticas seguem ≥ 90 em todas as rotas;
Performance ≥ 85 desde o Épico 48 (decisão do founder: o núcleo do antd custa
~100 kB gzip antes do LCP).

## Setup do MailerLite

A captura de lead (rota `/lead`) sincroniza cada submissão com uma conta MailerLite via API. Antes de rodar qualquer teste de integração real (ou de configurar `MAILERLITE_API_KEY` em produção), é preciso preparar a conta no painel:

1. **Gerar a API key**: painel MailerLite → _Integrations_ → _MailerLite API_ → gerar uma chave. Colar em `MAILERLITE_API_KEY` (`.env.local` local, e nas variáveis de ambiente do projeto na Vercel para produção). Essa chave é usada **somente em código server-side** — nunca em componente client, nunca em variável `NEXT_PUBLIC_*`.
2. **Criar (ou reaproveitar) um Grupo** para onde todos os leads do quiz vão — na conta em uso, esse grupo é o `SYNTAXIS_SKILL_APP`. Colar o **ID numérico** do grupo em `MAILERLITE_GROUP_ID` (`.env.local`). O ID aparece na URL do grupo no painel (`.../groups/<ID>`) ou via `GET /api/groups` com a API key.
   - A classificação final (`baixo`/`medio`/`alto`), a senioridade e o score **não** segmentam por grupo — ficam gravados como Campos customizados no próprio subscriber (item 3).
3. **Criar os Campos customizados** (painel → _Subscribers_ → _Custom fields_, ou via `POST /fields`) com exatamente estas chaves (o código em `lib/mailerlite.ts` envia esses nomes):
   - `seniority` (texto) — a senioridade declarada em q00
   - `score_geral` (número) — percentual geral do quiz
   - `classificacao` (texto) — `baixo` / `medio` / `alto`
   - `perfil_tecnico` (texto) — desde o banco v2 (Épico 10) o quiz não tem mais pergunta de autoavaliação, então este campo chega sempre vazio; a segmentação por prioridade de carreira do diagnóstico v2 é redefinida no Épico 13.

Sem o grupo/campos criados, o `POST /subscribers` ainda funciona (grupo/campos ausentes são apenas ignorados pela API), mas o subscriber não fica no lugar certo — **confirme que o grupo e os 4 campos existem antes de considerar a integração validada**.

A chamada à MailerLite é sempre **não-bloqueante**: se falhar (rede, credencial inválida, etc.), o erro é logado no servidor e o resultado do quiz é exibido normalmente ao usuário.

O botão "Receber este relatório por e-mail" do relatório (`/resultado`, Épico 12) chama `POST /api/resend-report`, que apenas **re-sincroniza os campos do subscriber** na MailerLite (idempotente) — o envio do e-mail em si depende de uma automação configurada no painel da MailerLite disparada por essa atualização de campo. Sem uma automação configurada, o botão confirma sucesso mas nenhum e-mail sai.

## Deploy

- Preview: gerado automaticamente pela Vercel a cada Pull Request.
- Produção: https://skill.syntaxis.com.br/ (alias: https://skill-test-mocha.vercel.app/)

Variáveis de ambiente de produção são configuradas em Vercel → Settings →
Environment Variables (nunca via `.env` commitado). Passos completos de
setup local em "Setup local" acima; setup do MailerLite na seção anterior.

## Go-live

Checklist final de QA, acessibilidade, performance (Lighthouse nas 4 rotas
públicas) e critério de go-live: ver [`GOLIVE.md`](./GOLIVE.md).

## Fluxo de contribuição

- Um branch e um Pull Request por épico (ver `/specs/epicos`), nunca commit direto em `main`.
- `main` é protegida: PR obrigatório + CI (lint, format, typecheck, testes, build) verde antes de merge.
- Commits seguem [Conventional Commits](https://www.conventionalcommits.org/).
