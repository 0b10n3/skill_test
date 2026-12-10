import { LinkButton } from '@/components/brand/LinkButton';
import { ThemedPattern } from '@/components/brand/ThemedPattern';
import css from './landing.module.css';

/**
 * CTA final da landing (C14, `brand/APLICACAO.md` §1.2 — Épico 38): quem rolou até o fim não
 * precisa voltar ao hero. Banda Ink logo depois da banda Deep Forest da metodologia (degrau de
 * luminância), com o #01 Fronteira como bloco próprio ao lado do texto; o Lime só no botão.
 */
export function FinalCtaSection() {
  return (
    <section className={`${css.final} stx-surface-dark`}>
      <div className={css.finalText}>
        <h2 className={css.finalTitle}>Descubra onde você está — e o próximo passo.</h2>
        <div className={css.ctaRow}>
          <LinkButton href="/quiz" variant="cta-lime" size="lg" directional="right" onDarkSurface>
            Iniciar avaliação
          </LinkButton>
          <p className={css.finalMicro}>10–15 min · 15 perguntas · múltipla escolha</p>
        </div>
      </div>
      <div className={css.finalPattern}>
        <ThemedPattern kind="fronteira" mode="showcase" surfaceTone="ink" heightPx={280} />
      </div>
    </section>
  );
}
