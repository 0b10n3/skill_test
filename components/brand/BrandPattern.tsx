'use client';

import { useEffect, useState, type ComponentProps } from 'react';
import {
  SyntaxisPatternArranjo,
  SyntaxisPatternSinal,
  useSyntaxisTheme,
  type SyntaxisPatternSurfaceTone,
} from '@syntaxis/antd-theme';

type SinalProps = ComponentProps<typeof SyntaxisPatternSinal>;

/**
 * Patterns v2 (DESIGN.md v5.0 §6, 11/12/2026): #02 Sinal lidera o Skill Check, #04 Arranjo apoia
 * uma vez, no fechamento. Desenha só depois da hidratação: o tom segue o tema resolvido no
 * cliente (sem divergência com o HTML do servidor) e as centenas de pontos ficam fora do HTML
 * inicial e do caminho do LCP. `surfaceTone` fixo para bandas que não seguem o tema.
 */
export function BrandPattern({
  kind,
  surfaceTone,
  bands,
  series,
  cell,
  ...props
}: Omit<SinalProps, 'surfaceTone'> & {
  kind: 'sinal' | 'arranjo';
  surfaceTone?: SyntaxisPatternSurfaceTone;
}) {
  const { resolvedMode } = useSyntaxisTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const tone = surfaceTone ?? (resolvedMode === 'dark' ? 'ink' : 'chalk');
  return kind === 'sinal' ? (
    <SyntaxisPatternSinal surfaceTone={tone} bands={bands} series={series} cell={cell} {...props} />
  ) : (
    <SyntaxisPatternArranjo surfaceTone={tone} {...props} />
  );
}
