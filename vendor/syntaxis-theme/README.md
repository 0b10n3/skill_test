# `@syntaxis/antd-theme` (v4.0.0)

Pacote exportável do **Syntaxis Design System v4.0** sobre **Ant Design v6 (`antd@^6.7`)**, com suporte nativo a **React 19**, variáveis CSS (`light-dark()`), **Dark Mode oficial `Ink #141414`**, controles financeiros brasileiros (**ANBIMA `DU 252`**) e padrões geométricos minimalistas (**Isolinhas Topográficas `#01`**).

## Invariantes Garantidos
1. **Tokens da marca**: lê `brand/tokens/syntaxis.tokens.json` v4.0.0; o `pack:theme` copia o arquivo para dentro do pacote.
2. **Símbolo Oficial `3M × 3M` 100% Intacto** (`symbol-master.svg` via `<SyntaxisSymbol />` e `<SyntaxisLogo />`).
3. **Zero Cores Hex Hardcoded** nos componentes — todos os pares auditados para **WCAG 2.2 AA+** (`>= 4.5:1` texto, `>= 3.0:1` bordas de controle/foco, `13,4:1 AAA` em `Ink` sobre `Lime-500`).

## Integração Rápida (Vite / Next.js App Router)

```tsx
import '@syntaxis/antd-theme/fonts.css'; // fora do Next.js; no Next, fontes via next/font
import '@syntaxis/antd-theme/styles.css';
import {
  SyntaxisThemeProvider,
  BentoCard,
  SyntaxisButton,
  SyntaxisPatternFrontier,
} from '@syntaxis/antd-theme';

export function RootApp() {
  return (
    <SyntaxisThemeProvider defaultPreference="system">
      <BentoCard surface="ink" radius="2xl" padding="lg" style={{ position: 'relative', overflow: 'clip' }}>
        <SyntaxisPatternFrontier mode="overlay" surfaceTone="ink" />
        <SyntaxisButton variant="cta-lime" directional="right">
          Começar Diagnóstico Skill Check
        </SyntaxisButton>
      </BentoCard>
    </SyntaxisThemeProvider>
  );
}
```

## Consumo fora de `brand/`

`npm run pack:theme` monta o pacote autocontido em `packages/syntaxis-theme/dist/`: a fonte TypeScript, sem build JS, com typecheck isolado. Um app externo copia essa pasta para `vendor/syntaxis-theme/` e a declara como `"@syntaxis/antd-theme": "file:vendor/syntaxis-theme"`. No Next.js, adicione `transpilePackages: ['@syntaxis/antd-theme']`.
