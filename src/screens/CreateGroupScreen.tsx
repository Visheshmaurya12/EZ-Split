import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { MemberChip } from '@/components/MemberChip';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import { normalizeName } from '@/utils/id';

export function CreateGroupScreen() {
  const router = useRouter();
  const { createGroup } = useAppData();

  const [groupName, setGroupName] = useState('');
  const [memberInput, setMemberInput] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  const [nameError, setNameError] = useState<string | undefined>();
  const [memberError, setMemberError] = useState<string | undefined>();

  const handleAddMember = () => {
    const trimmed = memberInput.trim();
    if (!trimmed) {
      setMemberError('Enter a member name before adding.');
      return;
    }

    const normalized = normalizeName(trimmed);
    const exists = members.some((m) => normalizeName(m) === normalized);
    if (exists) {
      setMemberError(`${trimmed} is already added.`);
      return;
    }

    setMembers((prev) => [...prev, trimmed]);
    setMemberInput('');
    setMemberError(undefined);
  };

  const handleRemoveMember = (nameToRemove: string) => {
    setMembers((prev) => prev.filter((name) => name !== nameToRemove));
    setMemberError(undefined);
  };

  const handleCreateGroup = () => {
    Keyboard.dismiss();

    let hasClientError = false;
    if (!groupName.trim()) {
      setNameError('Group name is required.');
      hasClientError = true;
    } else if (groupName.trim().length < 2) {
      setNameError('Group name must be at least 2 characters.');
      hasClientError = true;
    }

    if (members.length === 0) {
      setMemberError('Add at least 1 member to create a group.');
      hasClientError = true;
    }

    if (hasClientError) {
      return;
    }

    const result = createGroup(groupName, members);
    if (!result.ok || !result.data) {
      setMemberError(result.error ?? 'Could not create group.');
      return;
    }

    router.replace({
      pathname: '/group/[id]',
      params: { id: result.data.id },
    });
  };

  return (
    <ScreenContainer keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Create Group"
        subtitle="Set up a shared space for expenses"
        showBackButton
      />

      <View style={styles.card}>
        <CustomInput
          label="Group Name"
          value={groupName}
          onChangeText={(text) => {
            setGroupName(text);
            if (nameError) {
              setNameError(undefined);
            }
          }}
          placeholder="e.g. Goa Trip"
          leftIcon="people-outline"
          error={nameError}
          returnKeyType="next"
          accessibilityLabel="Group name"
        />

        <View style={styles.memberSection}>
          <View style={styles.memberHeader}>
            <Text style={styles.sectionLabel}>Members</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{members.length} added</Text>
            </View>
          </View>

          <View style={styles.addRow}>
            <CustomInput
              value={memberInput}
              onChangeText={(text) => {
                setMemberInput(text);
                if (memberError) {
                  setMemberError(undefined);
                }
              }}
              placeholder="Enter member name (e.g. You, Aarav)"
              leftIcon="person-add-outline"
              returnKeyType="done"
              onSubmitEditing={handleAddMember}
              containerStyle={styles.addInput}
              accessibilityLabel="Member name"
            />
            <CustomButton
              label="Add"
              onPress={handleAddMember}
              variant="secondary"
            />
          </View>

          {memberError ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle-outline" size={15} color={Colors.danger} />
              <Text style={styles.errorText}>{memberError}</Text>
            </View>
          ) : null}

          {members.length > 0 ? (
            <View style={styles.chipsWrap}>
              {members.map((member) => (
                <MemberChip
                  key={member}
                  name={member}
                  onRemove={() => handleRemoveMember(member)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>
              No members added yet. Add members to include in this group.
            </Text>
          )}
        </View>
      </View>

      <View style={styles.footerActions}>
        <CustomButton
          label="Create Group"
          onPress={handleCreateGroup}
          leftIcon="checkmark-circle-outline"
          fullWidth
        />
        <CustomButton
          label="Cancel"
          onPress={() => router.back()}
          variant="outline"
          fullWidth
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  memberSection: {
    gap: Spacing.sm,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
    textTransform: 'uppercase',
  },
  countBadge: {
    backgroundColor: Colors.accentMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  countBadgeText: {
    ...Typography.label,
    color: Colors.primaryAccent,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  addInput: {
    flex: 1,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.danger,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  emptyText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  footerActions: {
    gap: Spacing.sm,
  },
});
