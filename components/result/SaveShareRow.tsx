'use client';

import { useState } from 'react';
import { SyntaxisButton } from '@syntaxis/antd-theme';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { ShareRadarButton } from '@/components/result/ShareRadarButton';
import type { Diagnostico } from '@/lib/diagnostico';
import type { SeniorityLevel } from '@/lib/types';
import css from './result.module.css';

interface SaveShareRowProps {
  diagnostico: Diagnostico;
  seniority: SeniorityLevel;
  participantName: string;
  leadEmail: string | null;
}

type ResendStatus = 'idle' | 'enviando' | 'enviado' | 'erro';

/**
 * Guardar e compartilhar (Épico 43): reenvio por e-mail (mesma chamada e
 * payload de antes — MailerLite fora de escopo), card do radar e impressão.
 */
export function SaveShareRow({
  diagnostico,
  seniority,
  participantName,
  leadEmail,
}: SaveShareRowProps) {
  const [resendStatus, setResendStatus] = useState<ResendStatus>('idle');

  async function handleResend() {
    if (!leadEmail) return;
    setResendStatus('enviando');
    try {
      const response = await fetch('/api/resend-report', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: participantName,
          email: leadEmail,
          seniority,
          scoreGeral: diagnostico.scoreGlobal * 100,
          classification: diagnostico.classificacao,
        }),
      });
      setResendStatus(response.ok ? 'enviado' : 'erro');
    } catch {
      setResendStatus('erro');
    }
  }

  return (
    <section aria-labelledby="save-share-heading" className={`${css.block} no-print`}>
      <h2 id="save-share-heading" className="visually-hidden">
        Guardar e compartilhar
      </h2>
      <Eyebrow>Guardar e compartilhar</Eyebrow>
      <div className={css.actions}>
        <SyntaxisButton
          variant="outline"
          onClick={handleResend}
          disabled={!leadEmail || resendStatus === 'enviando'}
        >
          {resendStatus === 'enviado'
            ? 'Enviado!'
            : resendStatus === 'enviando'
              ? 'Enviando…'
              : 'Receber por e-mail'}
        </SyntaxisButton>
        <ShareRadarButton
          dimensoes={diagnostico.dimensoes}
          classificacao={diagnostico.classificacao}
        />
        <SyntaxisButton variant="outline" onClick={() => window.print()}>
          Salvar em PDF
        </SyntaxisButton>
      </div>
      {resendStatus === 'erro' && (
        <p role="alert" className={css.error}>
          Não foi possível reenviar agora. Tente novamente em instantes.
        </p>
      )}
    </section>
  );
}
