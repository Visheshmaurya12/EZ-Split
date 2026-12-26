/**
 * EZ Split Design System — Theme Tokens
 *
 * Dark-first fintech palette with lime-green primary accent.
 */

export const Colors = {
  background: '#101311',
  surface: '#1B211D',
  elevatedSurface: '#242C26',
  primaryAccent: '#A3E635',
  primaryText: '#F4F4ED',
  secondaryText: '#929B93',
  border: '#303932',
  danger: '#F87171',

  // Semantic helpers derived from the core palette
  accentText: '#101311',
  accentMuted: 'rgba(163, 230, 53, 0.14)',
  dangerMuted: 'rgba(248, 113, 113, 0.14)',
  pressedOverlay: 'rgba(244, 244, 237, 0.06)',
} as const;

export type ColorToken = keyof typeof Colors;

export const Typography = {
  hero: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600' as const,
    letterSpacing: 0.4,
  },
  amountLarge: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
    fontVariant: ['tabular-nums' as const],
  },
  amountMedium: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums' as const],
  },
} as const;

export const Theme = {
  colors: Colors,
  typography: Typography,
} as const;
