import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode, Expense } from '@/types';
import { DEFAULT_CURRENCY, formatPaise } from '@/utils/formatCurrency';
import { formatTimestampDate } from '@/utils/id';

export interface ExpenseCardProps {
  expense: Expense;
  payerName: string;
  currency?: CurrencyCode;
  onPress?: (expense: Expense) => void;
  onDeletePress?: (expense: Expense) => void;
}

/**
 * Displays a persistent expense record inside Group Details.
 */
export function ExpenseCard({
  expense,
  payerName,
  currency = DEFAULT_CURRENCY,
  onPress,
  onDeletePress,
}: ExpenseCardProps) {
  return (
    <Pressable
      onPress={onPress ? () => onPress(expense) : undefined}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${expense.title}, ${formatPaise(expense.amount, currency)}, paid by ${payerName}`}
      style={({ pressed }) => [styles.card, pressed && onPress && styles.cardPressed]}
    >
      <View style={styles.iconBox}>
        <Ionicons name="receipt-outline" size={18} color={Colors.primaryAccent} />
      </View>

      <View style={styles.infoBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          Paid by {payerName} • {formatTimestampDate(expense.createdAt)}
        </Text>
        {expense.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {expense.notes}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightCol}>
        <Text style={styles.amount}>{formatPaise(expense.amount, currency)}</Text>
        {onDeletePress ? (
          <Pressable
            onPress={() => onDeletePress(expense)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${expense.title}`}
            style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
          >
            <Ionicons name="trash-outline" size={15} color={Colors.danger} />
          </Pressable>
        ) : null}
      </View>
    </Pressable>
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
  cardPressed: {
    backgroundColor: Colors.elevatedSurface,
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
  rightCol: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  amount: {
    ...Typography.bodyMedium,
    fontWeight: '700',
    color: Colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    padding: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerMuted,
  },
  pressed: {
    opacity: 0.72,
  },
});
