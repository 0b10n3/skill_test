import css from './brand.module.css';

interface EyebrowProps extends React.ComponentProps<'p'> {
  /** Sobre banda Deep Forest ou Ink fixa — grove.100 nos dois temas. */
  onDark?: boolean;
}

/** Rótulo curto em Plex Mono acima de título de seção (DESIGN.md v5.0 §4.4.1). */
export function Eyebrow({ onDark, className, ...props }: EyebrowProps) {
  return (
    <p
      className={[css.eyebrow, onDark && css.eyebrowOnDark, className].filter(Boolean).join(' ')}
      {...props}
    />
  );
}
