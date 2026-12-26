import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AmountDisplay } from '@/components/AmountDisplay';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode, ExpenseItem } from '@/types';
import { DEFAULT_CURRENCY } from '@/utils/formatCurrency';

export interface ExpenseCardProps {
  expense: ExpenseItem;
  currency?: CurrencyCode;
}

/**
 * Displays a single expense item inside Group Details.
 */
export function ExpenseCard({ expense, currency = DEFAULT_CURRENCY }: ExpenseCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons
          name={expense.categoryIcon as keyof typeof Ionicons.glyphMap}
          size={18}
          color={Colors.primaryAccent}
        />
      </View>

      <View style={styles.infoBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          Paid by {expense.paidByName} • {expense.date}
        </Text>
        {expense.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {expense.notes}
          </Text>
        ) : null}
      </View>

      <AmountDisplay amount={expense.amount} currency={currency} size="small" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  meta: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  notes: {
    ...Typography.label,
    fontWeight: '400',
    color: Colors.secondaryText,
  },
});
