'use client';
import { Dropdown, Menu, type MenuProps } from 'antd';
import {
  ChevronDown,
  Command,
  CornerDownLeft,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { SyntaxisLogo } from '../brand/SyntaxisLogo';
import {
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  withAlpha,
} from '../tokens/tokens';
import { useSyntaxisTheme } from '../theme/SyntaxisThemeProvider';
import { SyntaxisButton } from './SyntaxisButton';
import {
  SyntaxisBreadcrumbs,
  type SyntaxisBreadcrumbItem,
} from './SyntaxisNavigationPrimitives';
import { SyntaxisTag } from './SyntaxisTagsAndAvatars';

/* ==========================================================================
   1. SYNTAXIS COMMAND PALETTE (⌘K / Ctrl+K sobre <dialog> modal nativo)
   (Modern Web Guidance: dialog — showModal(), sem role/aria-modal redundante,
    sem overflow:hidden no body, h1 como título do escopo modal)
   ========================================================================== */
export interface SyntaxisCommandItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  shortcut?: string;
  keywords?: string[];
  icon?: ReactNode;
  onSelect: () => void;
}

export interface SyntaxisCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands: SyntaxisCommandItem[];
  enableGlobalShortcut?: boolean;
  onRequestOpen?: () => void;
  placeholder?: string;
}

