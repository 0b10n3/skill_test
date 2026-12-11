'use client';
import { Button } from 'antd';
import { ArrowRight, ArrowUpRight, Loader2 } from 'lucide-react';
import { type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';

export type SyntaxisButtonVariant =
  | 'cta-lime'
  | 'forest'
  | 'dark-pill'
  | 'outline'
  | 'subtle'
  | 'ghost'
  | 'icon-badge'
  | 'icon-only';

export type SyntaxisButtonSize = 'sm' | 'md' | 'lg';
export type SyntaxisDirectionalArrow = 'none' | 'right' | 'up-right';

export interface SyntaxisButtonProps {
  variant?: SyntaxisButtonVariant;
  size?: SyntaxisButtonSize;
  directional?: SyntaxisDirectionalArrow;
  leadingIcon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  /**
   * Mantém o botão alcançável por teclado (`aria-disabled="true"`) bloqueando ativação,
   * ideal para barras de ferramentas ou fluxos onde o usuário precisa descobrir por que está inativo.
   */
  focusableWhenDisabled?: boolean;
  /**
   * Em superfícies escuras fixas (ex.: hero Deep Forest ou Bento Ink no modo Claro),
   * força contraste sobre escuro independentemente do tema global.
   */
  onDarkSurface?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  htmlType?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  ariaDescribedBy?: string;
  ariaExpanded?: boolean;
  fullWidth?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
}

/**
 * Geometria concêntrica calibrada:
 * Em `icon-badge`, `badgeInset = (height - 2px border - badgeSize) / 2`, garantindo que a
 * margem superior, inferior e esquerda do medalhão circular sejam idênticas ao pixel.
 */
const SIZE_MAP = {
  sm: {
    antSize: 'small' as const,
    height: 36,
    px: 14,
    fontSize: '0.8125rem',
    badgeSize: 26,
    badgeInset: 4,
    badgeEndPx: 14,
    iconPx: 14,
  },
  md: {
    antSize: 'middle' as const,
    height: 42,
    px: 20,
    fontSize: '0.875rem',
    badgeSize: 30,
    badgeInset: 5,
    badgeEndPx: 18,
    iconPx: 15,
  },
  lg: {
    antSize: 'large' as const,
    height: 48,
    px: 24,
    fontSize: '0.9375rem',
    badgeSize: 36,
    badgeInset: 5,
    badgeEndPx: 22,
    iconPx: 17,
  },
};

/**
 * Primitivo de ação oficial Syntaxis sobre Ant Design v6 `Button`.
 *
 * Retorna sempre um único `<span className="stx-btn-content">` (nunca `React.Fragment`),
 * evitando que `spaceChildren()` do Ant Design envolva filhos múltiplos em um `<span>`
 * `display: inline` sem `gap` e com alinhamento pela linha de base.
 */
export function SyntaxisButton({
  variant = 'cta-lime',
  size = 'md',
  directional = 'none',
  leadingIcon,
  loading = false,
  disabled = false,
  focusableWhenDisabled = false,
  onDarkSurface = false,
  href,
  target,
  rel,
  htmlType = 'button',
  ariaLabel,
  ariaDescribedBy,
  ariaExpanded,
  fullWidth = false,
  onClick,
  style,
  className,
  children,
}: SyntaxisButtonProps) {
  const { resolvedMode } = useSyntaxisTheme();
  const isDarkContext = onDarkSurface || resolvedMode === 'dark';
  const dim = SIZE_MAP[size];

  const isTrulyDisabled = disabled && !focusableWhenDisabled;
  const isAriaDisabled = (disabled && focusableWhenDisabled) || loading;

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled || loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((disabled && focusableWhenDisabled) || loading) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  };

  const resolvedDirectional: SyntaxisDirectionalArrow =
    variant === 'icon-badge' && directional === 'none' ? 'right' : directional;

  const ArrowGlyph = resolvedDirectional === 'up-right' ? ArrowUpRight : ArrowRight;
  const circleDiameter = Math.max(dim.height, 40);

  const getVariantStyle = (): CSSProperties => {
    switch (variant) {
      case 'cta-lime':
        return {
          backgroundColor: SYNTAXIS_PALETTE.lime[500],
          borderColor: SYNTAXIS_PALETTE.lime[500],
          color: SYNTAXIS_PALETTE.neutral.ink,
        };
      case 'forest':
        return {
          backgroundColor: isDarkContext ? SYNTAXIS_PALETTE.grove[700] : SYNTAXIS_PALETTE.forest[500],
          borderColor: isDarkContext ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
          color: SYNTAXIS_PALETTE.neutral.chalk,
        };
      case 'dark-pill':
        return isDarkContext
          ? {
              backgroundColor: SYNTAXIS_PALETTE.neutral.chalk,
              borderColor: SYNTAXIS_PALETTE.neutral.chalk,
              color: SYNTAXIS_PALETTE.neutral.ink,
            }
          : {
              backgroundColor: SYNTAXIS_PALETTE.neutral.ink,
              borderColor: SYNTAXIS_PALETTE.neutral.ink,
              color: SYNTAXIS_PALETTE.neutral.chalk,
            };
      case 'outline':
        return isDarkContext
          ? {
              backgroundColor: withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.04),
              borderColor: SYNTAXIS_INK_SCALE[400],
              color: SYNTAXIS_PALETTE.neutral.chalk,
            }
          : {
              backgroundColor: SYNTAXIS_PALETTE.neutral.white,
              borderColor: SYNTAXIS_PALETTE.forest[500],
              color: SYNTAXIS_PALETTE.neutral.ink,
            };
      case 'subtle':
        return isDarkContext
          ? {
              backgroundColor: SYNTAXIS_INK_SCALE[750],
              borderColor: SYNTAXIS_INK_SCALE[700],
              color: SYNTAXIS_PALETTE.neutral.chalk,
            }
          : {
              backgroundColor: SYNTAXIS_PALETTE.neutral.mint,
              borderColor: withAlpha(SYNTAXIS_PALETTE.forest[500], 0.2),
              color: SYNTAXIS_PALETTE.forest[700],
            };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: isDarkContext ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
          boxShadow: 'none',
        };
      case 'icon-badge':
        return isDarkContext
          ? {
              backgroundColor: SYNTAXIS_INK_SCALE[800],
              borderColor: SYNTAXIS_INK_SCALE[700],
              color: SYNTAXIS_PALETTE.neutral.chalk,
              paddingBlock: `${dim.badgeInset}px`,
              paddingInlineStart: `${dim.badgeInset}px`,
              paddingInlineEnd: `${dim.badgeEndPx}px`,
            }
          : {
              backgroundColor: SYNTAXIS_PALETTE.neutral.ink,
              borderColor: SYNTAXIS_PALETTE.neutral.ink,
              color: SYNTAXIS_PALETTE.neutral.chalk,
              paddingBlock: `${dim.badgeInset}px`,
              paddingInlineStart: `${dim.badgeInset}px`,
              paddingInlineEnd: `${dim.badgeEndPx}px`,
            };
      case 'icon-only':
        return {
          backgroundColor: isDarkContext ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.white,
          borderColor: isDarkContext ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist,
          color: isDarkContext ? SYNTAXIS_PALETTE.neutral.chalk : SYNTAXIS_PALETTE.neutral.ink,
          width: `${circleDiameter}px`,
          height: `${circleDiameter}px`,
          minWidth: `${circleDiameter}px`,
          minHeight: `${circleDiameter}px`,
          padding: 0,
        };
    }
  };

  const baseStyle: CSSProperties = {
    borderRadius: 'var(--stx-radius-pill)',
    minHeight: `${dim.height}px`,
    height: 'auto',
    paddingInline: variant === 'icon-only' ? '0px' : `${dim.px}px`,
    paddingBlock: variant === 'icon-only' ? '0px' : '0.375rem',
    fontFamily: 'var(--stx-font-body)',
    fontSize: dim.fontSize,
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: '-0.01em',
    display: fullWidth ? 'flex' : 'inline-flex',
    width: fullWidth ? '100%' : undefined,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: '1px',
    borderStyle: 'solid',
    textDecoration: 'none',
    ...getVariantStyle(),
    ...style,
  };

  const mergedClassName = ['stx-btn', className].filter(Boolean).join(' ');

  const renderContent = () => {
    if (variant === 'icon-only') {
      return (
        <span className="stx-btn-content">
          {loading ? (
            <Loader2 size={dim.iconPx} aria-hidden="true" className="stx-spin" />
          ) : (
            <span className="stx-inline-icon" aria-hidden="true">
              {leadingIcon ?? children ?? <ArrowUpRight size={dim.iconPx} />}
            </span>
          )}
        </span>
      );
    }

    if (variant === 'icon-badge') {
      return (
        <span className="stx-btn-content">
          <span
            aria-hidden="true"
            style={{
              width: `${dim.badgeSize}px`,
              height: `${dim.badgeSize}px`,
              borderRadius: 'var(--stx-radius-pill)',
              backgroundColor: SYNTAXIS_PALETTE.lime[500],
              color: SYNTAXIS_PALETTE.neutral.ink,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {loading ? (
              <Loader2 size={dim.iconPx - 1} aria-hidden="true" className="stx-spin" />
            ) : (
              <span className="stx-btn-arrow" data-dir={resolvedDirectional}>
                {leadingIcon ?? <ArrowGlyph size={dim.iconPx - 1} aria-hidden="true" />}
              </span>
            )}
          </span>
          {children != null && <span className="stx-btn-label">{children}</span>}
        </span>
      );
    }

    return (
      <span className="stx-btn-content">
        {loading ? (
          <Loader2 size={dim.iconPx} aria-hidden="true" className="stx-spin" />
        ) : leadingIcon ? (
          <span className="stx-inline-icon" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        {children != null && <span className="stx-btn-label">{children}</span>}
        {!loading && resolvedDirectional !== 'none' && (
          <span className="stx-btn-arrow" data-dir={resolvedDirectional} aria-hidden="true">
            <ArrowGlyph size={dim.iconPx} />
          </span>
        )}
      </span>
    );
  };

  return (
    <Button
      data-variant={variant}
      type={variant === 'cta-lime' ? 'primary' : 'default'}
      size={dim.antSize}
      htmlType={href ? undefined : htmlType}
      href={isTrulyDisabled ? undefined : href}
      target={href ? target : undefined}
      rel={href ? rel : undefined}
      disabled={isTrulyDisabled}
      aria-disabled={isAriaDisabled || undefined}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-expanded={ariaExpanded}
      className={mergedClassName}
      style={baseStyle}
      styles={{
        content: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {renderContent()}
    </Button>
  );
}
