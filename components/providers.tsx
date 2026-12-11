'use client';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { SyntaxisThemeCoreProvider } from '@syntaxis/antd-theme';

/**
 * Épico 48: a interface é o design system da marca (`@syntaxis/antd-theme`, vendorizado em
 * vendor/). O registry extrai o CSS-in-JS do antd no servidor (sem flash de estilo); o provider
 * do pacote resolve claro/escuro/sistema e grava a escolha em `syntaxis-color-scheme`. Usa o núcleo
 * (sem antd-style nem `App` do antd, que o app não usa): o Lighthouse da landing mede cada KB.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <SyntaxisThemeCoreProvider>{children}</SyntaxisThemeCoreProvider>
    </AntdRegistry>
  );
}
