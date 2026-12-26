import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { formatTimestampDate, getInitials } from '@/utils/id';

export function MembersScreen() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const { activeGroupId, getGroupById, addMember, removeMember } = useAppData();

  const targetId = typeof groupId === 'string' && groupId.length > 0 ? groupId : activeGroupId;
  const group = getGroupById(targetId);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [inputError, setInputError] = useState<string | undefined>();

  if (!group) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Members" showBackButton />
        <EmptyState
          iconName="alert-circle-outline"
          title="Group not found"
          description="Select a valid group to manage its members."
          actionLabel="Back to Groups"
          onActionPress={() => router.replace('/groups')}
        />
      </ScreenContainer>
    );
  }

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
    Alert.alert(
      'Remove Member',
      `Remove "${member.name}" from ${group.name}?`,
      [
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
      ]
    );
  };

  return (
    <ScreenContainer keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Members"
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

      {group.members.length === 0 ? (
        <EmptyState
          iconName="people-outline"
          title="No members yet"
          description="Add friends to this group to prepare for splitting expenses."
          actionLabel="Add Member"
          onActionPress={() => setShowAddForm(true)}
        />
      ) : (
        <View style={styles.memberList}>
          {group.members.map((member, index) => (
            <View key={member.id} style={styles.memberCard}>
              <MemberAvatar
                initials={getInitials(member.name)}
                size="md"
                highlighted={index === 0}
              />

              <View style={styles.memberInfo}>
                <Text style={styles.memberName} numberOfLines={1}>
                  {member.name}
                </Text>
                <Text style={styles.memberMeta} numberOfLines={1}>
                  Joined {formatTimestampDate(member.joinedAt)}
                </Text>
              </View>

              <Pressable
                onPress={() => handleRemoveMember(member)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${member.name}`}
                style={({ pressed }) => [styles.removeBtn, pressed && styles.removeBtnPressed]}
              >
                <Ionicons name="trash-outline" size={18} color={Colors.danger} />
              </Pressable>
            </View>
          ))}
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  memberMeta: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnPressed: {
    opacity: 0.75,
  },
});
