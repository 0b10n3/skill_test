import { LinkButton } from '@/components/brand/LinkButton';
import css from './landing.module.css';

/**
 * CTA final da landing (C14, `brand/APLICACAO.md` §1.2 — Épico 38): quem rolou até o fim não
 * precisa voltar ao hero. Banda Ink logo depois da banda Deep Forest da metodologia (degrau de
 * luminância); o Lime só no botão. Sem pattern nesta versão (pedido do founder, 10/12/2026).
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
    </section>
  );
}
