'use client';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { SyntaxisThemeProvider } from '@syntaxis/antd-theme';

/**
 * Épico 48: a interface é o design system da marca (`@syntaxis/antd-theme`, vendorizado em
 * vendor/). O registry extrai o CSS-in-JS do antd no servidor (sem flash de estilo); o provider
 * do pacote resolve claro/escuro/sistema e grava a escolha em `syntaxis-color-scheme`.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <SyntaxisThemeProvider>{children}</SyntaxisThemeProvider>
    </AntdRegistry>
  );
}
