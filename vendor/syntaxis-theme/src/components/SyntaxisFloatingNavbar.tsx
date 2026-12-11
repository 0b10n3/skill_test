'use client';
import { ChevronDown, Command, Menu, X } from 'lucide-react';
import { useId, useRef, useState, type MouseEvent } from 'react';
import { SyntaxisLogo } from '../brand/SyntaxisLogo';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SyntaxisButton } from './SyntaxisButton';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

export interface SyntaxisNavChildItem {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  href?: string;
}

export interface SyntaxisNavItem {
  id: string;
  label: string;
  href?: string;
  children?: SyntaxisNavChildItem[];
}

export interface SyntaxisFloatingNavbarProps {
  items: SyntaxisNavItem[];
  activeItemId: string;
  onSelectItem: (itemId: string) => void;
  onOpenCommandPalette?: () => void;
  ctaLabel?: string;
  onCtaClick?: () => void;
  ariaLabel?: string;
}

/**
 * Floating Rounded Navbar inspirada em `ref01.webp` (Urbanest) e `ref03.webp` (Uxperia).
 *
 * - Usa `<nav>` semântico com links na ordem natural de `Tab` e `[aria-current="page"]`
 * - Submenu aninhado controlado por `<button aria-expanded aria-controls>` (nunca `<details>/<summary>`)
 * - Em larguras estreitas (`<= 780px`, incluindo Mobile `390px`), colapsa para um botão "Menu"
 *   que abre um `Navigation Drawer` modal sobre `<dialog>` nativo (`.showModal()`).
 */
