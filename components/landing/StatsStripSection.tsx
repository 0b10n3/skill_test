import { Eyebrow } from '@/components/brand/Eyebrow';
import { METODO_STATS_ITEMS } from '@/content/landing';
import css from './landing.module.css';

/**
 * Faixa de números (DESIGN.md §4.4.5): 2-4 métricas grandes em IBM Plex Mono sobre Mint — os
 * números são o argumento da Syntaxis, exibidos como protagonistas, não como legenda.
 */
export function StatsStripSection() {
  return (
    <section className={`${css.section} ${css.stats}`}>
      <div className={css.inner} style={{ alignItems: 'center' }}>
        <Eyebrow>O diagnóstico em números</Eyebrow>
        <dl className={css.statsList}>
          {METODO_STATS_ITEMS.map((item) => (
            <div key={item.label} className={css.stat}>
              <dt className={css.statLabel}>{item.label}</dt>
              <dd className={css.statValue}>{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
