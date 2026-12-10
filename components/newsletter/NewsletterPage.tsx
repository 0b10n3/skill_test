'use client';

import Link from 'next/link';
import { AuthorBlock } from '@/components/newsletter/AuthorBlock';
import { PostList } from '@/components/newsletter/PostList';
import { SubscribeButton } from '@/components/newsletter/SubscribeButton';
import { Eyebrow } from '@/components/brand/Eyebrow';
import { ThemedPattern } from '@/components/brand/ThemedPattern';
import landing from '@/components/landing/landing.module.css';
import { author } from '@/content/author';
import {
  DO_DIAGNOSTICO_AO_HABITO,
  FECHAMENTO,
  HERO,
  MICROCOPY_INSCRICAO,
  O_QUE_CHEGA,
  PERGUNTAS,
  postsDaCuradoria,
} from '@/content/newsletter';
import { CATEGORY_LABEL, SENIORITY_LABEL } from '@/content/relatorio';
import type { TrackParams } from '@/lib/analytics/track';
import { segmentoDe, temDiagnostico, type PerfilNewsletter } from '@/lib/newsletter-perfil';
import { useQuizAnswers } from '@/lib/quiz-context';
import { comUtm } from '@/lib/substack';
import css from './newsletter.module.css';

/**
 * Página final /newsletter (Épico 44). Personalização: diagnóstico em memória
 * (vindo de /resultado) > query `?n&d&c` (links de e-mail) > genérica.
 */
export function NewsletterPage({ perfilQuery }: { perfilQuery: PerfilNewsletter }) {
  const { result } = useQuizAnswers();
  const perfil: PerfilNewsletter = result
    ? {
        nivel: result.seniority,
        classificacao: result.diagnostico.classificacao,
        dimensao: result.diagnostico.prioridades[0].category,
        origem: 'resultado',
      }
    : perfilQuery;

  const comDiagnostico = temDiagnostico(perfil);
  const hero = comDiagnostico ? HERO.comDiagnostico : HERO.generico;
  const bloco2 = DO_DIAGNOSTICO_AO_HABITO[segmentoDe(perfil)];
  const posts = postsDaCuradoria(perfil.dimensao);
  const params: TrackParams = { origem: perfil.origem };
  if (perfil.nivel) params.nivel = perfil.nivel;
  if (perfil.classificacao) params.classificacao = perfil.classificacao;

  return (
    <main>
      <section className={css.hero}>
        <div className={css.heroText}>
          {comDiagnostico && perfil.nivel && perfil.dimensao && (
            <p className={css.context}>
              Seu diagnóstico · {SENIORITY_LABEL[perfil.nivel]} · prioridade:{' '}
              {CATEGORY_LABEL[perfil.dimensao]}
            </p>
          )}
          {/* Com a linha de contexto, o eyebrow só aparece a partir de sm: no celular os dois
              diziam o mesmo e empurravam o botão para baixo do banner de cookies. */}
          <Eyebrow className={comDiagnostico ? css.eyebrowWide : undefined}>{hero.eyebrow}</Eyebrow>
          <h1 className={css.h1}>{hero.titulo}</h1>
          <p className={css.apoio}>{hero.apoio}</p>
          <div className={css.cta}>
            <SubscribeButton posicao="newsletter-hero" params={params} />
            <p className={css.context}>{MICROCOPY_INSCRICAO}</p>
          </div>
          {!comDiagnostico && (
            <Link href="/" className={css.link}>
              {HERO.linkSkillCheck}
            </Link>
          )}
        </div>
        <PostList posts={posts} />
      </section>

      <section className={landing.section}>
        <div className={css.narrow}>
          <h2 className={landing.h2}>{bloco2.titulo}</h2>
          {bloco2.paragrafos.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>
      </section>

      <section className={`${landing.section} ${css.muted}`}>
        <div className={landing.inner}>
          <Eyebrow>{O_QUE_CHEGA.eyebrow}</Eyebrow>
          <ul className={css.itens}>
            {O_QUE_CHEGA.itens.map((item) => (
              <li key={item.titulo} className={css.item}>
                <h3>{item.titulo}</h3>
                <p>{item.texto}</p>
              </li>
            ))}
          </ul>
          <div>
            <SubscribeButton
              posicao="newsletter-meio"
              params={params}
              variant="outline"
              fullWidth={false}
            />
          </div>
        </div>
      </section>

      {author && <AuthorBlock author={author} />}

      <section aria-labelledby="perguntas-heading" className={landing.section}>
        <div className={css.narrow}>
          <Eyebrow>Perguntas</Eyebrow>
          <h2 id="perguntas-heading" className="visually-hidden">
            Perguntas frequentes
          </h2>
          <div className={landing.faqList}>
            {PERGUNTAS.map((item) => (
              <details key={item.pergunta} className={landing.faqItem}>
                <summary>{item.pergunta}</summary>
                <p>{item.resposta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Fechamento em Ink fixa; #02 Constelação viva como o único pattern da página. */}
      <section className={`${landing.final} stx-surface-dark`}>
        <div className={landing.finalText}>
          <h2 className={landing.finalTitle}>{FECHAMENTO.titulo}</h2>
          <div>
            <SubscribeButton posicao="newsletter-final" params={params} onDarkSurface />
          </div>
          <p className={css.ps}>
            {FECHAMENTO.psAntes}
            <a href={comUtm(posts[0].url, 'post-ps')} target="_blank" rel="noopener noreferrer">
              {posts[0].titulo}
            </a>
            {FECHAMENTO.psDepois}
          </p>
          <p className={css.legal}>{FECHAMENTO.notaLegal}</p>
        </div>
        <div className={landing.finalPattern}>
          <ThemedPattern kind="constelacao" mode="showcase" surfaceTone="ink" heightPx={280} />
        </div>
      </section>
    </main>
  );
}