export function SyntaxisCommandPalette({
  open,
  onClose,
  commands,
  enableGlobalShortcut = false,
  onRequestOpen,
  placeholder = 'Buscar épicos, aulas FVDT, calculadoras DU 252 ou SKILL.md...',
}: SyntaxisCommandPaletteProps) {
  const reactId = useId();
  const titleId = `stx-cmd-title-${reactId}`;
  const inputId = `stx-cmd-input-${reactId}`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const [query, setQuery] = useState<string>('');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);

  // Sincroniza estado open React <-> <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.hasAttribute('open')) {
        dialog.showModal();
      }
      setQuery('');
      setHighlightedIndex(0);
      inputRef.current?.focus();
    } else if (dialog.hasAttribute('open')) {
      dialog.close();
    }
  }, [open]);

  // Atalho global ⌘K / Ctrl+K
  useEffect(() => {
    if (!enableGlobalShortcut) return;
    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) {
          onClose();
        } else {
          onRequestOpen?.();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [enableGlobalShortcut, open, onClose, onRequestOpen]);

  const filteredCommands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return commands;
    return commands.filter((cmd) => {
      const haystack = [cmd.label, cmd.subtitle ?? '', cmd.group, ...(cmd.keywords ?? [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [commands, query]);

  const groupedCommands = useMemo(() => {
    const map = new Map<string, Array<{ cmd: SyntaxisCommandItem; flatIndex: number }>>();
    filteredCommands.forEach((cmd, idx) => {
      const list = map.get(cmd.group) ?? [];
      list.push({ cmd, flatIndex: idx });
      map.set(cmd.group, list);
    });
    return Array.from(map.entries());
  }, [filteredCommands]);

  const safeHighlight =
    filteredCommands.length === 0 ? -1 : Math.min(highlightedIndex, filteredCommands.length - 1);

  const executeCommand = (cmd: SyntaxisCommandItem | undefined) => {
    if (!cmd) return;
    onClose();
    cmd.onSelect();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filteredCommands.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filteredCommands.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filteredCommands.length > 0) {
        setHighlightedIndex(
          (prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length,
        );
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (safeHighlight >= 0) {
        executeCommand(filteredCommands[safeHighlight]);
      }
    }
  };

  // Light dismiss verificando coordenadas reais (Modern Web Guidance: dialog fallback)
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="stx-command-dialog"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <h1 id={titleId} className="visually-hidden">
        Paleta de Comandos Syntaxis
      </h1>

      {/* Barra de Busca */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.9rem 1.125rem',
          borderBlockEnd: '1px solid var(--stx-border)',
        }}
      >
        <Search size={18} aria-hidden="true" color="var(--stx-muted-fg)" style={{ flexShrink: 0 }} />
        <label htmlFor={inputId} className="visually-hidden">
          Filtrar comandos e destinos
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleInputKeyDown}
          style={{
            flex: 1,
            border: 0,
            outline: 'none',
            background: 'transparent',
            color: 'var(--stx-fg)',
            fontFamily: 'var(--stx-font-body)',
            fontSize: '0.95rem',
          }}
        />
        <SyntaxisButton
          variant="icon-only"
          size="sm"
          leadingIcon={<X size={15} />}
          ariaLabel="Fechar paleta de comandos"
          onClick={onClose}
        />
      </div>

      {/* Lista de Resultados */}
      <div
        style={{
          padding: '0.625rem',
          overflowY: 'auto',
          maxHeight: '380px',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        {groupedCommands.length === 0 ? (
          <div
            style={{
              padding: '2rem 1rem',
              textAlign: 'center',
              fontSize: '0.875rem',
              color: 'var(--stx-muted-fg)',
            }}
          >
            Nenhum comando ou módulo encontrado para <strong>&ldquo;{query}&rdquo;</strong>.
          </div>
        ) : (
          groupedCommands.map(([groupTitle, entries]) => (
            <div key={groupTitle} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <div
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  letterSpacing: '0.09em',
                  textTransform: 'uppercase',
                  color: 'var(--stx-eyebrow-color)',
                  padding: '0.2rem 0.625rem',
                }}
              >
                {groupTitle}
              </div>

              {entries.map(({ cmd, flatIndex }) => {
                const isHighlighted = flatIndex === safeHighlight;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(flatIndex)}
                    onClick={() => executeCommand(cmd)}
                    style={{
                      width: '100%',
                      textAlign: 'start',
                      cursor: 'pointer',
                      border: isHighlighted
                        ? `1px solid ${isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500]}`
                        : '1px solid transparent',
                      borderRadius: 'var(--stx-radius-md)',
                      padding: '0.625rem 0.75rem',
                      backgroundColor: isHighlighted
                        ? isDark
                          ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.1)
                          : SYNTAXIS_PALETTE.neutral.mint
                        : 'transparent',
                      color: 'var(--stx-fg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', minInlineSize: 0 }}>
                      {cmd.icon && (
                        <span
                          className="stx-inline-icon"
                          aria-hidden="true"
                          style={{
                            color: isHighlighted
                              ? isDark
                                ? SYNTAXIS_PALETTE.lime[300]
                                : SYNTAXIS_PALETTE.forest[700]
                              : 'var(--stx-muted-fg)',
                          }}
                        >
                          {cmd.icon}
                        </span>
                      )}
                      <span style={{ display: 'flex', flexDirection: 'column', minInlineSize: 0 }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, lineHeight: 1.25 }}>
                          {cmd.label}
                        </span>
                        {cmd.subtitle && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--stx-muted-fg)', lineHeight: 1.35 }}>
                            {cmd.subtitle}
                          </span>
                        )}
                      </span>
                    </span>

                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                      {cmd.shortcut && (
                        <kbd
                          style={{
                            fontFamily: 'var(--stx-font-data)',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '0.15rem 0.45rem',
                            borderRadius: '6px',
                            backgroundColor: isDark ? SYNTAXIS_INK_SCALE[750] : SYNTAXIS_PALETTE.neutral.chalk,
                            border: '1px solid var(--stx-border)',
                            color: 'var(--stx-muted-fg)',
                          }}
                        >
                          {cmd.shortcut}
                        </kbd>
                      )}
                      {isHighlighted && (
                        <CornerDownLeft
                          size={14}
                          aria-hidden="true"
                          color={isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700]}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      {/* Rodapé com dicas de teclado */}
      <div
        style={{
          padding: '0.6rem 1.125rem',
          borderBlockStart: '1px solid var(--stx-border)',
          backgroundColor: isDark ? SYNTAXIS_INK_SCALE[850] : SYNTAXIS_PALETTE.neutral.chalk,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          fontFamily: 'var(--stx-font-data)',
          fontSize: '0.72rem',
          color: 'var(--stx-muted-fg)',
        }}
      >
        <span>↑↓ navegar · Enter executar · Esc fechar</span>
        <span>{filteredCommands.length} comandos</span>
      </div>
    </dialog>
  );
}

/* ==========================================================================
   2. SYNTAXIS APP SHELL (LMS & Financial Workspace Logado)
   - Sider colapsável com Ant Design v6 `Menu` no Desktop
   - Drawer modal `<dialog>` automático em containers <= 760px (Mobile 390px)
   - Topbar contextual com Breadcrumbs, gatilho ⌘K e Dropdown de Cohort/Perfil
   ========================================================================== */
export interface SyntaxisShellNavItem {
  key: string;
  label: string;
  icon?: ReactNode;
  badge?: string;
}

export interface SyntaxisAppShellProps {
  navItems: SyntaxisShellNavItem[];
  activeNavKey: string;
  onSelectNav: (key: string) => void;
  breadcrumbs: SyntaxisBreadcrumbItem[];
  onNavigateBreadcrumb?: (id: string) => void;
  cohortName?: string;
  cohortOptions?: Array<{ key: string; label: string }>;
  onSelectCohort?: (key: string) => void;
  progressSummary?: string;
  onOpenCommandPalette?: () => void;
  children: ReactNode;
}

export function SyntaxisAppShell({
  navItems,
  activeNavKey,
  onSelectNav,
  breadcrumbs,
  onNavigateBreadcrumb,
  cohortName = 'Cohort FVDT #07',
  cohortOptions = [
    { key: 'fvdt-07', label: 'Cohort FVDT #07 · Valuation & Deals' },
    { key: 'rf-du252', label: 'Trilha Renda Fixa Institucional' },
    { key: 'ai-finance', label: 'Lab Agentes SKILL.md Financeiros' },
  ],
  onSelectCohort,
  progressSummary = '68% concluído · 8/12 módulos',
  onOpenCommandPalette,
  children,
}: SyntaxisAppShellProps) {
  const reactId = useId();
  const mobileDrawerTitleId = `stx-lms-drawer-title-${reactId}`;
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  const { resolvedMode } = useSyntaxisTheme();
  const isDark = resolvedMode === 'dark';

  const [collapsed, setCollapsed] = useState<boolean>(false);

  const antMenuItems: MenuProps['items'] = useMemo(
    () =>
      navItems.map((item) => ({
        key: item.key,
        icon: item.icon ? <span className="stx-inline-icon">{item.icon}</span> : undefined,
        label: (
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              inlineSize: '100%',
              minInlineSize: 0,
              paddingInlineEnd: '4px',
            }}
          >
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                minInlineSize: 0,
                flex: 1,
              }}
            >
              {item.label}
            </span>
            {!collapsed && item.badge && (
              <SyntaxisTag
                tone={activeNavKey === item.key ? 'lime' : 'neutral'}
                shape="compact"
                mono
                style={{ flexShrink: 0 }}
              >
                {item.badge}
              </SyntaxisTag>
            )}
          </span>
        ),
      })),
    [navItems, collapsed, activeNavKey],
  );

  const dropdownMenu: MenuProps = {
    items: cohortOptions.map((opt) => ({
      key: opt.key,
      label: opt.label,
    })),
    onClick: ({ key }) => onSelectCohort?.(key),
  };

  const openMobileSider = () => {
    mobileDrawerRef.current?.showModal();
  };

  const closeMobileSider = () => {
    mobileDrawerRef.current?.close();
  };

  return (
    <div
      className="stx-app-shell stx-bento-card"
      style={{
        backgroundColor: isDark ? SYNTAXIS_INK_SCALE[900] : SYNTAXIS_PALETTE.neutral.chalk,
        border: '1px solid var(--stx-border)',
        borderRadius: 'var(--stx-radius-2xl)',
        overflow: 'hidden',
        boxShadow: 'var(--stx-shadow-sm)',
      }}
    >
      <div className="stx-shell-grid" data-collapsed={collapsed ? 'true' : 'false'}>
        {/* Sider Desktop Colapsável */}
        <aside
          aria-label="Menu do Workspace LMS"
          className="stx-shell-desktop-sider"
          style={{
            backgroundColor: 'var(--stx-card)',
            borderInlineEnd: '1px solid var(--stx-border)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: collapsed ? '1rem 0.5rem' : '1rem 0.75rem',
            gap: '1rem',
            minInlineSize: 0,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', minInlineSize: 0 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: collapsed ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'space-between',
                paddingInline: collapsed ? 0 : '0.45rem',
                gap: collapsed ? '0.625rem' : '0.5rem',
              }}
            >
              <SyntaxisLogo size="sm" showWordmark={!collapsed} />
              <button
                type="button"
                className="stx-btn"
                aria-label={collapsed ? 'Expandir barra lateral do LMS' : 'Recolher barra lateral do LMS'}
                aria-expanded={!collapsed}
                onClick={() => setCollapsed((prev) => !prev)}
                style={{
                  width: '32px',
                  height: '32px',
                  padding: 0,
                  borderRadius: 'var(--stx-radius-sm)',
                  border: '1px solid var(--stx-border)',
                  background: 'transparent',
                  color: 'var(--stx-muted-fg)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {collapsed ? (
                  <PanelLeftOpen size={15} aria-hidden="true" />
                ) : (
                  <PanelLeftClose size={15} aria-hidden="true" />
                )}
              </button>
            </div>

            <Menu
              mode="inline"
              className="stx-shell-menu"
              inlineCollapsed={collapsed}
              selectedKeys={[activeNavKey]}
              items={antMenuItems}
              onClick={({ key }) => onSelectNav(key)}
              style={{
                borderInlineEnd: 0,
                background: 'transparent',
                inlineSize: '100%',
              }}
            />
          </div>

          {!collapsed && (
            <div
              style={{
                padding: '0.75rem 0.85rem',
                borderRadius: 'var(--stx-radius-lg)',
                backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.mint,
                border: `1px solid ${isDark ? SYNTAXIS_INK_SCALE[700] : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.2)}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--stx-font-data)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
                }}
              >
                Progresso da Trilha
              </span>
              <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{progressSummary}</span>
            </div>
          )}
        </aside>

        {/* Coluna Principal: Header Contextual + Área de Aula/Case */}
        <div style={{ display: 'flex', flexDirection: 'column', minInlineSize: 0 }}>
          <div
            style={{
              backgroundColor: 'var(--stx-card)',
              borderBlockEnd: '1px solid var(--stx-border)',
              padding: '0.75rem 1.125rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minInlineSize: 0 }}>
              <SyntaxisButton
                variant="outline"
                size="sm"
                className="stx-shell-mobile-menu-btn"
                leadingIcon={<MenuIcon size={15} />}
                ariaLabel="Trilha — Abrir menu lateral do curso"
                onClick={openMobileSider}
              >
                Trilha
              </SyntaxisButton>

              <SyntaxisBreadcrumbs
                ariaLabel="Localização no curso Syntaxis"
                items={breadcrumbs}
                onNavigate={onNavigateBreadcrumb}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {onOpenCommandPalette && (
                <SyntaxisButton
                  variant="subtle"
                  size="sm"
                  leadingIcon={<Command size={13} />}
                  onClick={onOpenCommandPalette}
                >
                  Buscar · ⌘K
                </SyntaxisButton>
              )}

              <Dropdown menu={dropdownMenu} trigger={['click']}>
                <button
                  type="button"
                  className="stx-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    height: '36px',
                    paddingInline: '0.85rem',
                    borderRadius: 'var(--stx-radius-pill)',
                    border: '1px solid var(--stx-border)',
                    backgroundColor: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
                    color: 'var(--stx-fg)',
                    fontFamily: 'var(--stx-font-body)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <UserCheck size={14} aria-hidden="true" color={SYNTAXIS_PALETTE.grove[500]} />
                  <span className="stx-chip-label">{cohortName}</span>
                  <ChevronDown size={13} aria-hidden="true" />
                </button>
              </Dropdown>
            </div>
          </div>

          <div style={{ padding: '1.25rem', flex: 1 }}>{children}</div>
        </div>
      </div>

      {/* Drawer Mobile do LMS (<dialog> nativo para Mobile 390px) */}
      <dialog
        ref={mobileDrawerRef}
        aria-labelledby={mobileDrawerTitleId}
        className="stx-nav-drawer-dialog"
        onClick={(e) => {
          const dialog = mobileDrawerRef.current;
          if (!dialog) return;
          const r = dialog.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          ) {
            closeMobileSider();
          }
        }}
      >
        <div
          style={{
            padding: '1rem 1.125rem',
            borderBlockEnd: '1px solid var(--stx-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <h1
            id={mobileDrawerTitleId}
            className="stx-heading"
            style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}
          >
            Trilha do Aluno · LMS
          </h1>
          <SyntaxisButton
            variant="icon-only"
            size="sm"
            leadingIcon={<X size={15} />}
            ariaLabel="Fechar menu lateral do curso"
            onClick={closeMobileSider}
          />
        </div>

        <div style={{ padding: '0.75rem', overflowY: 'auto', flex: 1 }}>
          <Menu
            mode="inline"
            selectedKeys={[activeNavKey]}
            items={antMenuItems}
            onClick={({ key }) => {
              onSelectNav(key);
              closeMobileSider();
            }}
            style={{ borderInlineEnd: 0, background: 'transparent' }}
          />
        </div>
      </dialog>
    </div>
  );
}
