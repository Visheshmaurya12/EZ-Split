import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AmountDisplay } from '@/components/AmountDisplay';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { ActivityItemData, CurrencyCode } from '@/types';
import { DEFAULT_CURRENCY } from '@/utils/formatCurrency';

export interface ActivityItemProps {
  activity: ActivityItemData;
  currency?: CurrencyCode;
  onPress?: (activity: ActivityItemData) => void;
}

/**
 * Displays a recent transaction item on the Home screen.
 */
export function ActivityItem({
  activity,
  currency = DEFAULT_CURRENCY,
  onPress,
}: ActivityItemProps) {
  return (
    <Pressable
      onPress={onPress ? () => onPress(activity) : undefined}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={({ pressed }) => [styles.row, pressed && onPress && styles.rowPressed]}
    >
      <View style={styles.iconBadge}>
        <Ionicons name="receipt-outline" size={16} color={Colors.primaryAccent} />
      </View>

      <View style={styles.infoBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {activity.expenseTitle}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {activity.groupName} • Paid by {activity.paidByName} • {activity.date}
        </Text>
      </View>

      <AmountDisplay amount={activity.amount} currency={currency} size="small" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  rowPressed: {
    backgroundColor: Colors.elevatedSurface,
  },
  iconBadge: {
    width: 36,
    height: 36,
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
});
