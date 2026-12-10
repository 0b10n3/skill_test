'use client';

import { useRouter } from 'next/navigation';
import { SyntaxisButton, type SyntaxisButtonProps } from '@syntaxis/antd-theme';

/**
 * Botão do sistema que navega no cliente (next/navigation). O `href` fica no <a> para
 * abrir em nova aba e para leitores de tela; o clique normal vira `router.push`, que
 * preserva o estado do quiz (QuizAnswersProvider) entre as rotas do funil.
 */
export function LinkButton({ href, onClick, ...props }: SyntaxisButtonProps & { href: string }) {
  const router = useRouter();
  return (
    <SyntaxisButton
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        router.push(href);
      }}
    />
  );
}
