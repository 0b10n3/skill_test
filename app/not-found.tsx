import type { Metadata } from 'next';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { LinkButton } from '@/components/brand/LinkButton';
import { ThemedPattern } from '@/components/brand/ThemedPattern';

// Épico 45 (F9): 404 da marca. #03 Eco do S, a assinatura, como único pattern.
export const metadata: Metadata = {
  title: 'Página não encontrada — Syntaxis Skill Check',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: '1rem',
        minBlockSize: '100dvh',
        inlineSize: '100%',
        maxInlineSize: '32rem',
        marginInline: 'auto',
        padding: '3.5rem 1.5rem 0',
      }}
    >
      <ThemedPattern kind="eco" mode="showcase" heightPx={160} />
      <Eyebrow>Erro 404</Eyebrow>
      <h1
        style={{
          fontSize: '1.875rem',
          fontWeight: 700,
          color: 'var(--stx-fg)',
          textWrap: 'balance',
        }}
      >
        Esta página não existe.
      </h1>
      <LinkButton href="/" variant="forest" size="lg" directional="right">
        Ir para o Skill Check
      </LinkButton>
    </main>
  );
}
