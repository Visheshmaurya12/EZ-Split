import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { EmptyState } from '@/components/EmptyState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SummaryCard } from '@/components/SummaryCard';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { MOCK_BALANCE_OVERVIEW, MOCK_GROUPS } from '@/data/mockData';
import type { GroupSummary } from '@/types';
import { formatCurrency } from '@/utils/formatCurrency';

export function HomeScreen() {
  const router = useRouter();
  const [showPreviewData, setShowPreviewData] = useState(true);

  const groups: GroupSummary[] = showPreviewData ? MOCK_GROUPS : [];
  const balance = showPreviewData
    ? MOCK_BALANCE_OVERVIEW
    : { totalYouOwe: 0, totalYouGet: 0, currency: MOCK_BALANCE_OVERVIEW.currency };

  const handleNewGroupPress = () => {
    router.navigate('/groups');
  };

  const handleGroupCardPress = (group: GroupSummary) => {
    Alert.alert(
      group.name,
      'Group expense details and settlement tracking will be available in upcoming phases.'
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="EZ Split"
        subtitle="Less Math. More Memories."
        showBrandMark
        rightElement={
          <Pressable
            onPress={() => setShowPreviewData((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel="Toggle sample preview data"
            style={({ pressed }) => [styles.previewPill, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.previewDot,
                { backgroundColor: showPreviewData ? Colors.primaryAccent : Colors.secondaryText },
              ]}
            />
            <Text style={styles.previewPillText}>
              {showPreviewData ? 'Preview' : 'Empty'}
            </Text>
          </Pressable>
        }
      />

      {/* Balance Overview */}
      <View style={styles.summaryRow}>
        <SummaryCard
          label="Total You Owe"
          amount={balance.totalYouOwe}
          currency={balance.currency}
          tone={balance.totalYouOwe > 0 ? 'negative' : 'neutral'}
          iconName="arrow-up-circle-outline"
          subtitle={showPreviewData ? 'Sample preview' : 'No pending dues'}
        />
        <SummaryCard
          label="Total You Get"
          amount={balance.totalYouGet}
          currency={balance.currency}
          tone={balance.totalYouGet > 0 ? 'positive' : 'neutral'}
          iconName="arrow-down-circle-outline"
          subtitle={showPreviewData ? 'Sample preview' : 'All settled'}
        />
      </View>

      {/* My Groups Section */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleBlock}>
          <Text style={styles.sectionTitle}>My Groups</Text>
          <Text style={styles.sectionCaption}>
            {groups.length > 0 ? `${groups.length} sample groups` : 'No active groups'}
          </Text>
        </View>
        <CustomButton
          label="New Group"
          onPress={handleNewGroupPress}
          size="sm"
          leftIcon="add"
        />
      </View>

      {groups.length === 0 ? (
        <EmptyState
          iconName="people-outline"
          title="No groups yet"
          description="Create a group to split trips, flat bills, or dinners with friends."
          actionLabel="Explore Groups"
          onActionPress={handleNewGroupPress}
        />
      ) : (
        <View style={styles.groupList}>
          {groups.map((group) => {
            const isPositive = group.userBalance > 0;
            const isNegative = group.userBalance < 0;
            const balanceColor = isPositive
              ? Colors.primaryAccent
              : isNegative
                ? Colors.danger
                : Colors.secondaryText;

            const balanceLabel = isPositive
              ? `You get ${formatCurrency(group.userBalance, balance.currency)}`
              : isNegative
                ? `You owe ${formatCurrency(Math.abs(group.userBalance), balance.currency)}`
                : 'Settled';

            return (
              <Pressable
                key={group.id}
                onPress={() => handleGroupCardPress(group)}
                accessibilityRole="button"
                accessibilityLabel={`${group.name}, ${balanceLabel}`}
                style={({ pressed }) => [styles.groupCard, pressed && styles.groupCardPressed]}
              >
                <View style={styles.groupIcon}>
                  <Ionicons
                    name={group.iconName as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={Colors.primaryAccent}
                  />
                </View>

                <View style={styles.groupInfo}>
                  <Text style={styles.groupName} numberOfLines={1}>
                    {group.name}
                  </Text>
                  <Text style={styles.groupMeta} numberOfLines={1}>
                    {group.memberCount} members • {group.lastActivity}
                  </Text>
                </View>

                <View style={styles.groupRight}>
                  <Text style={[styles.groupBalance, { color: balanceColor }]} numberOfLines={1}>
                    {balanceLabel}
                  </Text>
                  <Text style={styles.groupTotal} numberOfLines={1}>
                    Total {formatCurrency(group.totalSpent, balance.currency)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  previewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  previewDot: {
    width: 7,
    height: 7,
    borderRadius: Radius.full,
  },
  previewPillText: {
    ...Typography.label,
    color: Colors.secondaryText,
  },
  pressed: {
    opacity: 0.75,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  sectionTitleBlock: {
    gap: 2,
  },
  sectionTitle: {
    ...Typography.subtitle,
    color: Colors.primaryText,
  },
  sectionCaption: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  groupList: {
    gap: Spacing.md,
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  groupCardPressed: {
    backgroundColor: Colors.elevatedSurface,
  },
  groupIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupInfo: {
    flex: 1,
    gap: 2,
  },
  groupName: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  groupMeta: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  groupRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  groupBalance: {
    ...Typography.caption,
    fontWeight: '600',
  },
  groupTotal: {
    ...Typography.label,
    color: Colors.secondaryText,
    fontWeight: '400',
  },
});
