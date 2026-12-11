'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SyntaxisButton } from '@syntaxis/antd-theme';
import { getConsent, setConsent } from '@/lib/analytics/consent';
import css from './ConsentBanner.module.css';

// /quiz e /lead são telas de tarefa única em viewport fixo (h-dvh, sem
// scroll — regra do app desde o Épico 4/5), com o CTA principal
// frequentemente perto do rodapé. Um banner fixo no rodapé colidiria
// visualmente com esse botão (achado real: "Próxima" ficava inacessível
// em 375px) — "foco absoluto na tarefa" (epico-20) também vale para
// consentimento. O consentimento é resolvido na landing (`/`) antes do
// visitante entrar no quiz, na esmagadora maioria dos casos; se ele pular
// direto para o quiz, o banner volta a aparecer em `/resultado`.
const ROUTES_WITHOUT_BANNER = ['/quiz', '/lead'];

/**
 * Banner de consentimento LGPD (Épico 21): aparece só enquanto o
 * consentimento está "unset" — recusar não é um estado transitório, é uma
 * escolha persistida (`setConsent('denied')`), tão definitiva quanto
 * aceitar, até o usuário revisitar a preferência (ver Rodapé — link "gerir
 * preferências" ainda não tem uma página própria, ver GOLIVE.md).
 */
export function ConsentBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  const aberto = visible && !ROUTES_WITHOUT_BANNER.includes(pathname);

  useEffect(() => {
    setVisible(getConsent() === 'unset');
  }, []);

  // Épico 47 (SC 2.4.11): com o banner aberto, o foco que rola a página para abaixo dele.
  // ponytail: altura medida uma vez; se o banner mudar de altura sem fechar, o recuo fica antigo.
  useEffect(() => {
    if (!aberto || !ref.current) return;
    const raiz = document.documentElement;
    const altura = `${ref.current.offsetHeight}px`;
    raiz.style.scrollPaddingBottom = altura;
    // O fim da página (rodapé) também precisa poder subir acima do banner.
    document.body.style.paddingBottom = altura;
    return () => {
      raiz.style.scrollPaddingBottom = '';
      document.body.style.paddingBottom = '';
    };
  }, [aberto]);

  if (!aberto) return null;

  function handleChoice(value: 'granted' | 'denied') {
    setConsent(value);
    setVisible(false);
  }

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Consentimento de cookies e analytics"
      className={`${css.host} no-print`}
    >
      {/* Épico 45 (F1/F7): sem Lime (o Lime é do CTA do produto), botões de mesmo tamanho e
          texto curto no celular — até 132px de altura em 375px. */}
      <div className={css.card}>
        <p className={css.text}>
          <span className={css.short}>
            Usamos analytics para entender o uso do diagnóstico. Veja a{' '}
          </span>
          <span className={css.long}>
            Usamos analytics para entender como o diagnóstico é usado. Nenhum dado pessoal é
            compartilhado antes do seu aceite — veja nossa{' '}
          </span>
          <Link href="/privacidade" className={css.link}>
            política de privacidade
          </Link>
          .
        </p>
        <div className={css.buttons}>
          <SyntaxisButton
            variant="outline"
            size="lg"
            fullWidth
            onClick={() => handleChoice('denied')}
          >
            Recusar
          </SyntaxisButton>
          <SyntaxisButton
            variant="forest"
            size="lg"
            fullWidth
            onClick={() => handleChoice('granted')}
          >
            Aceitar
          </SyntaxisButton>
        </div>
      </div>
    </div>
  );
}
