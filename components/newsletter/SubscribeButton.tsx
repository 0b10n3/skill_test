'use client';

import { SyntaxisButton, type SyntaxisButtonProps } from '@syntaxis/antd-theme';
import { CTA_INSCRICAO } from '@/content/newsletter';
import { track, type TrackParams } from '@/lib/analytics/track';
import { substackSubscribeUrl } from '@/lib/substack';

interface SubscribeButtonProps {
  posicao: string;
  params?: TrackParams;
  variant?: SyntaxisButtonProps['variant'];
  size?: SyntaxisButtonProps['size'];
  fullWidth?: boolean;
  onDarkSurface?: boolean;
  children?: React.ReactNode;
}

/**
 * Botão de inscrição (Épico 44): link para /subscribe com UTMs, em nova aba
 * (o diagnóstico continua aberto na aba original), e `cta_offer_click`.
 */
export function SubscribeButton({
  posicao,
  params,
  variant = 'cta-lime',
  size = 'lg',
  fullWidth,
  onDarkSurface,
  children = CTA_INSCRICAO,
}: SubscribeButtonProps) {
  return (
    <SyntaxisButton
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      onDarkSurface={onDarkSurface}
      href={substackSubscribeUrl(posicao)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('cta_offer_click', { ...params, posicao })}
    >
      {children}
      <span className="visually-hidden"> (abre em nova aba)</span>
    </SyntaxisButton>
  );
}
