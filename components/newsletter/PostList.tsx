import { Eyebrow } from '@/components/brand/Eyebrow';
import { HERO, type Post } from '@/content/newsletter';
import { comUtm } from '@/lib/substack';
import css from './newsletter.module.css';

/** Três textos reais da curadoria, cada um abrindo em nova aba com UTMs (Épico 44). */
export function PostList({ posts }: { posts: Post[] }) {
  return (
    <aside aria-labelledby="posts-heading" className={css.posts}>
      <h2 id="posts-heading">{HERO.tituloPosts}</h2>
      <ul className={css.postList}>
        {posts.map((post, index) => (
          <li key={post.url}>
            <a
              href={comUtm(post.url, `post-${index + 1}`)}
              target="_blank"
              rel="noopener noreferrer"
              className={css.post}
            >
              <Eyebrow>{post.linha}</Eyebrow>
              <span className={css.postTitle}>{post.titulo}</span>
              <span className={css.postSub}>{post.subtitulo}</span>
              <span className="visually-hidden"> (abre em nova aba)</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
