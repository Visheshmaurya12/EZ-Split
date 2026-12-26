import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AmountDisplay } from '@/components/AmountDisplay';
import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SettlementCard } from '@/components/SettlementCard';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import {
  MOCK_BALANCE_OVERVIEW,
  MOCK_GROUPS,
  MOCK_SETTLEMENTS_BY_GROUP,
} from '@/data/mockData';

export function SettlementPlanScreen() {
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const [previewSettled, setPreviewSettled] = useState(false);

  const group = MOCK_GROUPS.find((g) => g.id === groupId) ?? MOCK_GROUPS[0];
  const currency = MOCK_BALANCE_OVERVIEW.currency;

  const transactions = useMemo(
    () => (previewSettled ? [] : MOCK_SETTLEMENTS_BY_GROUP[group.id] ?? []),
    [group.id, previewSettled]
  );

  const totalUnsettled = useMemo(
    () => transactions.reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Settlement Plan"
        subtitle="Here's how everyone can settle up."
        showBackButton
        rightElement={
          <Pressable
            onPress={() => setPreviewSettled((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel="Toggle settled empty state preview"
            style={({ pressed }) => [styles.togglePill, pressed && styles.pressed]}
          >
            <Text style={styles.toggleText}>
              {previewSettled ? 'Show Pending' : 'Preview Settled'}
            </Text>
          </Pressable>
        }
      />

      {/* Summary Banner */}
      <View style={styles.summaryCard}>
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>Total Unsettled</Text>
          <AmountDisplay
            amount={totalUnsettled}
            currency={currency}
            tone={totalUnsettled > 0 ? 'positive' : 'neutral'}
            size="large"
          />
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBlock}>
          <Text style={styles.statLabel}>Pending Transfers</Text>
          <Text style={styles.statCount}>{transactions.length}</Text>
        </View>
      </View>

      {/* Settlement List or Empty State */}
      {transactions.length === 0 ? (
        <EmptyState
          iconName="checkmark-done-circle-outline"
          title="Everyone is settled up!"
          description={`All balances in ${group.name} are cleared. No pending transfers remain.`}
          actionLabel={previewSettled ? 'Show Mock Transfers' : undefined}
          onActionPress={previewSettled ? () => setPreviewSettled(false) : undefined}
        />
      ) : (
        <View style={styles.listStack}>
          {transactions.map((transaction) => (
            <SettlementCard
              key={transaction.id}
              transaction={transaction}
              currency={currency}
            />
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  togglePill: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  toggleText: {
    ...Typography.label,
    color: Colors.primaryAccent,
  },
  pressed: {
    opacity: 0.78,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    marginBottom: Spacing.xl,
  },
  statBlock: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  statCount: {
    ...Typography.amountLarge,
    color: Colors.primaryText,
  },
  listStack: {
    gap: Spacing.md,
  },
});
