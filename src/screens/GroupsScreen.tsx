import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { EmptyState } from '@/components/EmptyState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';

interface HowItWorksStep {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    icon: 'people-outline',
    title: '1. Create a group',
    description: 'Organize shared expenses for trips, flatmates, or weekend plans.',
  },
  {
    icon: 'receipt-outline',
    title: '2. Log expenses',
    description: 'Record who paid and how each bill should be split among members.',
  },
  {
    icon: 'swap-horizontal-outline',
    title: '3. Simplify settlements',
    description: 'See net balances at a glance with minimal back-and-forth transfers.',
  },
];

export function GroupsScreen() {
  const handleCreateGroupPress = () => {
    Alert.alert(
      'Coming in Phase 2',
      'Group creation and expense tracking will be implemented in the next phase.'
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="My Groups"
        subtitle="Shared spaces for trips, flat bills, and events"
        rightElement={
          <CustomButton
            label="Create Group"
            onPress={handleCreateGroupPress}
            size="sm"
            leftIcon="add"
          />
        }
      />

      <EmptyState
        iconName="people-outline"
        title="Your groups will appear here"
        description="Start a group to keep track of shared bills and see who owes whom without spreadsheets."
        actionLabel="Create Group"
        onActionPress={handleCreateGroupPress}
        style={styles.emptyState}
      />

      <View style={styles.infoCard}>
        <Text style={styles.infoHeading}>How Groups Work</Text>
        <View style={styles.stepsList}>
          {HOW_IT_WORKS_STEPS.map((step) => (
            <View key={step.title} style={styles.stepRow}>
              <View style={styles.stepIcon}>
                <Ionicons name={step.icon} size={18} color={Colors.primaryAccent} />
              </View>
              <View style={styles.stepTextBlock}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    marginBottom: Spacing.xl,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  infoHeading: {
    ...Typography.subtitle,
    color: Colors.primaryText,
  },
  stepsList: {
    gap: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTextBlock: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  stepDescription: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
