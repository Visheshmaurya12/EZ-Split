import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ActivityItem } from '@/components/ActivityItem';
import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { GroupCard } from '@/components/GroupCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { SummaryCard } from '@/components/SummaryCard';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import type { ActivityItemData, Group } from '@/types';
import { calculateOverallUserTotals } from '@/utils/calculations';
import { DEFAULT_CURRENCY } from '@/utils/formatCurrency';
import { formatTimestampDate } from '@/utils/id';

export function HomeScreen() {
  const router = useRouter();
  const { groups, activeGroupId, isLoading, storageError, setActiveGroup } = useAppData();

  const { totalYouOwePaise, totalYouGetPaise } = useMemo(
    () => calculateOverallUserTotals(groups),
    [groups]
  );

  const totalMembersCount = useMemo(
    () => groups.reduce((sum, group) => sum + group.members.length, 0),
    [groups]
  );

  const recentGroups = useMemo(
    () => [...groups].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4),
    [groups]
  );

  const recentExpenses = useMemo<ActivityItemData[]>(() => {
    const items: (ActivityItemData & { createdAt: number })[] = [];

    for (const group of groups) {
      const memberMap: Record<string, string> = {};
      for (const m of group.members) {
        memberMap[m.id] = m.name;
      }

      for (const expense of group.expenses) {
        items.push({
          id: expense.id,
          expenseTitle: expense.title,
          groupId: group.id,
          groupName: group.name,
          date: formatTimestampDate(expense.createdAt),
          amount: expense.amount / 100,
          paidByName: memberMap[expense.payerId] ?? 'Unknown',
          createdAt: expense.createdAt,
        });
      }
    }

    return items
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  }, [groups]);

  const handleNotificationPress = () => {
    Alert.alert(
      'Notifications',
      'You are all caught up. Expense reminders and settlement alerts will appear here in a future update.'
    );
  };

  const handleGroupPress = (group: Group) => {
    setActiveGroup(group.id);
    router.push({ pathname: '/group/[id]', params: { id: group.id } });
  };

  const handleExpenseActivityPress = (activity: ActivityItemData) => {
    setActiveGroup(activity.groupId);
    router.push({ pathname: '/group/[id]', params: { id: activity.groupId } });
  };

  return (
    <ScreenContainer isLoading={isLoading} loadingText="Restoring your groups...">
      {/* Brand + Greeting Header */}
      <AppHeader
        title="EZ Split"
        subtitle="Less Math. More Memories."
        showBrandMark
        rightElement={
          <Pressable
            onPress={handleNotificationPress}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            <Ionicons name="notifications-outline" size={20} color={Colors.primaryText} />
          </Pressable>
        }
      />

      <View style={styles.greetingBlock}>
        <Text style={styles.greetingTitle}>Hey, there!</Text>
        <Text style={styles.greetingSubtitle}>Here&apos;s your expense overview.</Text>
      </View>

      {storageError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={16} color={Colors.danger} />
          <Text style={styles.errorText}>{storageError}</Text>
        </View>
      ) : null}

      {/* Live Calculated Financial Summary Cards */}
      <View style={styles.summaryRow}>
        <SummaryCard
          label="Total You Owe"
          amount={totalYouOwePaise / 100}
          currency={DEFAULT_CURRENCY}
          tone={totalYouOwePaise > 0 ? 'negative' : 'neutral'}
          iconName="arrow-up-circle-outline"
          subtitle={
            totalYouOwePaise > 0 ? 'Across active groups' : 'No pending dues'
          }
        />
        <SummaryCard
          label="Total You Get"
          amount={totalYouGetPaise / 100}
          currency={DEFAULT_CURRENCY}
          tone={totalYouGetPaise > 0 ? 'positive' : 'neutral'}
          iconName="arrow-down-circle-outline"
          subtitle={
            totalYouGetPaise > 0 ? 'Across active groups' : 'All settled'
          }
        />
      </View>

      {/* Workspace Stats */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{groups.length}</Text>
          <Text style={styles.statLabel}>Active Groups</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalMembersCount}</Text>
          <Text style={styles.statLabel}>Total Members</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsRow}>
        <Pressable
          onPress={() => router.push('/create-group')}
          accessibilityRole="button"
          accessibilityLabel="Create Group"
          style={({ pressed }) => [styles.actionCardPrimary, pressed && styles.pressed]}
        >
          <View style={styles.actionIconDark}>
            <Ionicons name="add" size={20} color={Colors.primaryAccent} />
          </View>
          <View style={styles.actionTextBlock}>
            <Text style={styles.actionTitleDark}>Create Group</Text>
            <Text style={styles.actionSubDark}>Start a shared space</Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => router.navigate('/quick-split')}
          accessibilityRole="button"
          accessibilityLabel="Quick Split"
          style={({ pressed }) => [styles.actionCardSecondary, pressed && styles.pressed]}
        >
          <View style={styles.actionIconAccent}>
            <Ionicons name="calculator-outline" size={20} color={Colors.primaryAccent} />
          </View>
          <View style={styles.actionTextBlock}>
            <Text style={styles.actionTitleLight}>Quick Split</Text>
            <Text style={styles.actionSubLight}>Split a bill evenly</Text>
          </View>
        </Pressable>
      </View>

      {/* Recent Groups */}
      <SectionHeader
        title="Your Groups"
        subtitle={
          groups.length > 0
            ? `${groups.length} saved ${groups.length === 1 ? 'group' : 'groups'}`
            : 'No groups created yet'
        }
        actionLabel={groups.length > 0 ? 'See all' : undefined}
        onActionPress={groups.length > 0 ? () => router.navigate('/groups') : undefined}
      />

      {recentGroups.length === 0 ? (
        <EmptyState
          iconName="people-outline"
          title="No groups yet"
          description="Create your first group to start tracking shared expenses and balances."
          actionLabel="Create Group"
          onActionPress={() => router.push('/create-group')}
        />
      ) : (
        <View style={styles.listStack}>
          {recentGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              isActive={group.id === activeGroupId}
              onPress={handleGroupPress}
            />
          ))}
        </View>
      )}

      {/* Recent Expenses */}
      {recentExpenses.length > 0 ? (
        <>
          <SectionHeader
            title="Recent Expenses"
            subtitle="Latest saved transactions"
            style={styles.recentHeader}
          />
          <View style={styles.listStack}>
            {recentExpenses.map((activity) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                currency={DEFAULT_CURRENCY}
                onPress={handleExpenseActivityPress}
              />
            ))}
          </View>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  iconButton: {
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
    opacity: 0.82,
  },
  greetingBlock: {
    marginBottom: Spacing.lg,
    gap: 2,
  },
  greetingTitle: {
    ...Typography.title,
    color: Colors.primaryText,
  },
  greetingSubtitle: {
    ...Typography.body,
    color: Colors.secondaryText,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dangerMuted,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  errorText: {
    flex: 1,
    ...Typography.caption,
    color: Colors.danger,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  statValue: {
    ...Typography.amountMedium,
    color: Colors.primaryAccent,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionCardPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryAccent,
    borderRadius: Radius.lg,
    padding: Layout.cardPadding,
    gap: Spacing.sm,
    minHeight: 68,
  },
  actionCardSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.sm,
    minHeight: 68,
  },
  actionIconDark: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconAccent: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextBlock: {
    flex: 1,
    gap: 1,
  },
  actionTitleDark: {
    ...Typography.bodyMedium,
    fontWeight: '700',
    color: Colors.accentText,
  },
  actionSubDark: {
    ...Typography.label,
    fontWeight: '400',
    color: Colors.accentText,
    opacity: 0.78,
  },
  actionTitleLight: {
    ...Typography.bodyMedium,
    fontWeight: '700',
    color: Colors.primaryText,
  },
  actionSubLight: {
    ...Typography.label,
    fontWeight: '400',
    color: Colors.secondaryText,
  },
  listStack: {
    gap: Spacing.md,
  },
  recentHeader: {
    marginTop: Spacing.xl,
  },
});
