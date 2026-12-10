import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom não implementa matchMedia — vários componentes checam
// prefers-reduced-motion via JS (não só CSS). Mock padrão: "não reduzido".
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// Épico 48: componentes do DS leem o tema do SyntaxisThemeProvider — todo render de teste
// acontece dentro do núcleo, como no app (components/providers.tsx).
vi.mock('@testing-library/react', async (importOriginal) => {
  const rtl = await importOriginal<typeof import('@testing-library/react')>();
  const { SyntaxisThemeCoreProvider } = await import('@syntaxis/antd-theme');
  return {
    ...rtl,
    render: ((ui: React.ReactNode, options?: Parameters<typeof rtl.render>[1]) =>
      rtl.render(ui, { wrapper: SyntaxisThemeCoreProvider, ...options })) as typeof rtl.render,
  };
});

// Fora do App Router não há router montado: LinkButton e os redirecionamentos usam este stub.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
