'use client';

import { useMemo } from 'react';
import {
  BentoCard,
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_TYPOGRAPHY,
  SyntaxisEChart,
  useSyntaxisTheme,
  withAlpha,
} from '@syntaxis/antd-theme';
import {
  CATEGORY_LABEL,
  CATEGORY_LABEL_SHORT,
  EXPECTATIVA_DO_NIVEL,
  RADAR_SUMMARY,
  RADAR_SUMMARY_SEM_DESTAQUE,
} from '@/content/relatorio';
import type { DimensaoDiagnostico } from '@/lib/diagnostico';
import type { KnowledgeCategory } from '@/lib/types';
import css from './result.module.css';

interface RadarSectionProps {
  dimensoes: DimensaoDiagnostico[];
  /**
   * Dimensão dominante (`diagnostico.fortes[0]`) — ancora a frase-resumo. O motor sempre devolve
   * uma, mesmo sem nenhuma dimensão "forte"; nesse caso o resumo não afirma ponto forte (Épico 43).
   */
  dimensaoDominante: KnowledgeCategory;
}

const EXPECTATIVA = Math.round(EXPECTATIVA_DO_NIVEL * 100);

/** Cores do radar do DS (SyntaxisSkillRadarChart): Forest no claro, Lime no escuro. */
export function radarColors(isDark: boolean) {
  return {
    perfil: isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500],
    perfilArea: withAlpha(isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.grove[500], 0.22),
    expectativa: isDark ? SYNTAXIS_INK_SCALE[300] : SYNTAXIS_PALETTE.neutral.slate,
    anel: isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist,
    rotulo: isDark ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
  };
}

export function RadarSection({ dimensoes, dimensaoDominante }: RadarSectionProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const temDestaque = dimensoes.find((d) => d.category === dimensaoDominante)?.etiqueta === 'forte';

  const option = useMemo(() => {
    const c = radarColors(resolvedMode === 'dark');
    return {
      legend: {
        bottom: 0,
        icon: 'roundRect',
        itemWidth: 14,
        itemHeight: 3,
        textStyle: { color: c.rotulo, fontSize: 12 },
      },
      radar: {
        shape: 'polygon',
        splitNumber: 3,
        radius: '62%',
        center: ['50%', '48%'],
        indicator: dimensoes.map((d) => ({ name: CATEGORY_LABEL_SHORT[d.category], max: 100 })),
        axisName: {
          fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
          fontSize: 11,
          color: c.rotulo,
        },
        splitLine: { lineStyle: { color: c.anel } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: c.anel } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              name: 'Expectativa do nível',
              value: dimensoes.map(() => EXPECTATIVA),
              symbol: 'none',
              itemStyle: { color: c.expectativa },
              lineStyle: { color: c.expectativa, width: 1.6, type: 'dashed' },
            },
            {
              name: 'Seu perfil',
              value: dimensoes.map((d) => Math.round(d.score * 100)),
              symbol: 'circle',
              symbolSize: 6,
              itemStyle: { color: c.perfil },
              lineStyle: { color: c.perfil, width: 2.4 },
              areaStyle: { color: c.perfilArea },
            },
          ],
        },
      ],
    };
  }, [dimensoes, resolvedMode]);

  return (
    <BentoCard
      as="section"
      eyebrow="Radar"
      title="Radar de competências"
      headingLevel={2}
      description="Seu perfil comparado à expectativa do seu nível"
      elevation="none"
    >
      {/* decorative: o gráfico sai da árvore de acessibilidade; a leitura real é a tabela abaixo. */}
      <SyntaxisEChart option={option} decorative ariaLabel="" heightPx={300} />

      <p className={css.text}>
        {temDestaque ? RADAR_SUMMARY[dimensaoDominante] : RADAR_SUMMARY_SEM_DESTAQUE}
      </p>

      {/* visually-hidden num <div>, não na <table>: a <caption> escaparia da caixa de 1px. */}
      <div className="visually-hidden">
        <table>
          <caption>Comparação entre seu perfil e a expectativa do seu nível, por dimensão</caption>
          <thead>
            <tr>
              <th scope="col">Dimensão</th>
              <th scope="col">Seu perfil</th>
              <th scope="col">Expectativa do nível</th>
            </tr>
          </thead>
          <tbody>
            {dimensoes.map((d) => (
              <tr key={d.category}>
                <th scope="row">{CATEGORY_LABEL[d.category]}</th>
                <td>{Math.round(d.score * 100)}%</td>
                <td>{EXPECTATIVA}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BentoCard>
  );
}