export function SyntaxisFloatingNavbar({
  items,
  activeItemId,
  onSelectItem,
  onOpenCommandPalette,
  ctaLabel = 'Começar agora',
  onCtaClick,
  ariaLabel = 'Navegação institucional principal',
}: SyntaxisFloatingNavbarProps) {
  const reactId = useId();
  const drawerId = `stx-nav-drawer-${reactId}`;
  const drawerTitleId = `stx-nav-drawer-title-${reactId}`;
  const drawerRef = useRef<HTMLDialogElement>(null);

  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);

  const openMobileDrawer = () => {
    setDrawerOpen(true);
    drawerRef.current?.showModal();
  };

  const closeMobileDrawer = () => {
    setDrawerOpen(false);
    drawerRef.current?.close();
  };

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, itemId: string) => {
    event.preventDefault();
    onSelectItem(itemId);
    setOpenSubmenuId(null);
    if (drawerOpen) {
      closeMobileDrawer();
    }
  };

  const handleDialogBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (clickedOutside) {
      closeMobileDrawer();
    }
  };

  return (
    <div className="stx-navbar-host">
      <header
        style={{
          backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.white,
          border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist}`,
          borderRadius: 'var(--stx-radius-xl)',
          boxShadow: 'var(--stx-shadow-sm)',
          padding: '0.7rem 1.125rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <a
          href="#top"
          onClick={(e) => handleLinkClick(e, items[0]?.id ?? 'home')}
          style={{ textDecoration: 'none', color: 'inherit', display: 'inline-flex', alignItems: 'center' }}
        >
          <SyntaxisLogo size="sm" />
        </a>

        <nav aria-label={ariaLabel} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {/* Links inline (Desktop >= 781px) */}
          <ul
            className="stx-navbar-desktop-links"
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              gap: '0.25rem',
            }}
          >
            {items.map((item) => {
              const isCurrent =
                activeItemId === item.id ||
                Boolean(item.children?.some((child) => child.id === activeItemId));

              if (item.children && item.children.length > 0) {
                const submenuId = `stx-submenu-${reactId}-${item.id}`;
                const isExpanded = openSubmenuId === item.id;
                return (
                  <li
                    key={item.id}
                    style={{ position: 'relative' }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setOpenSubmenuId((curr) => (curr === item.id ? null : curr));
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="stx-nav-link"
                      aria-expanded={isExpanded}
                      aria-controls={submenuId}
                      onClick={() => setOpenSubmenuId(isExpanded ? null : item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape' && isExpanded) {
                          setOpenSubmenuId(null);
                        }
                      }}
                      style={
                        isCurrent
                          ? {
                              color: 'var(--stx-fg)',
                              fontWeight: 600,
                            }
                          : undefined
                      }
                    >
                      <span className="stx-chip-label">{item.label}</span>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        style={{
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 150ms ease',
                        }}
                      />
                    </button>

                    {/* Submenu imediatamente após o botão trigger (Modern Web Guidance: navbar) */}
                    <ul
                      id={submenuId}
                      hidden={!isExpanded}
                      style={{
                        listStyle: 'none',
                        margin: '0.45rem 0 0',
                        padding: '0.5rem',
                        position: 'absolute',
                        insetBlockStart: '100%',
                        insetInlineStart: 0,
                        zIndex: 40,
                        minWidth: '250px',
                        borderRadius: 'var(--stx-radius-lg)',
                        backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.white,
                        border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : SYNTAXIS_PALETTE.neutral.mist}`,
                        boxShadow: 'var(--stx-shadow-floating)',
                        display: isExpanded ? 'flex' : 'none',
                        flexDirection: 'column',
                        gap: '0.25rem',
                      }}
                    >
                      {item.children.map((child) => {
                        const childActive = activeItemId === child.id;
                        return (
                          <li key={child.id}>
                            <a
                              href={child.href ?? `#${child.id}`}
                              aria-current={childActive ? 'page' : undefined}
                              onClick={(e) => handleLinkClick(e, child.id)}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.15rem',
                                padding: '0.55rem 0.7rem',
                                borderRadius: 'var(--stx-radius-md)',
                                textDecoration: 'none',
                                backgroundColor: childActive ? 'var(--stx-muted)' : 'transparent',
                                color: 'var(--stx-fg)',
                              }}
                            >
                              <span
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.5rem',
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                }}
                              >
                                <span>{child.label}</span>
                                {child.badge && (
                                  <SyntaxisTag tone="lime" shape="compact" mono>
                                    {child.badge}
                                  </SyntaxisTag>
                                )}
                              </span>
                              {child.description && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--stx-muted-fg)' }}>
                                  {child.description}
                                </span>
                              )}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <a
                    href={item.href ?? `#${item.id}`}
                    className="stx-nav-link"
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, item.id)}
                  >
                    <span className="stx-chip-label">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Trigger Mobile / Narrow (<= 780px ou Mobile 390px) */}
          <SyntaxisButton
            variant="outline"
            size="sm"
            className="stx-navbar-mobile-trigger"
            leadingIcon={<Menu size={15} />}
            ariaLabel="Menu de navegação"
            onClick={openMobileDrawer}
          >
            Menu
          </SyntaxisButton>
        </nav>

        {/* Ações à Direita: Botão Circular ⌘K (estilo ref03) + CTA Direcional */}
        <div className="stx-navbar-desktop-cta" style={{ gap: '0.5rem' }}>
          {onOpenCommandPalette && (
            <button
              type="button"
              className="stx-btn"
              onClick={onOpenCommandPalette}
              aria-label="⌘K — Abrir paleta de comandos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                height: '36px',
                paddingInline: '0.75rem',
                borderRadius: 'var(--stx-radius-pill)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.mint,
                border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.2)}`,
                color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                fontFamily: 'var(--stx-font-data)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Command size={13} aria-hidden="true" />
              <span className="stx-chip-label">⌘K</span>
            </button>
          )}

          <SyntaxisButton
            variant={isDark ? 'cta-lime' : 'dark-pill'}
            size="sm"
            directional="right"
            onClick={onCtaClick}
          >
            {ctaLabel}
          </SyntaxisButton>
        </div>
      </header>

      {/* Mobile Navigation Drawer sobre <dialog> modal nativo (Modern Web Guidance: dialog & navigation-drawer) */}
      <dialog
        ref={drawerRef}
        id={drawerId}
        aria-labelledby={drawerTitleId}
        className="stx-nav-drawer-dialog"
        onClose={() => setDrawerOpen(false)}
        onClick={handleDialogBackdropClick}
      >
        <div
          style={{
            padding: '1.125rem 1.25rem',
            borderBlockEnd: '1px solid var(--stx-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <h1
            id={drawerTitleId}
            className="stx-heading"
            style={{ fontSize: '1.0625rem', fontWeight: 600, margin: 0 }}
          >
            Menu Syntaxis
          </h1>
          <SyntaxisButton
            variant="icon-only"
            size="sm"
            leadingIcon={<X size={16} />}
            ariaLabel="Fechar menu de navegação"
            onClick={closeMobileDrawer}
          />
        </div>

        <nav
          aria-label={`${ariaLabel} (gaveta móvel)`}
          style={{
            padding: '1rem 1.25rem',
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            {items.map((item) => {
              if (item.children && item.children.length > 0) {
                const mobileSubId = `stx-mob-sub-${reactId}-${item.id}`;
                const expanded = mobileExpandedId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="stx-nav-link"
                      aria-expanded={expanded}
                      aria-controls={mobileSubId}
                      onClick={() => setMobileExpandedId(expanded ? null : item.id)}
                      style={{ width: '100%', justifyContent: 'space-between' }}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        style={{ transform: expanded ? 'rotate(180deg)' : 'none' }}
                      />
                    </button>
                    <ul
                      id={mobileSubId}
                      hidden={!expanded}
                      style={{
                        listStyle: 'none',
                        margin: '0.25rem 0 0.5rem 0.75rem',
                        padding: '0 0 0 0.75rem',
                        borderInlineStart: '1px solid var(--stx-border)',
                        display: expanded ? 'flex' : 'none',
                        flexDirection: 'column',
                        gap: '0.25rem',
                      }}
                    >
                      {item.children.map((child) => (
                        <li key={child.id}>
                          <a
                            href={child.href ?? `#${child.id}`}
                            className="stx-nav-link"
                            aria-current={activeItemId === child.id ? 'page' : undefined}
                            onClick={(e) => handleLinkClick(e, child.id)}
                            style={{ width: '100%' }}
                          >
                            {child.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <a
                    href={item.href ?? `#${item.id}`}
                    className="stx-nav-link"
                    aria-current={activeItemId === item.id ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    style={{ width: '100%' }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div
            style={{
              marginBlockStart: 'auto',
              paddingBlockStart: '1rem',
              borderBlockStart: '1px solid var(--stx-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.625rem',
            }}
          >
            {onOpenCommandPalette && (
              <SyntaxisButton
                variant="subtle"
                fullWidth
                leadingIcon={<Command size={15} />}
                onClick={() => {
                  closeMobileDrawer();
                  onOpenCommandPalette();
                }}
              >
                Buscar Comando (⌘K)
              </SyntaxisButton>
            )}
            <SyntaxisButton
              variant="cta-lime"
              fullWidth
              directional="right"
              onClick={() => {
                closeMobileDrawer();
                onCtaClick?.();
              }}
            >
              {ctaLabel}
            </SyntaxisButton>
          </div>
        </nav>
      </dialog>
    </div>
  );
}
