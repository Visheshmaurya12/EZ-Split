import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode } from '@/types';
import { DEFAULT_CURRENCY, formatCurrency } from '@/utils/formatCurrency';

export type SummaryTone = 'positive' | 'negative' | 'neutral';

export interface SummaryCardProps {
  label: string;
  amount: number;
  currency?: CurrencyCode;
  tone?: SummaryTone;
  iconName?: keyof typeof Ionicons.glyphMap;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Displays a concise financial summary metric (e.g., Total You Owe / Total You Get).
 */
export function SummaryCard({
  label,
  amount,
  currency = DEFAULT_CURRENCY,
  tone = 'neutral',
  iconName,
  subtitle,
  style,
}: SummaryCardProps) {
  const accentColor =
    tone === 'positive'
      ? Colors.primaryAccent
      : tone === 'negative'
        ? Colors.danger
        : Colors.primaryText;

  const badgeBackground =
    tone === 'positive'
      ? Colors.accentMuted
      : tone === 'negative'
        ? Colors.dangerMuted
        : Colors.elevatedSurface;

  return (
    <View style={[styles.card, style]}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{label}</Text>
        {iconName ? (
          <View style={[styles.iconBadge, { backgroundColor: badgeBackground }]}>
            <Ionicons name={iconName} size={16} color={accentColor} />
          </View>
        ) : null}
      </View>

      <Text style={[styles.amount, { color: accentColor }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatCurrency(amount, currency)}
      </Text>

      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  label: {
    ...Typography.caption,
    color: Colors.secondaryText,
    flex: 1,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    ...Typography.amountLarge,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
