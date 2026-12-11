'use client';
import { App as AntdApp } from 'antd';
import { ThemeProvider as AntdStyleThemeProvider } from 'antd-style';
import { useMemo, type ReactNode } from 'react';
import {
  resolveSemanticTokens,
  SYNTAXIS_ELEVATION,
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_RADIUS,
  SYNTAXIS_SPACING,
  SYNTAXIS_TYPOGRAPHY,
} from '../tokens/tokens';
import {
  SyntaxisThemeCoreProvider,
  useSyntaxisTheme,
  type SyntaxisCustomTokens,
  type SyntaxisThemeProviderProps,
} from './SyntaxisThemeProvider';

declare module 'antd-style' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface CustomToken extends SyntaxisCustomTokens {}
}

function AntdStyleBridge({ children }: { children: ReactNode }) {
  const { resolvedMode } = useSyntaxisTheme();
  const customToken = useMemo<SyntaxisCustomTokens>(
    () => ({
      syntaxisPalette: SYNTAXIS_PALETTE,
      syntaxisInkScale: SYNTAXIS_INK_SCALE,
      syntaxisSemantic: resolveSemanticTokens(resolvedMode),
      syntaxisTypography: SYNTAXIS_TYPOGRAPHY,
      syntaxisRadius: SYNTAXIS_RADIUS,
      syntaxisElevation: SYNTAXIS_ELEVATION,
      syntaxisSpacing: SYNTAXIS_SPACING,
      syntaxisMode: resolvedMode,
    }),
    [resolvedMode],
  );
  return (
    <AntdStyleThemeProvider appearance={resolvedMode} customToken={customToken}>
      <AntdApp>{children}</AntdApp>
    </AntdStyleThemeProvider>
  );
}

/** Provider completo: núcleo + antd-style (createStyles com os tokens Syntaxis) + `App` do antd (message/modal/notification). */
export function SyntaxisThemeProvider({ children, defaultPreference }: SyntaxisThemeProviderProps) {
  return (
    <SyntaxisThemeCoreProvider defaultPreference={defaultPreference}>
      <AntdStyleBridge>{children}</AntdStyleBridge>
    </SyntaxisThemeCoreProvider>
  );
}
