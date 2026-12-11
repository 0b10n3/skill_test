'use client';

import Link from 'next/link';
import { SyntaxisLogo } from '@syntaxis/antd-theme';
import { CookiePreferencesButton } from '@/components/analytics/CookiePreferencesButton';
import css from './site-chrome.module.css';

/**
 * Rodapé (C15, `brand/APLICACAO.md` §1.2 — Épico 38): marca, essência
 * (DESIGN.md §1.1) e só os links que existem no app. Fica nas páginas de
 * conteúdo (landing, privacidade), não no funil — quiz, lead e resultado
 * cabem numa tela.
 */
export function SiteFooter() {
  return (
    <footer className={css.footer}>
      <div className={css.footerInner}>
        <div>
          <SyntaxisLogo size="sm" />
          <p className={css.tagline}>Estrutura que vira competência.</p>
        </div>
        <nav aria-label="Rodapé" className={css.footerNav}>
          <Link href="/" className={css.link}>
            Skill Check
          </Link>
          <Link href="/newsletter" className={css.link}>
            Newsletter
          </Link>
          <Link href="/privacidade" className={css.link}>
            Privacidade
          </Link>
          <CookiePreferencesButton className={css.linkButton} />
        </nav>
      </div>
      <p className={css.copyright}>© {new Date().getFullYear()} Syntaxis</p>
    </footer>
  );
}
