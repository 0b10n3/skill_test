'use client';

import { CapsuleHighlight } from '@syntaxis/antd-theme';
import { BrandPattern } from '@/components/brand/BrandPattern';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { LinkButton } from '@/components/brand/LinkButton';
import { HERO_APOIO, HERO_MICROCOPY, HERO_PROMISE } from '@/content/landing';
import css from './landing.module.css';

/**
 * Hero da landing (Épico 17, redesign Épico 20, tipografia/cor Épico 22 —
 * DESIGN.md v2.0 §4.3/§4.4): asset gerado (variante por tema) como
 * elemento de evidência ao lado do headline — nunca o layout "centrado +
 * dois botões" proibido pelo §4.5. Eyebrow (assinatura 1), palavra-destaque
 * lime sob "nível" (assinatura 2), hairline estrutural entre as colunas
 * (assinatura 3) — as três obrigatórias no hero.
 *
 * Épico 29: o `<PatternNodeBranch/>` decorativo de canto saiu — substituído
 * por `<GradientAmbient/>` (DESIGN.md §4.5, exceção nomeada de gradiente de
 * ambiente). Fica no canto oposto ao asset, na camada mais baixa (-z-10);
 * nenhum texto se apoia diretamente nele — a coluna de texto tem o fundo
 * sólido da página por baixo, não o gradiente. O asset também trocou:
 * `hero-landing-pessoas` (fotografia real de pessoa estudando, duotone)
 * substitui `hero-landing` (composição abstrata de nó-e-galho) — pedido
 * direto do founder, `assets/prompts/hero-landing-pessoas.md`.
 *
 * Épico 30: `aspect-video` (16:9) trocado por `aspect-[4/5]` — a caixa
 * lateral estava baixa e larga ao lado de uma coluna de texto bem mais
 * alta; a foto (v3, ver histórico do prompt) já foi enquadrada em vertical
 * para essa proporção. Duotone escuro corrigido também aqui (achado real:
 * o par publicado no Épico 29 estava invertido — sombra virava um tom mais
 * claro que o fundo da página, luz virava mais escura que o fundo — ver
 * `assets/prompts/hero-landing-pessoas.md` e o par correto de
 * `hero-landing` dark, reaproveitado).
 *
 * Épico 37 (DESIGN.md v4.1 §5.1 regra 4): fotografia em cor natural, nunca
 * duotone — um arquivo só para os dois temas, sem variante light/dark.
 *
 * Épico 40: pedido do founder — o hero passa ao formato do CTA final (H11/C14,
 * `brand/APLICACAO.md` §1.1–1.2): texto à esquerda e o mosaico Truchet como bloco
 * próprio à direita, seguindo o tema; a foto e o gradiente de ambiente saíram
 * (o Truchet nunca divide o bloco com outro padrão). Abaixo de `sm` o mosaico some,
 * como a foto sumia: o hero precisa caber em 375×667 sem rolagem.
 *
 * Épico 46: botão antes do parágrafo de apoio; microcopy com o custo ("Gratuito").
 *
 * Épico 48 (v5.0): o Truchet saiu (revogado, P-TRUCHET). Pedido do founder (10/12/2026): nenhum
 * pattern nesta versão por enquanto — o hero é só texto, em coluna única. A palavra-destaque
 * virou a cápsula Lime do sistema (uma por bloco, com o CTA).
 *
 * Patterns v2 (11/12/2026): o #02 Sinal volta ao hero, como faixa na borda direita (modo `edge`,
 * `stx-pattern-host`): o texto fica nos 58% da esquerda e a faixa some abaixo de 560 px.
 */
export function HeroSection() {
  // Épico 46 (L1): no celular a seção tem altura natural e o texto começa no topo — h1, promessa
  // e botão cabem em 375×667 acima do banner de cookies aberto.
  return (
    <section className={`${css.hero} stx-pattern-host`}>
      <div className={css.heroText}>
        <Eyebrow>Syntaxis Skill Check</Eyebrow>
        <h1 className={css.h1}>
          Descubra seu <CapsuleHighlight>nível</CapsuleHighlight> técnico em finanças em alguns
          minutos
        </h1>
        <p className={css.promise}>{HERO_PROMISE}</p>
        <div className={css.ctaRow}>
          <LinkButton href="/quiz" variant="cta-lime" size="lg" directional="right">
            Iniciar avaliação
          </LinkButton>
          <p className={`${css.mono} ${css.muted}`}>{HERO_MICROCOPY}</p>
        </div>
        <p className={css.support}>{HERO_APOIO}</p>
      </div>
      <BrandPattern kind="sinal" mode="edge" seed={7} />
    </section>
  );
}
