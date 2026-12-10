'use client';

import {
  SyntaxisPatternConstellation,
  SyntaxisPatternFrontier,
  SyntaxisPatternSymbolEcho,
  useSyntaxisTheme,
  type SyntaxisPatternProps,
} from '@syntaxis/antd-theme';

const PATTERNS = {
  fronteira: SyntaxisPatternFrontier,
  constelacao: SyntaxisPatternConstellation,
  eco: SyntaxisPatternSymbolEcho,
} as const;

/**
 * Pattern do sistema (DESIGN.md v5.0 §6) cuja superfície segue o tema da página: chalk no claro,
 * Ink no escuro. Numa banda de cor fixa, passe `surfaceTone` explícito. Um pattern por tela.
 */
export function ThemedPattern({
  kind,
  surfaceTone,
  ...props
}: SyntaxisPatternProps & { kind: keyof typeof PATTERNS }) {
  const { resolvedMode } = useSyntaxisTheme();
  const Pattern = PATTERNS[kind];
  return (
    <Pattern surfaceTone={surfaceTone ?? (resolvedMode === 'dark' ? 'ink' : 'chalk')} {...props} />
  );
}
