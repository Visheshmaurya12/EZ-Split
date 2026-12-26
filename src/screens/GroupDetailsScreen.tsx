import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AmountDisplay } from '@/components/AmountDisplay';
import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { EmptyState } from '@/components/EmptyState';
import { MemberAvatar } from '@/components/MemberAvatar';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import { DEFAULT_CURRENCY } from '@/utils/formatCurrency';
import { formatTimestampDate, getInitials } from '@/utils/id';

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

  if (!group) {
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

  const totalSpentPaise = group.expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalSpent = totalSpentPaise / 100;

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

  const navigateTo = (
    pathname: '/add-expense' | '/members' | '/settlement-plan'
  ) => {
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
          <Text style={styles.summaryLabel}>Members</Text>
          <Text style={styles.summaryCount}>{group.members.length}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <Text style={styles.summaryCount}>{group.expenses.length}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryStat}>
          <Text style={styles.summaryLabel}>Total Spent</Text>
          <AmountDisplay
            amount={totalSpent}
            currency={DEFAULT_CURRENCY}
            size="medium"
          />
        </View>
      </View>

      {/* Primary Actions */}
      <View style={styles.actionsGrid}>
        <CustomButton
          label="Add Expense"
          onPress={() =>
            router.push({ pathname: '/add-expense', params: { groupId: group.id } })
          }
          leftIcon="add-circle-outline"
          fullWidth
        />
        <View style={styles.secondaryActionsRow}>
          <CustomButton
            label="Manage Members"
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

      {/* Members Section */}
      <SectionHeader
        title="Members"
        subtitle={`${group.members.length} ${group.members.length === 1 ? 'member' : 'members'}`}
        actionLabel="Manage"
        onActionPress={() =>
          router.push({ pathname: '/members', params: { groupId: group.id } })
        }
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.membersStrip}
      >
        {group.members.map((member, index) => (
          <View key={member.id} style={styles.memberMiniCard}>
            <MemberAvatar
              initials={getInitials(member.name)}
              size="md"
              highlighted={index === 0}
            />
            <Text style={styles.memberMiniName} numberOfLines={1}>
              {member.name}
            </Text>
            <Text style={styles.memberMiniDate} numberOfLines={1}>
              {formatTimestampDate(member.joinedAt)}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Expenses Section (Phase 4) */}
      <SectionHeader
        title="Expenses"
        subtitle="Phase 4 will enable expense tracking"
        style={styles.historyHeader}
      />
      <EmptyState
        iconName="receipt-outline"
        title="No expenses yet."
        description="Expense logging, split calculations, and settlement plans will be enabled in Phase 4."
        actionLabel="Preview Add Expense"
        onActionPress={() =>
          router.push({ pathname: '/add-expense', params: { groupId: group.id } })
        }
      />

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
              onPress={() => navigateTo('/members')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <Ionicons name="people-outline" size={20} color={Colors.primaryText} />
              <Text style={styles.modalOptionText}>Add / Remove Members</Text>
            </Pressable>

            <Pressable
              onPress={() => navigateTo('/add-expense')}
              style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}
            >
              <Ionicons name="add-circle-outline" size={20} color={Colors.primaryText} />
              <Text style={styles.modalOptionText}>Add Expense (Phase 4 Preview)</Text>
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
  membersStrip: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  memberMiniCard: {
    width: 112,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  memberMiniName: {
    ...Typography.caption,
    color: Colors.primaryText,
    fontWeight: '600',
  },
  memberMiniDate: {
    ...Typography.label,
    fontSize: 10,
    fontWeight: '400',
    color: Colors.secondaryText,
  },
  historyHeader: {
    marginTop: Spacing.xl,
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
