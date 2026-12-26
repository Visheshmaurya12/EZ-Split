import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { SettlementCard } from '@/components/SettlementCard';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import type { Settlement, SettlementSuggestion } from '@/types';
import { DEFAULT_CURRENCY, formatPaise } from '@/utils/formatCurrency';
import { formatTimestampDate } from '@/utils/id';
import { calculateSettlementSummary } from '@/utils/settlement';

export function SettlementPlanScreen() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const { activeGroupId, getGroupById, recordSettlement, undoSettlement } =
    useAppData();

  const targetId =
    typeof groupId === 'string' && groupId.length > 0 ? groupId : activeGroupId;
  const group = getGroupById(targetId);

  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const summary = useMemo(
    () => (group ? calculateSettlementSummary(group) : null),
    [group]
  );

  const memberNameById = useMemo(() => {
    const map: Record<string, string> = {};
    if (!group) {
      return map;
    }
    for (const member of group.members) {
      map[member.id] = member.name;
    }
    return map;
  }, [group]);

  const sortedHistory = useMemo(() => {
    if (!group) {
      return [];
    }
    return [...(group.settlements ?? [])].sort((a, b) => {
      if (b.createdAt !== a.createdAt) {
        return b.createdAt - a.createdAt;
      }
      return b.id.localeCompare(a.id);
    });
  }, [group]);

  if (!group || !summary) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Settlement Plan" showBackButton />
        <EmptyState
          iconName="alert-circle-outline"
          title="Group not found"
          description="Select a valid group to view its settlement plan."
          actionLabel="Back to Groups"
          onActionPress={() => router.replace('/groups')}
        />
      </ScreenContainer>
    );
  }

  const handleMarkAsPaid = (suggestion: SettlementSuggestion) => {
    if (submittingId) {
      return;
    }

    const fromName = memberNameById[suggestion.fromMemberId] ?? 'Unknown';
    const toName = memberNameById[suggestion.toMemberId] ?? 'Unknown';
    const formattedAmount = formatPaise(suggestion.amount, DEFAULT_CURRENCY);

    Alert.alert(
      'Confirm Completed Payment',
      `${fromName} → ${toName}\nAmount: ${formattedAmount}\n\nThis records a completed payment locally in EZ Split and updates outstanding balances. No bank or UPI transfer is initiated.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Payment',
          onPress: () => {
            setSubmittingId(suggestion.id);
            const result = recordSettlement(group.id, suggestion);
            setSubmittingId(null);

            if (!result.ok) {
              Alert.alert(
                'Plan Updated',
                result.error ?? 'This suggestion is no longer valid.'
              );
            }
          },
        },
      ]
    );
  };

  const handleUndoSettlement = (settlement: Settlement) => {
    const fromName = memberNameById[settlement.fromMemberId] ?? 'Unknown';
    const toName = memberNameById[settlement.toMemberId] ?? 'Unknown';
    const formattedAmount = formatPaise(settlement.amount, DEFAULT_CURRENCY);

    Alert.alert(
      'Undo Completed Payment',
      `Remove recorded payment "${fromName} → ${toName} (${formattedAmount})"?\n\nUndoing this record will restore the corresponding outstanding balances.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Undo Payment',
          style: 'destructive',
          onPress: () => {
            const result = undoSettlement(group.id, settlement.id);
            if (!result.ok) {
              Alert.alert('Error', result.error ?? 'Could not undo settlement.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Settlement Plan"
        subtitle="Here's how everyone can settle up."
        showBackButton
      />

      {/* Summary Grid */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryTopRow}>
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Total Outstanding</Text>
            <Text
              style={[
                styles.statPrimaryValue,
                {
                  color:
                    summary.totalOutstandingPaise > 0
                      ? Colors.primaryAccent
                      : Colors.primaryText,
                },
              ]}
            >
              {formatPaise(summary.totalOutstandingPaise, DEFAULT_CURRENCY)}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Suggested</Text>
            <Text style={styles.statValue}>{summary.suggestedTransactions.length}</Text>
          </View>
        </View>

        <View style={styles.summaryBottomRow}>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatLabel}>Completed Payments</Text>
            <Text style={styles.miniStatValue}>{summary.completedCount}</Text>
          </View>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatLabel}>Remaining Members</Text>
            <Text style={styles.miniStatValue}>{summary.remainingMembersCount}</Text>
          </View>
        </View>
      </View>

      {/* Suggested Payments */}
      <SectionHeader
        title="Suggested Payments"
        subtitle={
          summary.suggestedTransactions.length > 0
            ? `${summary.suggestedTransactions.length} ${summary.suggestedTransactions.length === 1 ? 'transfer' : 'transfers'} to settle`
            : 'All balances cleared'
        }
      />

      {summary.suggestedTransactions.length === 0 ? (
        <EmptyState
          iconName="checkmark-done-circle-outline"
          title="Everyone is settled up!"
          description={`All balances in ${group.name} are cleared. No suggested payments remain.`}
        />
      ) : (
        <View style={styles.listStack}>
          {summary.suggestedTransactions.map((suggestion) => (
            <SettlementCard
              key={suggestion.id}
              fromName={memberNameById[suggestion.fromMemberId] ?? 'Unknown'}
              toName={memberNameById[suggestion.toMemberId] ?? 'Unknown'}
              amountPaise={suggestion.amount}
              isSubmitting={submittingId === suggestion.id}
              onMarkAsPaid={() => handleMarkAsPaid(suggestion)}
            />
          ))}
        </View>
      )}

      {/* Settlement History */}
      <SectionHeader
        title="Settlement History"
        subtitle="Confirmed completed payments"
        style={styles.historyHeader}
      />

      {sortedHistory.length === 0 ? (
        <EmptyState
          iconName="time-outline"
          title="No payments completed yet."
          description="Completed settlements will appear here."
        />
      ) : (
        <View style={styles.listStack}>
          {sortedHistory.map((item) => {
            const fromName = memberNameById[item.fromMemberId] ?? 'Unknown';
            const toName = memberNameById[item.toMemberId] ?? 'Unknown';

            return (
              <View key={item.id} style={styles.historyCard}>
                <View style={styles.historyLeft}>
                  <View style={styles.historyTitleRow}>
                    <Text style={styles.historyNames} numberOfLines={1}>
                      {fromName} → {toName}
                    </Text>
                    <View style={styles.completedBadge}>
                      <Ionicons
                        name="checkmark"
                        size={11}
                        color={Colors.primaryAccent}
                      />
                      <Text style={styles.completedBadgeText}>Completed</Text>
                    </View>
                  </View>
                  <Text style={styles.historyDate}>
                    {formatTimestampDate(item.createdAt)}
                  </Text>
                </View>

                <View style={styles.historyRight}>
                  <Text style={styles.historyAmount}>
                    {formatPaise(item.amount, DEFAULT_CURRENCY)}
                  </Text>
                  <Pressable
                    onPress={() => handleUndoSettlement(item)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Undo payment from ${fromName} to ${toName}`}
                    style={({ pressed }) => [styles.undoBtn, pressed && styles.pressed]}
                  >
                    <Text style={styles.undoBtnText}>Undo</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statBlock: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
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
  statPrimaryValue: {
    ...Typography.amountLarge,
  },
  statValue: {
    ...Typography.amountLarge,
    color: Colors.primaryText,
  },
  summaryBottomRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  miniStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.elevatedSurface,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  miniStatLabel: {
    ...Typography.label,
    fontWeight: '500',
    color: Colors.secondaryText,
  },
  miniStatValue: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  listStack: {
    gap: Spacing.md,
  },
  historyHeader: {
    marginTop: Spacing.xl,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  historyLeft: {
    flex: 1,
    gap: 4,
  },
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  historyNames: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.accentMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  completedBadgeText: {
    ...Typography.label,
    fontSize: 10,
    color: Colors.primaryAccent,
  },
  historyDate: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  historyRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  historyAmount: {
    ...Typography.bodyMedium,
    fontWeight: '700',
    color: Colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
  undoBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerMuted,
  },
  undoBtnText: {
    ...Typography.label,
    fontSize: 11,
    color: Colors.danger,
  },
  pressed: {
    opacity: 0.72,
  },
});
