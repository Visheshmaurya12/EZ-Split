import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { EmptyState } from '@/components/EmptyState';
import { GroupCard } from '@/components/GroupCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Spacing } from '@/constants/layout';
import { useAppData } from '@/hooks/useAppData';
import type { Group } from '@/types';

export function GroupsScreen() {
  const router = useRouter();
  const { groups, activeGroupId, isLoading, setActiveGroup, deleteGroup } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const sorted = [...groups].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!query) {
      return sorted;
    }
    return sorted.filter((group) => group.name.toLowerCase().includes(query));
  }, [groups, searchQuery]);

  const handleCreateGroup = () => {
    router.push('/create-group');
  };

  const handleGroupPress = (group: Group) => {
    setActiveGroup(group.id);
    router.push({ pathname: '/group/[id]', params: { id: group.id } });
  };

  const confirmDeleteGroup = (group: Group) => {
    Alert.alert(
      'Delete Group',
      `Are you sure you want to delete "${group.name}"? This permanently removes its locally stored data from your device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteGroup(group.id),
        },
      ]
    );
  };

  const handleGroupOptions = (group: Group) => {
    Alert.alert(group.name, 'Choose an action', [
      {
        text: 'Open Group Details',
        onPress: () => handleGroupPress(group),
      },
      {
        text: 'Delete Group',
        style: 'destructive',
        onPress: () => confirmDeleteGroup(group),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <ScreenContainer scrollable={false} isLoading={isLoading} loadingText="Loading groups...">
      <AppHeader
        title="My Groups"
        subtitle="All your shared expenses in one place."
        rightElement={
          <CustomButton
            label="Create Group"
            onPress={handleCreateGroup}
            size="sm"
            leftIcon="add"
          />
        }
      />

      {groups.length > 0 ? (
        <View style={styles.searchBlock}>
          <CustomInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search groups..."
            leftIcon="search-outline"
            returnKeyType="search"
            accessibilityLabel="Search groups"
          />
        </View>
      ) : null}

      <FlatList
        data={filteredGroups}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <GroupCard
            group={item}
            isActive={item.id === activeGroupId}
            showMemberAvatars
            onPress={handleGroupPress}
            onOptionsPress={handleGroupOptions}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            iconName="people-outline"
            title={searchQuery.trim() ? 'No matching groups' : 'No groups yet'}
            description={
              searchQuery.trim()
                ? 'Try clearing your search query.'
                : 'Create your first group to start organizing members and shared expenses.'
            }
            actionLabel={searchQuery.trim() ? 'Clear Search' : 'Create Group'}
            onActionPress={
              searchQuery.trim() ? () => setSearchQuery('') : handleCreateGroup
            }
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchBlock: {
    marginBottom: Spacing.lg,
  },
  listContent: {
    paddingBottom: Layout.screenPaddingVertical,
    flexGrow: 1,
  },
  separator: {
    height: Spacing.md,
  },
});
