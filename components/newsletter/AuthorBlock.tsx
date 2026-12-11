'use client';

import Image from 'next/image';
import { SyntaxisSymbol } from '@syntaxis/antd-theme';
import { Eyebrow } from '@/components/brand/Eyebrow';
import type { Author } from '@/content/author';
import css from './AuthorBlock.module.css';

/**
 * Quem escreve (C8, Épicos 44 e 46). Moldura com hairline, sem sombra. Sem retrato real, o
 * símbolo da marca ocupa o lugar — nunca a foto de outra pessoa (DESIGN.md §5.1, regra 8).
 * Símbolo em Chalk: o Lime é do CTA (Épico 46).
 */
export function AuthorBlock({ author }: { author: Author }) {
  return (
    <section aria-labelledby="autor-heading" className={css.section}>
      <div className={css.grid}>
        <div className={css.frame}>
          {author.foto ? (
            <Image
              src={author.foto.src}
              alt={author.foto.alt}
              fill
              sizes="160px"
              className={css.photo}
            />
          ) : (
            <div className={css.placeholder}>
              <SyntaxisSymbol glyphSize={56} color="var(--stx-neutral-chalk)" />
            </div>
          )}
        </div>
        <div className={css.text}>
          <Eyebrow>Quem escreve</Eyebrow>
          <div>
            <h2 id="autor-heading" className={css.name}>
              {author.nome}
            </h2>
            <p className={css.role}>{author.papel}</p>
          </div>
          {author.bio.map((paragrafo) => (
            <p key={paragrafo.slice(0, 32)} className={css.bio}>
              {paragrafo}
            </p>
          ))}
          <p className={css.note}>{author.nota}</p>
        </div>
      </div>
    </section>
  );
}
