'use client';

import { useState } from 'react';
import { SyntaxisModalDialog } from '@syntaxis/antd-theme';
import { METODOLOGIA_LIMITACOES, METODOLOGIA_RESUMO } from '@/content/relatorio';
import css from './MethodFooter.module.css';

interface MethodFooterProps {
  /** Sobre banda Deep Forest — cores fixas (Chalk), independentes do tema ativo. */
  onDark?: boolean;
}

export function MethodFooter({ onDark }: MethodFooterProps) {
  const [aberto, setAberto] = useState(false);
  return (
    <footer className={`${css.footer} ${onDark ? css.onDark : ''}`}>
      <p>{METODOLOGIA_LIMITACOES}</p>
      <button type="button" className={css.trigger} onClick={() => setAberto(true)}>
        Como funciona a metodologia
      </button>
      <SyntaxisModalDialog
        open={aberto}
        onClose={() => setAberto(false)}
        title="Como funciona o Syntaxis Skill Check"
        cancelLabel="Fechar"
      >
        <div className={css.body}>
          {METODOLOGIA_RESUMO.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </SyntaxisModalDialog>
    </footer>
  );
}
