'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { SyntaxisButton, useSyntaxisTheme } from '@syntaxis/antd-theme';

/** Alterna claro/escuro e persiste (Épico 14); a preferência vive no SyntaxisThemeProvider. */
export function ThemeToggle() {
  const { resolvedMode, toggleOppositeMode } = useSyntaxisTheme();
  // A preferência só é conhecida no client (localStorage/matchMedia): placeholder até montar.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted)
    return <span aria-hidden style={{ display: 'inline-block', width: 36, height: 36 }} />;

  const isDark = resolvedMode === 'dark';
  return (
    <SyntaxisButton
      variant="icon-only"
      size="sm"
      ariaLabel={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
      leadingIcon={isDark ? <Sun size={16} /> : <Moon size={16} />}
      onClick={toggleOppositeMode}
    />
  );
}
