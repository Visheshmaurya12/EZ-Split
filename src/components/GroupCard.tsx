import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MemberAvatar } from '@/components/MemberAvatar';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode, Group } from '@/types';
import {
  calculateTotalExpenses,
  getUserBalanceInGroup,
} from '@/utils/calculations';
import { DEFAULT_CURRENCY, formatPaise } from '@/utils/formatCurrency';
import { formatTimestampDate, getInitials } from '@/utils/id';

export interface GroupCardProps {
  group: Group;
  currency?: CurrencyCode;
  isActive?: boolean;
  showMemberAvatars?: boolean;
  onPress: (group: Group) => void;
  onOptionsPress?: (group: Group) => void;
}

/**
 * Displays a persistent Group card with member info, total expenditure, and calculated user balance.
 */
export function GroupCard({
  group,
  currency = DEFAULT_CURRENCY,
  isActive = false,
  showMemberAvatars = false,
  onPress,
  onOptionsPress,
}: GroupCardProps) {
  const totalSpentPaise = calculateTotalExpenses(group.expenses);
  const userBalancePaise = getUserBalanceInGroup(group);

  const hasExpenses = group.expenses.length > 0;
  const isPositive = userBalancePaise > 0;
  const isNegative = userBalancePaise < 0;

  const balanceColor = !hasExpenses
    ? Colors.secondaryText
    : isPositive
      ? Colors.primaryAccent
      : isNegative
        ? Colors.danger
        : Colors.secondaryText;

  const balanceBg = !hasExpenses
    ? Colors.elevatedSurface
    : isPositive
      ? Colors.accentMuted
      : isNegative
        ? Colors.dangerMuted
        : Colors.elevatedSurface;

  const balanceText = !hasExpenses
    ? 'No expenses yet'
    : isPositive
      ? `You get ${formatPaise(userBalancePaise, currency)}`
      : isNegative
        ? `You owe ${formatPaise(Math.abs(userBalancePaise), currency)}`
        : 'Settled';

  const visibleMembers = group.members.slice(0, 4);
  const extraCount = Math.max(0, group.members.length - visibleMembers.length);

  return (
    <Pressable
      onPress={() => onPress(group)}
      accessibilityRole="button"
      accessibilityLabel={`${group.name}, ${group.members.length} members, ${balanceText}`}
      style={({ pressed }) => [
        styles.card,
        isActive && styles.cardActive,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
          <Ionicons name="people-outline" size={20} color={Colors.primaryAccent} />
        </View>

        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text style={styles.groupName} numberOfLines={1}>
              {group.name}
            </Text>
            {isActive ? (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.metaText} numberOfLines={1}>
            {group.members.length} {group.members.length === 1 ? 'member' : 'members'} •{' '}
            {group.expenses.length} {group.expenses.length === 1 ? 'expense' : 'expenses'} •{' '}
            {formatTimestampDate(group.createdAt)}
          </Text>
        </View>

        {onOptionsPress ? (
          <Pressable
            onPress={() => onOptionsPress(group)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Options for ${group.name}`}
            style={({ pressed }) => [styles.optionsBtn, pressed && styles.optionsBtnPressed]}
          >
            <Ionicons name="ellipsis-vertical" size={18} color={Colors.secondaryText} />
          </Pressable>
        ) : (
          <Ionicons name="chevron-forward" size={16} color={Colors.secondaryText} />
        )}
      </View>

      <View style={styles.bottomRow}>
        {showMemberAvatars && visibleMembers.length > 0 ? (
          <View style={styles.avatarStack}>
            {visibleMembers.map((member, index) => (
              <MemberAvatar
                key={member.id}
                initials={getInitials(member.name)}
                size="sm"
                highlighted={index === 0}
                style={index > 0 ? styles.stackedAvatar : undefined}
              />
            ))}
            {extraCount > 0 ? (
              <View style={styles.extraBadge}>
                <Text style={styles.extraBadgeText}>+{extraCount}</Text>
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={styles.totalSpentText}>
            Total {formatPaise(totalSpentPaise, currency)}
          </Text>
        )}

        <View style={[styles.balancePill, { backgroundColor: balanceBg }]}>
          <Text style={[styles.balanceText, { color: balanceColor }]} numberOfLines={1}>
            {balanceText}
          </Text>
        </View>
      </View>

      {showMemberAvatars ? (
        <View style={styles.expenditureFooter}>
          <Text style={styles.expenditureLabel}>Total group expenditure</Text>
          <Text style={styles.expenditureValue}>
            {formatPaise(totalSpentPaise, currency)}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  cardActive: {
    borderColor: Colors.primaryAccent,
  },
  cardPressed: {
    backgroundColor: Colors.elevatedSurface,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: Colors.accentMuted,
    borderColor: Colors.primaryAccent,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  groupName: {
    ...Typography.subtitle,
    fontSize: 16,
    color: Colors.primaryText,
    flexShrink: 1,
  },
  activeBadge: {
    backgroundColor: Colors.accentMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 1,
    borderRadius: Radius.full,
  },
  activeBadgeText: {
    ...Typography.label,
    fontSize: 10,
    color: Colors.primaryAccent,
  },
  metaText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  optionsBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsBtnPressed: {
    backgroundColor: Colors.elevatedSurface,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackedAvatar: {
    marginLeft: -8,
  },
  extraBadge: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  extraBadgeText: {
    ...Typography.label,
    fontSize: 10,
    color: Colors.secondaryText,
  },
  totalSpentText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  balancePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 1,
    borderRadius: Radius.full,
  },
  balanceText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  expenditureFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  expenditureLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  expenditureValue: {
    ...Typography.caption,
    color: Colors.primaryText,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
