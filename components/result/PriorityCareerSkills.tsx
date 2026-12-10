'use client';

import { useMemo } from 'react';
import {
  BentoCard,
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_TYPOGRAPHY,
  SyntaxisEChart,
  useSyntaxisTheme,
} from '@syntaxis/antd-theme';
import { Eyebrow } from '@/components/brand/Eyebrow';
import {
  CATEGORY_LABEL,
  CATEGORY_LABEL_SHORT,
  NEXT_LEVEL_LABEL,
  POR_QUE_IMPORTA,
  PRIMEIRO_PASSO,
  PRIORIDADE_LEGENDA,
} from '@/content/relatorio';
import type { PrioridadeDimensao } from '@/lib/diagnostico';
import type { SeniorityLevel } from '@/lib/types';
import css from './result.module.css';

const TOP_PRIORITY_COUNT = 2;

interface PriorityCareerSkillsProps {
  prioridades: PrioridadeDimensao[];
  seniority: SeniorityLevel;
}

/**
 * Banda Deep Forest (S5): a seção mais "conquista" do relatório. Cores da banda fixas; os cards
 * aninhados seguem o tema. Na impressão a banda é neutralizada (sempre fundo claro).
 */
export function PriorityCareerSkills({ prioridades, seniority }: PriorityCareerSkillsProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const topPriorities = prioridades.slice(0, TOP_PRIORITY_COUNT);
  const isDark = resolvedMode === 'dark';

  const option = useMemo(() => {
    // Barras de baixo para cima no eixo de categoria: inverte para a 1ª prioridade ficar no topo.
    const ordem = [...prioridades].reverse();
    const destaque = isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.grove[500];
    const resto = isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist;
    return {
      grid: { left: 8, right: 24, top: 4, bottom: 4, containLabel: true },
      xAxis: { type: 'value', show: false },
      yAxis: {
        type: 'category',
        data: ordem.map((p) => CATEGORY_LABEL_SHORT[p.category]),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
          fontSize: 12,
          color: isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate,
        },
      },
      series: [
        {
          type: 'bar',
          barWidth: 14,
          data: ordem.map((p) => ({
            value: p.prioridade,
            itemStyle: {
              color: topPriorities.some((t) => t.category === p.category) ? destaque : resto,
              borderRadius: [0, 4, 4, 0],
            },
          })),
        },
      ],
    };
  }, [prioridades, topPriorities, isDark]);

  return (
    <section aria-labelledby="priority-skills-heading" className={css.band}>
      <div>
        <Eyebrow onDark className={css.printInk}>
          Prioridades
        </Eyebrow>
        <h2 id="priority-skills-heading" className={css.h2}>
          Onde investir primeiro para chegar a {NEXT_LEVEL_LABEL[seniority]}
        </h2>
      </div>

      <div className={css.grid2}>
        {topPriorities.map((priority, index) => (
          <BentoCard key={priority.category} elevation="none">
            <h3 className={css.cardTitle}>
              <span aria-hidden className={css.rank}>
                {index + 1}
              </span>
              {CATEGORY_LABEL[priority.category]}
            </h3>
            <div>
              <p className={css.label}>Por que agora</p>
              <p className={css.text}>{POR_QUE_IMPORTA[priority.category][seniority]}</p>
            </div>
            <div>
              <p className={css.label}>Primeiro passo</p>
              <p className={css.text}>{PRIMEIRO_PASSO[priority.category][seniority]}</p>
            </div>
          </BentoCard>
        ))}
      </div>

      {/* Abaixo de md o gráfico sai (Épico 43): repete a ordem das duas prioridades numeradas. */}
      <BentoCard elevation="none" className={css.impact}>
        <h3 className={css.cardTitle}>Impacto no próximo degrau, por dimensão</h3>
        <SyntaxisEChart option={option} decorative ariaLabel="" heightPx={160} />
        <p className={css.muted}>{PRIORIDADE_LEGENDA}</p>
      </BentoCard>

      {/* Sem rótulo numérico (Épico 43): ordem e destaque ficam na tabela para leitor de tela. */}
      <div className="visually-hidden">
        <table>
          <caption>Dimensões em ordem de impacto no próximo degrau</caption>
          <thead>
            <tr>
              <th scope="col">Dimensão</th>
              <th scope="col">Entre as duas prioridades</th>
            </tr>
          </thead>
          <tbody>
            {prioridades.map((p, index) => (
              <tr key={p.category}>
                <th scope="row">{CATEGORY_LABEL[p.category]}</th>
                <td>{index < TOP_PRIORITY_COUNT ? 'Sim' : 'Não'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
