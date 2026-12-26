import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { EmptyState } from '@/components/EmptyState';
import { ExpenseCard } from '@/components/ExpenseCard';
import { MemberAvatar } from '@/components/MemberAvatar';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import type { Expense } from '@/types';
import { calculateGroupSummary } from '@/utils/calculations';
import { DEFAULT_CURRENCY, formatPaise } from '@/utils/formatCurrency';
import { formatTimestampDate, getInitials } from '@/utils/id';
import { calculateSettlementSummary } from '@/utils/settlement';

export function GroupDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
    activeGroupId,
    isLoading,
    getGroupById,
    setActiveGroup,
    updateGroupName,
    deleteGroup,
    deleteExpense,
  } = useAppData();

  const targetId = typeof id === 'string' && id.length > 0 ? id : activeGroupId;
  const group = getGroupById(targetId);

  const [menuVisible, setMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editError, setEditError] = useState<string | undefined>();

  useEffect(() => {
    if (group && group.id !== activeGroupId) {
      setActiveGroup(group.id);
    }
  }, [group, activeGroupId, setActiveGroup]);

  const summary = useMemo(
    () => (group ? calculateGroupSummary(group) : null),
    [group]
  );

  const settlementSummary = useMemo(
    () => (group ? calculateSettlementSummary(group) : null),
    [group]
  );

  const sortedExpenses = useMemo(() => {
    if (!group) {
      return [];
    }
    return [...group.expenses].sort((a, b) => {
      if (b.createdAt !== a.createdAt) {
        return b.createdAt - a.createdAt;
      }
      return b.id.localeCompare(a.id);
    });
  }, [group]);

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

  if (!isLoading && !group) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Group Details" showBackButton />
        <EmptyState
          iconName="alert-circle-outline"
          title="Group not found"
          description="This group may have been deleted or is no longer available."
          actionLabel="Back to Groups"
          onActionPress={() => router.replace('/groups')}
        />
      </ScreenContainer>
    );
  }

  if (!group || !summary || !settlementSummary) {
    return (
      <ScreenContainer
        isLoading
        loadingText="Loading group details..."
        edges={['top', 'bottom', 'left', 'right']}
      >
        <View />
      </ScreenContainer>
    );
  }

  const openEditModal = () => {
    setMenuVisible(false);
    setEditedName(group.name);
    setEditError(undefined);
    setEditModalVisible(true);
  };

  const handleSaveGroupName = () => {
    const result = updateGroupName(group.id, editedName);
    if (!result.ok) {
      setEditError(result.error ?? 'Invalid group name.');
      return;
    }
    setEditModalVisible(false);
  };

  const handleDeleteGroup = () => {
    setMenuVisible(false);
    Alert.alert(
      'Delete Group',
      `Are you sure you want to delete "${group.name}"? This permanently removes its locally stored data.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteGroup(group.id);
            router.replace('/groups');
          },
        },
      ]
    );
  };

  const handleEditExpense = (expense: Expense) => {
    router.push({
      pathname: '/add-expense',
      params: { groupId: group.id, expenseId: expense.id },
    });
  };

  const handleDeleteExpense = (expense: Expense) => {
    Alert.alert(
      'Delete Expense',
      `Delete "${expense.title}" (${formatPaise(expense.amount, DEFAULT_CURRENCY)})? Deleting this expense will update group balances.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const res = deleteExpense(group.id, expense.id);
            if (!res.ok) {
              Alert.alert('Error', res.error ?? 'Could not delete expense.');
            }
          },
        },
      ]
    );
  };

  const navigateTo = (pathname: '/add-expense' | '/members' | '/settlement-plan') => {
    setMenuVisible(false);
    router.push({ pathname, params: { groupId: group.id } });
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={group.name}
        subtitle={`Created ${formatTimestampDate(group.createdAt)}`}
        showBackButton
        rightElement={
          <Pressable
            onPress={() => setMenuVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Group options"
            style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={Colors.primaryText} />
          </Pressable>
        }
      />

      {/* Group Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Total Spent</Text>
          <Text style={styles.summaryAmount} numberOfLines={1} adjustsFontSizeToFit>
            {formatPaise(summary.totalExpensesPaise, DEFAULT_CURRENCY)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Settled</Text>
          <Text style={styles.summaryCount} numberOfLines={1} adjustsFontSizeToFit>
            {formatPaise(settlementSummary.completedSettlementPaise, DEFAULT_CURRENCY)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Remaining</Text>
          <Text style={styles.summaryAmount} numberOfLines={1} adjustsFontSizeToFit>
            {formatPaise(settlementSummary.totalOutstandingPaise, DEFAULT_CURRENCY)}
          </Text>
        </View>
      </View>

      {/* Primary Actions */}
      <View style={styles.actionsGrid}>
        <View style={styles.secondaryActionsRow}>
          <CustomButton
            label="Add Expense"
            onPress={() =>
              router.push({ pathname: '/add-expense', params: { groupId: group.id } })
            }
            leftIcon="add-circle-outline"
            style={styles.halfButton}
          />
          <CustomButton
            label="View Settlement Plan"
            onPress={() =>
              router.push({ pathname: '/settlement-plan', params: { groupId: group.id } })
            }
            variant="secondary"
            leftIcon="swap-horizontal-outline"
            style={styles.halfButton}
          />
        </View>
        <View style={styles.secondaryActionsRow}>
          <CustomButton
            label="Member Balances"
            onPress={() =>
              router.push({ pathname: '/members', params: { groupId: group.id } })
            }
            variant="secondary"
            leftIcon="people-outline"
            style={styles.halfButton}
          />
          <CustomButton
            label="Edit Name"
            onPress={openEditModal}
            variant="secondary"
            leftIcon="create-outline"
            style={styles.halfButton}
          />
        </View>
      </View>

      {/* Member Overview */}
      <SectionHeader
        title="Member Overview"
        subtitle="Outstanding vs original expense balance"
        actionLabel="Details"
        onActionPress={() =>
          router.push({ pathname: '/members', params: { groupId: group.id } })
        }
      />
      <View style={styles.memberOverviewList}>
        {summary.memberDetails.map((detail, index) => {
          const originalPaise = detail.balancePaise;
          const outstandingPaise =
            settlementSummary.outstandingBalances[detail.member.id] ?? originalPaise;
          const isPositive = outstandingPaise > 0;
          const isNegative = outstandingPaise < 0;
          const statusLabel = isPositive
            ? 'Gets back'
            : isNegative
              ? 'Owes'
              : 'Settled';
          const statusColor = isPositive
            ? Colors.primaryAccent
            : isNegative
              ? Colors.danger
              : Colors.secondaryText;

          return (
            <View key={detail.member.id} style={styles.memberRow}>
              <MemberAvatar
                initials={getInitials(detail.member.name)}
                size="sm"
                highlighted={index === 0}
              />
              <View style={styles.memberRowInfo}>
                <Text style={styles.memberRowName} numberOfLines={1}>
                  {detail.member.name}
                </Text>
                <Text style={styles.memberRowMeta} numberOfLines={1}>
                  Original: {originalPaise > 0 ? '+' : originalPaise < 0 ? '-' : ''}
                  {formatPaise(Math.abs(originalPaise))} • Paid {formatPaise(detail.contributedPaise)}
                </Text>
              </View>
              <View style={styles.memberRowRight}>
                <Text style={[styles.memberRowStatus, { color: statusColor }]}>
                  {statusLabel}
                </Text>
                <Text style={[styles.memberRowBalance, { color: statusColor }]}>
                  {formatPaise(Math.abs(outstandingPaise))}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Expense History */}
      <SectionHeader
        title="Expense History"
        subtitle={
          sortedExpenses.length > 0
            ? 'Tap an expense to edit'
            : 'No recorded transactions yet'
        }
        style={styles.historyHeader}
      />
      {sortedExpenses.length === 0 ? (
        <EmptyState
          iconName="receipt-outline"
          title="No expenses yet."
          description="Start tracking your shared expenses by adding your first expense."
          actionLabel="Add Expense"
          onActionPress={() =>
            router.push({ pathname: '/add-expense', params: { groupId: group.id } })
          }
        />
      ) : (
        <View style={styles.expenseList}>
          {sortedExpenses.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              payerName={memberNameById[expense.payerId] ?? 'Unknown'}
              onPress={handleEditExpense}
              onDeletePress={handleDeleteExpense}
            />
          ))}
        </View>
      )}

      {/* Group Options Modal */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuVisible(false)}>
          <Pressable style={styles.modalSheet} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{group.name}</Text>

            <Pressable
              onPress={openEditModal}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <Ionicons name="create-outline" size={20} color={Colors.primaryAccent} />
              <Text style={styles.modalOptionText}>Edit Group Name</Text>
            </Pressable>

            <Pressable
              onPress={() => navigateTo('/settlement-plan')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <Ionicons name="swap-horizontal-outline" size={20} color={Colors.primaryAccent} />
              <Text style={styles.modalOptionText}>View Settlement Plan</Text>
            </Pressable>

            <Pressable
              onPress={() => navigateTo('/members')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <Ionicons name="people-outline" size={20} color={Colors.primaryText} />
              <Text style={styles.modalOptionText}>Member Balances & Management</Text>
            </Pressable>

            <Pressable
              onPress={() => navigateTo('/add-expense')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <Ionicons name="add-circle-outline" size={20} color={Colors.primaryText} />
              <Text style={styles.modalOptionText}>Add Expense</Text>
            </Pressable>

            <Pressable
              onPress={handleDeleteGroup}
              style={({ pressed }) => [
                styles.modalOption,
                styles.modalOptionDanger,
                pressed && styles.modalOptionPressed,
              ]}
            >
              <Ionicons name="trash-outline" size={20} color={Colors.danger} />
              <Text style={[styles.modalOptionText, styles.dangerText]}>Delete Group</Text>
            </Pressable>

            <CustomButton
              label="Close"
              onPress={() => setMenuVisible(false)}
              variant="secondary"
              fullWidth
              style={styles.modalCloseBtn}
            />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Edit Group Name Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setEditModalVisible(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Edit Group Name</Text>

            <CustomInput
              label="Group Name"
              value={editedName}
              onChangeText={(text) => {
                setEditedName(text);
                if (editError) {
                  setEditError(undefined);
                }
              }}
              placeholder="Enter group name"
              error={editError}
              returnKeyType="done"
              onSubmitEditing={handleSaveGroupName}
              accessibilityLabel="Edit group name"
            />

            <View style={styles.editActions}>
              <CustomButton
                label="Save Changes"
                onPress={handleSaveGroupName}
                fullWidth
              />
              <CustomButton
                label="Cancel"
                onPress={() => setEditModalVisible(false)}
                variant="outline"
                fullWidth
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    width: TouchTarget.iconButtonSize,
    height: TouchTarget.iconButtonSize,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingVertical: Layout.cardPadding,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  summaryStat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
  },
  summaryLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  summaryAmount: {
    ...Typography.amountMedium,
    color: Colors.primaryAccent,
  },
  summaryCount: {
    ...Typography.amountMedium,
    color: Colors.primaryText,
  },
  actionsGrid: {
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfButton: {
    flex: 1,
  },
  memberOverviewList: {
    gap: Spacing.sm,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  memberRowInfo: {
    flex: 1,
    gap: 2,
  },
  memberRowName: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  memberRowMeta: {
    ...Typography.caption,
    color: Colors.secondaryText,
    fontVariant: ['tabular-nums'],
  },
  memberRowRight: {
    alignItems: 'flex-end',
    gap: 1,
  },
  memberRowStatus: {
    ...Typography.label,
    fontSize: 10,
  },
  memberRowBalance: {
    ...Typography.caption,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  historyHeader: {
    marginTop: Spacing.xl,
  },
  expenseList: {
    gap: Spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.xs,
  },
  modalTitle: {
    ...Typography.subtitle,
    color: Colors.primaryText,
    marginBottom: Spacing.xs,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.elevatedSurface,
  },
  modalOptionDanger: {
    backgroundColor: Colors.dangerMuted,
  },
  modalOptionPressed: {
    opacity: 0.78,
  },
  modalOptionText: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  dangerText: {
    color: Colors.danger,
  },
  modalCloseBtn: {
    marginTop: Spacing.sm,
  },
  editActions: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
