import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { EmptyState } from '@/components/EmptyState';
import { MemberAvatar } from '@/components/MemberAvatar';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import type { Member } from '@/types';
import { calculateGroupSummary } from '@/utils/calculations';
import { formatPaise } from '@/utils/formatCurrency';
import { getInitials } from '@/utils/id';

export function MembersScreen() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const { activeGroupId, getGroupById, addMember, removeMember } = useAppData();

  const targetId = typeof groupId === 'string' && groupId.length > 0 ? groupId : activeGroupId;
  const group = getGroupById(targetId);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [inputError, setInputError] = useState<string | undefined>();

  const summary = useMemo(
    () => (group ? calculateGroupSummary(group) : null),
    [group]
  );

  if (!group || !summary) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Members" showBackButton />
        <EmptyState
          iconName="alert-circle-outline"
          title="Group not found"
          description="Select a valid group to view member balances."
          actionLabel="Back to Groups"
          onActionPress={() => router.replace('/groups')}
        />
      </ScreenContainer>
    );
  }

  const hasExpenses = group.expenses.length > 0;

  const handleAddMember = () => {
    const result = addMember(group.id, newMemberName);
    if (!result.ok) {
      setInputError(result.error ?? 'Unable to add member.');
      return;
    }

    setNewMemberName('');
    setInputError(undefined);
    setShowAddForm(false);
  };

  const handleRemoveMember = (member: Member) => {
    if (hasExpenses) {
      Alert.alert(
        'Cannot Remove Member',
        'Removing a member is disabled once expenses are recorded because it would change historical expense shares.'
      );
      return;
    }

    Alert.alert('Remove Member', `Remove "${member.name}" from ${group.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          const result = removeMember(group.id, member.id);
          if (!result.ok) {
            Alert.alert('Cannot Remove Member', result.error ?? 'Action not allowed.');
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Member Balances"
        subtitle={`${group.name} • ${group.members.length} ${group.members.length === 1 ? 'member' : 'members'}`}
        showBackButton
        rightElement={
          <CustomButton
            label={showAddForm ? 'Close' : 'Add Member'}
            onPress={() => {
              setShowAddForm((prev) => !prev);
              setInputError(undefined);
            }}
            size="sm"
            variant={showAddForm ? 'secondary' : 'primary'}
            leftIcon={showAddForm ? 'close' : 'person-add-outline'}
          />
        }
      />

      {showAddForm ? (
        <View style={styles.addCard}>
          <CustomInput
            label="New Member Name"
            value={newMemberName}
            onChangeText={(text) => {
              setNewMemberName(text);
              if (inputError) {
                setInputError(undefined);
              }
            }}
            placeholder="e.g. Priya"
            leftIcon="person-outline"
            error={inputError}
            returnKeyType="done"
            onSubmitEditing={handleAddMember}
            accessibilityLabel="New member name"
          />
          <CustomButton
            label="Add to Group"
            onPress={handleAddMember}
            leftIcon="checkmark"
            fullWidth
          />
        </View>
      ) : null}

      {summary.memberDetails.length === 0 ? (
        <EmptyState
          iconName="people-outline"
          title="No members yet"
          description="Add friends to this group to split expenses."
          actionLabel="Add Member"
          onActionPress={() => setShowAddForm(true)}
        />
      ) : (
        <View style={styles.memberList}>
          {summary.memberDetails.map((detail, index) => {
            const isPositive = detail.balancePaise > 0;
            const isNegative = detail.balancePaise < 0;
            const statusColor = isPositive
              ? Colors.primaryAccent
              : isNegative
                ? Colors.danger
                : Colors.secondaryText;
            const statusLabel = isPositive
              ? 'Gets back'
              : isNegative
                ? 'Owes'
                : 'Settled';

            return (
              <View key={detail.member.id} style={styles.memberCard}>
                <View style={styles.cardTopRow}>
                  <MemberAvatar
                    initials={getInitials(detail.member.name)}
                    size="md"
                    highlighted={index === 0}
                  />

                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName} numberOfLines={1}>
                      {detail.member.name}
                    </Text>
                    <Text style={[styles.statusLabel, { color: statusColor }]}>
                      {statusLabel}: {formatPaise(Math.abs(detail.balancePaise))}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => handleRemoveMember(detail.member)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${detail.member.name}`}
                    style={({ pressed }) => [
                      styles.removeBtn,
                      hasExpenses && styles.removeBtnDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={17}
                      color={hasExpenses ? Colors.secondaryText : Colors.danger}
                    />
                  </Pressable>
                </View>

                <View style={styles.metricsRow}>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Contributed</Text>
                    <Text style={styles.metricValue}>
                      {formatPaise(detail.contributedPaise)}
                    </Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Equal Share</Text>
                    <Text style={styles.metricValue}>
                      {formatPaise(detail.sharePaise)}
                    </Text>
                  </View>
                  <View style={styles.metricDivider} />
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Net Balance</Text>
                    <Text style={[styles.metricValue, { color: statusColor }]}>
                      {isPositive ? '+' : isNegative ? '-' : ''}
                      {formatPaise(Math.abs(detail.balancePaise))}
                    </Text>
                  </View>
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
  addCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.primaryAccent,
    padding: Layout.cardPadding,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  memberList: {
    gap: Spacing.md,
  },
  memberCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    ...Typography.subtitle,
    fontSize: 16,
    color: Colors.primaryText,
  },
  statusLabel: {
    ...Typography.caption,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnDisabled: {
    backgroundColor: Colors.elevatedSurface,
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.75,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.elevatedSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.sm + 2,
  },
  metricBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 26,
    backgroundColor: Colors.border,
  },
  metricLabel: {
    ...Typography.label,
    fontSize: 10,
    fontWeight: '500',
    color: Colors.secondaryText,
  },
  metricValue: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
});
