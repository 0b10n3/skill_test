'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SyntaxisLogo } from '@syntaxis/antd-theme';
import { LinkButton } from '@/components/brand/LinkButton';
import { SubscribeButton } from '@/components/newsletter/SubscribeButton';
import { ThemeToggle } from '@/components/theme-toggle';
import css from './site-chrome.module.css';

/**
 * Identidade fixa no topo, em toda tela do funil (Épico 29) — antes só
 * existia dentro do card de `/resultado` (`ReportHeader.tsx`, que
 * continua como está: é conteúdo do relatório em si, relevante também
 * quando impresso/compartilhado, não navegação). `no-print`: é chrome
 * de navegação, nunca deveria aparecer numa impressão do relatório.
 *
 * Épico 30: barra de ponta a ponta (`inset-x-0`), não mais uma caixa só
 * em torno do logo — o founder viu a caixa isolada e pediu aspecto de
 * menu bar. Superfície sólida (card + hairline inferior, nunca sombra) em vez de
 * transparente, senão o texto da página por trás fica visível ao rolar.
 * `ThemeToggle` migrou para dentro da barra (antes um `fixed` separado em
 * `app/layout.tsx`) — um elemento de chrome só, não dois flutuando em
 * cantos diferentes. Continua `fixed` (não `sticky`/em fluxo): a regra de
 * single-viewport do `/quiz` (Épico 4) depende de `h-dvh` não ganhar
 * altura extra por causa do header — um elemento fora do fluxo do
 * documento não conta pra `scrollHeight`.
 *
 * Épico 40: menu C1 (`brand/APLICACAO.md` §1.2) — marca, links e um CTA, borda
 * inferior como hairline, sem sombra. Só links que existem (âncoras da landing).
 * No funil (quiz, lead, resultado) o menu some: lá o CTA levaria a recomeçar.
 */
const FUNIL = ['/quiz', '/lead', '/resultado'];
const LINKS = [
  { href: '/#como-funciona', rotulo: 'Como funciona' },
  { href: '/#o-que-avaliamos', rotulo: 'O que avaliamos' },
  { href: '/#metodologia', rotulo: 'Metodologia' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const noFunil = FUNIL.some((rota) => pathname.startsWith(rota));
  return (
    <header className={`${css.header} no-print`}>
      {noFunil ? (
        // Épico 45 (F4): no funil o logo não é link — um toque errado apagaria as respostas.
        <span className={css.brand}>
          <SyntaxisLogo size="sm" />
        </span>
      ) : (
        <Link href="/" aria-label="Syntaxis — página inicial" className={css.brand}>
          <SyntaxisLogo size="sm" />
        </Link>
      )}
      <div className={css.actions}>
        {pathname === '/newsletter' && (
          // Épico 44: na página final o CTA do cabeçalho é a inscrição, não recomeçar o quiz.
          <SubscribeButton posicao="newsletter-header" size="sm" fullWidth={false}>
            <span className={css.short}>Assinar</span>
            <span className={css.long}>Assinar a newsletter</span>
          </SubscribeButton>
        )}
        {!noFunil && pathname !== '/newsletter' && (
          <>
            <nav aria-label="Principal" className={css.nav}>
              {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={css.link}>
                  {link.rotulo}
                </Link>
              ))}
            </nav>
            {/* O Lime do cabeçalho é o do CTA da página (um por bloco): aqui, Forest. */}
            <LinkButton href="/quiz" variant="forest" size="sm">
              Iniciar avaliação
            </LinkButton>
          </>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
