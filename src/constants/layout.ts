/**
 * EZ Split Design System — Layout & Spacing Tokens
 */

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const TouchTarget = {
  minHeight: 48,
  iconButtonSize: 44,
} as const;

export const Layout = {
  screenPaddingHorizontal: Spacing.lg,
  screenPaddingVertical: Spacing.lg,
  cardPadding: Spacing.lg,
  sectionGap: Spacing.xl,
  itemGap: Spacing.md,
  maxContentWidth: 600,
  tabBarHeight: 64,
} as const;
