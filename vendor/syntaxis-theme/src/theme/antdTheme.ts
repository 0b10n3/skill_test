import { theme as antdTheme, type ThemeConfig } from 'antd';
import {
  resolveSemanticTokens,
  SYNTAXIS_INK_SCALE,
  SYNTAXIS_PALETTE,
  SYNTAXIS_RADIUS,
  SYNTAXIS_TYPOGRAPHY,
  withAlpha,
  type ResolvedThemeMode,
} from '../tokens/tokens';

/**
 * Fábrica oficial do ThemeConfig Ant Design v6 da Syntaxis.
 *
 * Em Dark Mode, ancora todas as superfícies neutras na escala aprovada de Ink (#141414 / inkScale.*),
 * reservando Forest, Deep Forest, Grove e Lime para hierarquia de marca e estados ativos.
 */
export function createSyntaxisAntdTheme(mode: ResolvedThemeMode): ThemeConfig {
  const isDark = mode === 'dark';
  const semantic = resolveSemanticTokens(mode);

  const boxShadowSm = isDark
    ? `0 2px 10px -2px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.52)}, 0 1px 3px -1px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.36)}`
    : `0 2px 8px -2px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.07)}, 0 1px 3px -1px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.04)}`;

  const boxShadowMd = isDark
    ? `0 14px 32px -8px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.64)}, 0 4px 12px -3px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.44)}`
    : `0 12px 28px -8px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.12)}, 0 4px 10px -3px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.06)}`;

  const boxShadowFloating = isDark
    ? `0 24px 48px -12px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.78)}, 0 8px 16px -6px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.54)}`
    : `0 24px 48px -12px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.20)}, 0 8px 16px -6px ${withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.10)}`;

  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    hashed: false,
    cssVar: {
      prefix: 'stx-ant',
    },
    token: {
      // 1. Seed & Brand Colors (100% Paleta Original Syntaxis)
      colorPrimary: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
      colorInfo: SYNTAXIS_PALETTE.semantic.info,
      colorSuccess: SYNTAXIS_PALETTE.semantic.success,
      colorWarning: SYNTAXIS_PALETTE.semantic.warning,
      colorError: semantic.destructive,
      colorLink: semantic.linkForeground,
      colorLinkHover: isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.grove[700],
      colorLinkActive: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],

      // 2. Superfícies Neutras (Chalk / White no claro; Tons de Ink no escuro!)
      colorBgLayout: semantic.background,
      colorBgContainer: semantic.card,
      colorBgElevated: semantic.popover,
      colorBgSpotlight: SYNTAXIS_PALETTE.neutral.ink,
      colorFillSecondary: semantic.muted,
      colorFillTertiary: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.06) : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.05),
      colorFillQuaternary: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.03) : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.025),

      // 3. Texto & Bordas (Contraste AA verificado sobre todos os degraus de Ink)
      colorText: semantic.foreground,
      colorTextSecondary: semantic.mutedForeground,
      colorTextTertiary: semantic.mutedForeground,
      colorTextHeading: semantic.foreground,
      colorBorder: semantic.border,
      colorBorderSecondary: isDark ? withAlpha(SYNTAXIS_INK_SCALE[700], 0.85) : withAlpha(SYNTAXIS_PALETTE.neutral.mist, 0.8),
      colorSplit: semantic.border,

      // 4. Tipografia Fintech Web
      fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.body,
      fontFamilyCode: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
      fontSize: 15,
      fontSizeSM: 13,
      fontSizeLG: 17,
      fontSizeXL: 20,
      fontSizeHeading1: 36,
      fontSizeHeading2: 28,
      fontSizeHeading3: 22,
      fontSizeHeading4: 18,
      fontSizeHeading5: 15,
      fontWeightStrong: 600,
      lineHeight: 1.6,
      lineHeightHeading1: 1.15,
      lineHeightHeading2: 1.22,
      lineHeightHeading3: 1.28,

      // 5. Geometria Fintech Tátil (ref01/ref03/ref04)
      borderRadius: SYNTAXIS_RADIUS.sm,
      borderRadiusXS: SYNTAXIS_RADIUS.xs,
      borderRadiusSM: SYNTAXIS_RADIUS.sm,
      borderRadiusLG: SYNTAXIS_RADIUS.lg,
      wireframe: false,

      // 6. Alturas táteis confortáveis
      controlHeight: 40,
      controlHeightSM: 32,
      controlHeightLG: 48,
      controlOutlineWidth: 2,
      controlOutline: isDark
        ? withAlpha(SYNTAXIS_PALETTE.grove[500], 0.38)
        : withAlpha(SYNTAXIS_PALETTE.forest[500], 0.25),

      // 7. Elevação Tátil Multicamada
      boxShadow: boxShadowSm,
      boxShadowSecondary: boxShadowMd,
      boxShadowTertiary: boxShadowFloating,

      // 8. Movimento Sóbrio
      motionDurationFast: '0.14s',
      motionDurationMid: '0.22s',
      motionDurationSlow: '0.36s',
      motionEaseInOut: 'cubic-bezier(0.2, 0, 0, 1)',
      motionEaseOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
    components: {
      Button: {
        borderRadius: SYNTAXIS_RADIUS.pill,
        borderRadiusLG: SYNTAXIS_RADIUS.pill,
        borderRadiusSM: SYNTAXIS_RADIUS.pill,
        fontWeight: 600,
        paddingInline: 20,
        paddingInlineLG: 26,
        paddingInlineSM: 14,
        // CTA Primário = Lime-500 com texto Ink (#141414) em AMBOS os temas
        colorPrimary: SYNTAXIS_PALETTE.lime[500],
        colorPrimaryHover: SYNTAXIS_PALETTE.lime[300],
        colorPrimaryActive: SYNTAXIS_PALETTE.lime[500],
        colorTextLightSolid: SYNTAXIS_PALETTE.neutral.ink,
        primaryColor: SYNTAXIS_PALETTE.neutral.ink,
        defaultBg: semantic.card,
        defaultBorderColor: isDark ? SYNTAXIS_INK_SCALE[400] : SYNTAXIS_PALETTE.forest[500],
        defaultColor: semantic.foreground,
        defaultHoverBg: semantic.muted,
        defaultHoverBorderColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
        defaultHoverColor: semantic.foreground,
        primaryShadow: 'none',
        defaultShadow: 'none',
      },
      Card: {
        borderRadiusLG: SYNTAXIS_RADIUS.xl,
        paddingLG: 24,
        headerFontSize: 17,
        colorBorderSecondary: semantic.border,
        boxShadowTertiary: boxShadowSm,
      },
      Tag: {
        borderRadiusSM: SYNTAXIS_RADIUS.pill,
        defaultBg: semantic.muted,
        defaultColor: semantic.foreground,
      },
      Segmented: {
        borderRadius: SYNTAXIS_RADIUS.pill,
        borderRadiusSM: SYNTAXIS_RADIUS.pill,
        borderRadiusLG: SYNTAXIS_RADIUS.pill,
        trackBg: semantic.muted,
        itemSelectedBg: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.white,
        itemSelectedColor: semantic.foreground,
        itemColor: semantic.mutedForeground,
        trackPadding: 4,
      },
      Input: {
        borderRadius: SYNTAXIS_RADIUS.sm,
        borderRadiusLG: SYNTAXIS_RADIUS.md,
        paddingInline: 14,
        colorBorder: semantic.controlBorderStrong,
        hoverBorderColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500],
        activeBorderColor: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
        activeShadow: isDark
          ? `0 0 0 3px ${withAlpha(SYNTAXIS_PALETTE.grove[500], 0.28)}`
          : `0 0 0 3px ${withAlpha(SYNTAXIS_PALETTE.forest[500], 0.16)}`,
      },
      InputNumber: {
        borderRadius: SYNTAXIS_RADIUS.sm,
        borderRadiusLG: SYNTAXIS_RADIUS.md,
        colorBorder: semantic.controlBorderStrong,
        hoverBorderColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500],
        activeBorderColor: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
        handleBg: semantic.muted,
      },
      Select: {
        borderRadius: SYNTAXIS_RADIUS.sm,
        borderRadiusLG: SYNTAXIS_RADIUS.md,
        colorBorder: semantic.controlBorderStrong,
        hoverBorderColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500],
        activeBorderColor: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
        optionSelectedBg: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.14) : SYNTAXIS_PALETTE.neutral.mint,
        optionSelectedColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
      },
      DatePicker: {
        borderRadius: SYNTAXIS_RADIUS.sm,
        borderRadiusLG: SYNTAXIS_RADIUS.md,
        colorBorder: semantic.controlBorderStrong,
        hoverBorderColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[500],
        activeBorderColor: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
      },
      Switch: {
        colorPrimary: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
        colorPrimaryHover: isDark ? SYNTAXIS_PALETTE.grove[300] : SYNTAXIS_PALETTE.forest[700],
      },
      Checkbox: {
        borderRadiusSM: SYNTAXIS_RADIUS.xs,
        colorBorder: semantic.controlBorderStrong,
        colorPrimary: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
      },
      Radio: {
        colorBorder: semantic.controlBorderStrong,
        colorPrimary: isDark ? SYNTAXIS_PALETTE.grove[500] : SYNTAXIS_PALETTE.forest[500],
      },
      Modal: {
        borderRadiusLG: SYNTAXIS_RADIUS.xl,
        contentBg: semantic.popover,
        headerBg: semantic.popover,
      },
      Drawer: {
        colorBgElevated: semantic.popover,
      },
      Tooltip: {
        borderRadius: SYNTAXIS_RADIUS.xs,
        colorBgSpotlight: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.ink,
        colorTextLightSolid: SYNTAXIS_PALETTE.neutral.chalk,
      },
      Popover: {
        borderRadiusLG: SYNTAXIS_RADIUS.lg,
      },
      Table: {
        borderRadius: SYNTAXIS_RADIUS.lg,
        headerBg: isDark ? SYNTAXIS_INK_SCALE[800] : SYNTAXIS_PALETTE.neutral.chalk,
        headerColor: semantic.mutedForeground,
        rowHoverBg: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.04) : withAlpha(SYNTAXIS_PALETTE.neutral.mint, 0.65),
        borderColor: semantic.border,
      },
      Menu: {
        itemBorderRadius: SYNTAXIS_RADIUS.md,
        itemSelectedBg: isDark ? withAlpha(SYNTAXIS_PALETTE.lime[500], 0.12) : SYNTAXIS_PALETTE.neutral.mint,
        itemSelectedColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
        itemBg: 'transparent',
        subMenuItemBg: 'transparent',
        activeBarBorderWidth: 0,
      },
      Tabs: {
        inkBarColor: isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500],
        itemSelectedColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
        itemHoverColor: semantic.foreground,
        itemColor: semantic.mutedForeground,
        titleFontSize: 14,
      },
      Breadcrumb: {
        itemColor: semantic.mutedForeground,
        lastItemColor: semantic.foreground,
        linkColor: semantic.mutedForeground,
        linkHoverColor: isDark ? SYNTAXIS_PALETTE.lime[300] : SYNTAXIS_PALETTE.forest[700],
        separatorColor: semantic.mutedForeground,
      },
      Pagination: {
        borderRadius: SYNTAXIS_RADIUS.pill,
        itemActiveBg: isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500],
        colorPrimary: isDark ? SYNTAXIS_PALETTE.neutral.ink : SYNTAXIS_PALETTE.neutral.chalk,
        colorPrimaryHover: isDark ? SYNTAXIS_PALETTE.neutral.ink : SYNTAXIS_PALETTE.neutral.chalk,
      },
      Dropdown: {
        borderRadiusLG: SYNTAXIS_RADIUS.lg,
        paddingBlock: 6,
      },
      Steps: {
        colorPrimary: isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.forest[500],
      },
      Statistic: {
        titleFontSize: 13,
        contentFontSize: 28,
        fontFamily: SYNTAXIS_TYPOGRAPHY.fontFamily.display,
      },
      Timeline: {
        tailColor: semantic.border,
        tailWidth: 2,
        dotBg: semantic.card,
        dotBorderWidth: 2,
        itemPaddingBottom: 20,
      },
      Collapse: {
        headerBg: 'transparent',
        contentBg: 'transparent',
        borderRadiusLG: SYNTAXIS_RADIUS.lg,
      },
      Alert: {
        borderRadiusLG: SYNTAXIS_RADIUS.lg,
        withDescriptionPadding: '14px 18px',
      },
      Progress: {
        defaultColor: isDark ? SYNTAXIS_PALETTE.lime[500] : SYNTAXIS_PALETTE.grove[500],
        remainingColor: semantic.muted,
      },
      Skeleton: {
        gradientFromColor: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.08) : withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.07),
        gradientToColor: isDark ? withAlpha(SYNTAXIS_PALETTE.neutral.chalk, 0.16) : withAlpha(SYNTAXIS_PALETTE.neutral.ink, 0.14),
        borderRadiusSM: SYNTAXIS_RADIUS.xs,
      },
      Empty: {
        colorTextDescription: semantic.mutedForeground,
      },
      Result: {
        titleFontSize: 22,
        subtitleFontSize: 14,
      },
      Layout: {
        bodyBg: semantic.background,
        headerBg: semantic.card,
        siderBg: semantic.card,
      },
      Typography: {
        fontFamilyCode: SYNTAXIS_TYPOGRAPHY.fontFamily.data,
        titleMarginTop: 0,
        titleMarginBottom: '0.5em',
      },
    },
  };
}
