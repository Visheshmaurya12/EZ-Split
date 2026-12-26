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
import { calculateSettlementSummary } from '@/utils/settlement';

function formatSignedPaise(paise: number): string {
  if (paise > 0) {
    return `+${formatPaise(paise)}`;
  }
  if (paise < 0) {
    return `-${formatPaise(Math.abs(paise))}`;
  }
  return formatPaise(0);
}

export function MembersScreen() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const { activeGroupId, getGroupById, addMember, removeMember } = useAppData();

  const targetId =
    typeof groupId === 'string' && groupId.length > 0 ? groupId : activeGroupId;
  const group = getGroupById(targetId);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [inputError, setInputError] = useState<string | undefined>();

  const summary = useMemo(
    () => (group ? calculateGroupSummary(group) : null),
    [group]
  );

  const settlementSummary = useMemo(
    () => (group ? calculateSettlementSummary(group) : null),
    [group]
  );

  if (!group || !summary || !settlementSummary) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Member Balances" showBackButton />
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

  const membershipLocked =
    group.expenses.length > 0 || (group.settlements?.length ?? 0) > 0;

  const handleToggleAddForm = () => {
    if (membershipLocked) {
      Alert.alert(
        'Membership Locked',
        'New members cannot be added after expenses or settlements have been recorded, because equal expense shares would change.'
      );
      return;
    }
    setShowAddForm((prev) => !prev);
    setInputError(undefined);
  };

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
    if (membershipLocked) {
      Alert.alert(
        'Membership Locked',
        'Members cannot be removed once expenses or settlements are recorded, as this would alter historical shares and balances.'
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
            onPress={handleToggleAddForm}
            size="sm"
            variant={membershipLocked || showAddForm ? 'secondary' : 'primary'}
            leftIcon={
              membershipLocked
                ? 'lock-closed-outline'
                : showAddForm
                  ? 'close'
                  : 'person-add-outline'
            }
          />
        }
      />

      {showAddForm && !membershipLocked ? (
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
          onActionPress={handleToggleAddForm}
        />
      ) : (
        <View style={styles.memberList}>
          {summary.memberDetails.map((detail, index) => {
            const memberId = detail.member.id;
            const originalBalance = detail.balancePaise;
            const made = settlementSummary.paymentsMade[memberId] ?? 0;
            const received = settlementSummary.paymentsReceived[memberId] ?? 0;
            const outstanding =
              settlementSummary.outstandingBalances[memberId] ?? originalBalance;

            const isPositive = outstanding > 0;
            const isNegative = outstanding < 0;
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
              <View key={memberId} style={styles.memberCard}>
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
                      {statusLabel}: {formatPaise(Math.abs(outstanding))}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => handleRemoveMember(detail.member)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${detail.member.name}`}
                    style={({ pressed }) => [
                      styles.removeBtn,
                      membershipLocked && styles.removeBtnDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={membershipLocked ? 'lock-closed-outline' : 'trash-outline'}
                      size={16}
                      color={membershipLocked ? Colors.secondaryText : Colors.danger}
                    />
                  </Pressable>
                </View>

                {/* Expense & Settlement Breakdown */}
                <View style={styles.metricsGrid}>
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
                      <Text style={styles.metricLabel}>Original</Text>
                      <Text style={styles.metricValue}>
                        {formatSignedPaise(originalBalance)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metricsHorizontalDivider} />

                  <View style={styles.metricsRow}>
                    <View style={styles.metricBox}>
                      <Text style={styles.metricLabel}>Paid Back</Text>
                      <Text style={styles.metricValue}>{formatPaise(made)}</Text>
                    </View>
                    <View style={styles.metricDivider} />
                    <View style={styles.metricBox}>
                      <Text style={styles.metricLabel}>Received</Text>
                      <Text style={styles.metricValue}>{formatPaise(received)}</Text>
                    </View>
                    <View style={styles.metricDivider} />
                    <View style={styles.metricBox}>
                      <Text style={styles.metricLabel}>Outstanding</Text>
                      <Text style={[styles.metricValue, { color: statusColor }]}>
                        {formatSignedPaise(outstanding)}
                      </Text>
                    </View>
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
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.75,
  },
  metricsGrid: {
    backgroundColor: Colors.elevatedSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
  },
  metricsHorizontalDivider: {
    height: 1,
    backgroundColor: Colors.border,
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
