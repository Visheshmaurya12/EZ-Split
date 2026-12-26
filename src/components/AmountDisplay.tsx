import React from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode } from '@/types';
import { DEFAULT_CURRENCY, formatCurrency } from '@/utils/formatCurrency';

export type AmountTone = 'positive' | 'negative' | 'neutral';

export interface AmountDisplayProps {
  amount: number;
  currency?: CurrencyCode;
  tone?: AmountTone;
  size?: 'large' | 'medium' | 'small';
  prefix?: string;
  style?: StyleProp<TextStyle>;
}

/**
 * Formatted currency amount with consistent tabular numerals and semantic color.
 */
export function AmountDisplay({
  amount,
  currency = DEFAULT_CURRENCY,
  tone = 'neutral',
  size = 'medium',
  prefix = '',
  style,
}: AmountDisplayProps) {
  const color =
    tone === 'positive'
      ? Colors.primaryAccent
      : tone === 'negative'
        ? Colors.danger
        : Colors.primaryText;

  const sizeStyle =
    size === 'large'
      ? Typography.amountLarge
      : size === 'small'
        ? styles.smallAmount
        : Typography.amountMedium;

  return (
    <Text style={[sizeStyle, { color }, style]} numberOfLines={1}>
      {prefix}
      {formatCurrency(amount, currency)}
    </Text>
  );
}

const styles = StyleSheet.create({
  smallAmount: {
    ...Typography.caption,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
