'use client';
import { ConfigProvider } from 'antd';
import ptBR from 'antd/locale/pt_BR';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SYNTAXIS_ELEVATION,
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_RADIUS,
  SYNTAXIS_SPACING,
  SYNTAXIS_TYPOGRAPHY,
  type ResolvedThemeMode,
  type SemanticThemeTokens,
  type ThemePreference,
} from '../tokens/tokens';
import { createSyntaxisAntdTheme } from './antdTheme';
import {
  createSyntaxisEChartsTheme,
  type SyntaxisEChartsThemeConfig,
} from './echartsTheme';
import './global.css';

const STORAGE_KEY = 'syntaxis-color-scheme';

export interface SyntaxisCustomTokens {
  syntaxisPalette: typeof SYNTAXIS_PALETTE;
  syntaxisInkScale: typeof SYNTAXIS_INK_SCALE;
  syntaxisSemantic: SemanticThemeTokens;
  syntaxisTypography: typeof SYNTAXIS_TYPOGRAPHY;
  syntaxisRadius: typeof SYNTAXIS_RADIUS;
  syntaxisElevation: typeof SYNTAXIS_ELEVATION;
  syntaxisSpacing: typeof SYNTAXIS_SPACING;
  syntaxisMode: ResolvedThemeMode;
}

export interface SyntaxisThemeContextValue {
  preference: ThemePreference;
  resolvedMode: ResolvedThemeMode;
  systemMode: ResolvedThemeMode;
  echartsTheme: SyntaxisEChartsThemeConfig;
  setPreference: (next: ThemePreference) => void;
  toggleOppositeMode: () => void;
}

const SyntaxisThemeContext = createContext<SyntaxisThemeContextValue | null>(null);

function readInitialPreference(defaultPreference?: ThemePreference): ThemePreference {
  if (defaultPreference) return defaultPreference;
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // ignore blocked storage
  }
  return 'system';
}

function readSystemColorScheme(): ResolvedThemeMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncDocumentColorScheme(preference: ThemePreference, resolved: ResolvedThemeMode) {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.appendChild(meta);
  }
  meta.content = preference === 'system' ? 'light dark' : preference;
  document.documentElement.dataset.theme = resolved;
  delete document.documentElement.dataset.darkVariant;
}

export interface SyntaxisThemeProviderProps {
  children: ReactNode;
  defaultPreference?: ThemePreference;
}

/**
 * Núcleo do tema: preferência claro/escuro, `html[data-theme]`, ConfigProvider do antd e o tema do
 * ECharts. Sem antd-style nem `App` do antd — para apps que medem cada KB de JS (Skill Check).
 * O `SyntaxisThemeProvider` completo (SyntaxisThemeProvider.full.tsx) acrescenta os dois.
 */
export function SyntaxisThemeCoreProvider({
  children,
  defaultPreference,
}: SyntaxisThemeProviderProps) {
  // O primeiro render é igual no servidor e no cliente (preferência padrão, sistema claro): ler
  // localStorage/matchMedia no useState fazia o cliente hidratar em outro tema, e o React não
  // corrige atributos divergentes — botões e cápsulas ficavam com a cor do tema claro no escuro.
  // A escolha salva entra no useLayoutEffect, num novo render síncrono, antes da primeira pintura
  // do React; o CSS já segue html[data-theme], gravado pelo script do <head> de cada app.
  const [preference, setPreferenceState] = useState<ThemePreference>(defaultPreference ?? 'system');
  const [systemMode, setSystemMode] = useState<ResolvedThemeMode>('light');
  const [hydrated, setHydrated] = useState(false);

  useLayoutEffect(() => {
    setPreferenceState(readInitialPreference(defaultPreference));
    setSystemMode(readSystemColorScheme());
    setHydrated(true);
  }, [defaultPreference]);

  const resolvedMode: ResolvedThemeMode = preference === 'system' ? systemMode : preference;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemMode(event.matches ? 'dark' : 'light');
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        if (event.newValue === 'light' || event.newValue === 'dark') {
          setPreferenceState(event.newValue);
        } else {
          setPreferenceState('system');
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    // Antes de ler a escolha salva, não sobrescreve o data-theme que o <head> já gravou.
    if (hydrated) syncDocumentColorScheme(preference, resolvedMode);
  }, [hydrated, preference, resolvedMode]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    if (typeof window !== 'undefined') {
      try {
        if (next === 'system') {
          window.localStorage.removeItem(STORAGE_KEY);
        } else {
          window.localStorage.setItem(STORAGE_KEY, next);
        }
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const toggleOppositeMode = useCallback(() => {
    const target: ResolvedThemeMode = resolvedMode === 'dark' ? 'light' : 'dark';
    if (target === systemMode) {
      setPreference('system');
    } else {
      setPreference(target);
    }
  }, [resolvedMode, systemMode, setPreference]);

  const antdThemeConfig = useMemo(
    () => createSyntaxisAntdTheme(resolvedMode),
    [resolvedMode],
  );

  const echartsTheme = useMemo(
    () => createSyntaxisEChartsTheme(resolvedMode),
    [resolvedMode],
  );

  const contextValue = useMemo<SyntaxisThemeContextValue>(
    () => ({
      preference,
      resolvedMode,
      systemMode,
      echartsTheme,
      setPreference,
      toggleOppositeMode,
    }),
    [preference, resolvedMode, systemMode, echartsTheme, setPreference, toggleOppositeMode],
  );

  return (
    <SyntaxisThemeContext.Provider value={contextValue}>
      <ConfigProvider locale={ptBR} theme={antdThemeConfig}>
        {children}
      </ConfigProvider>
    </SyntaxisThemeContext.Provider>
  );
}

export function useSyntaxisTheme(): SyntaxisThemeContextValue {
  const ctx = useContext(SyntaxisThemeContext);
  if (!ctx) {
    throw new Error('useSyntaxisTheme must be used inside <SyntaxisThemeProvider> (ou SyntaxisThemeCoreProvider)');
  }
  return ctx;
}
