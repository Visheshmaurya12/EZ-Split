import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES } from '@/utils/formatCurrency';
import { useAppData } from '@/hooks/useAppData';

interface SettingsRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  danger?: boolean;
}

function SettingsRow({
  icon,
  title,
  subtitle,
  value,
  onPress,
  rightComponent,
  danger = false,
}: SettingsRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={({ pressed }) => [styles.row, pressed && onPress && styles.rowPressed]}
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons
          name={icon}
          size={18}
          color={danger ? Colors.danger : Colors.primaryAccent}
        />
      </View>

      <View style={styles.rowTextBlock}>
        <Text style={[styles.rowTitle, danger && styles.rowTitleDanger]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>

      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {rightComponent}
      {onPress && !rightComponent ? (
        <Ionicons name="chevron-forward" size={16} color={Colors.secondaryText} />
      ) : null}
    </Pressable>
  );
}

export function ProfileScreen() {
  const { groups, clearAllData } = useAppData();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const defaultCurrency = SUPPORTED_CURRENCIES[DEFAULT_CURRENCY];

  const handleCurrencyPress = () => {
    Alert.alert(
      'Default Currency',
      `Set to ${defaultCurrency.label}. Multi-currency preferences will be configurable in a future phase.`
    );
  };

  const handleExportPlaceholder = () => {
    Alert.alert(
      'Export Data',
      'Exporting expense summaries to CSV/JSON will be available once local persistence is enabled in Phase 3.'
    );
  };

  const handleClearPlaceholder = () => {
    if (groups.length === 0) {
      Alert.alert('No Local Data', 'Your local workspace is already empty.');
      return;
    }

    Alert.alert(
      'Clear All Local Data',
      `This will permanently delete all ${groups.length} saved ${groups.length === 1 ? 'group' : 'groups'} from your device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => {
            clearAllData().catch(() => {
              Alert.alert('Error', 'Unable to clear local data. Please try again.');
            });
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <AppHeader title="Profile" subtitle="Preferences, privacy & app info" />

      {/* Profile Header Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={26} color={Colors.accentText} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>Local Workspace</Text>
          <Text style={styles.profileSubtext}>
            On-device mode • No account required
          </Text>
        </View>
      </View>

      {/* Preferences */}
      <Text style={styles.sectionLabel}>Preferences</Text>
      <View style={styles.sectionCard}>
        <SettingsRow
          icon="cash-outline"
          title="Default Currency"
          value={`${defaultCurrency.symbol} ${defaultCurrency.code}`}
          onPress={handleCurrencyPress}
        />
        <View style={styles.rowDivider} />
        <SettingsRow
          icon="moon-outline"
          title="Appearance"
          value="Dark"
        />
        <View style={styles.rowDivider} />
        <SettingsRow
          icon="notifications-outline"
          title="Notifications"
          subtitle="UI preview toggle"
          rightComponent={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: Colors.elevatedSurface, true: Colors.accentMuted }}
              thumbColor={notificationsEnabled ? Colors.primaryAccent : Colors.secondaryText}
              accessibilityLabel="Toggle notifications"
            />
          }
        />
      </View>

      {/* Data and Privacy */}
      <Text style={styles.sectionLabel}>Data and Privacy</Text>
      <View style={styles.sectionCard}>
        <SettingsRow
          icon="phone-portrait-outline"
          title="Local Data Storage"
          subtitle="Stored strictly on your device"
          value="On-Device"
        />
        <View style={styles.rowDivider} />
        <SettingsRow
          icon="download-outline"
          title="Export Data"
          subtitle="Download expense history"
          onPress={handleExportPlaceholder}
        />
        <View style={styles.rowDivider} />
        <SettingsRow
          icon="trash-outline"
          title="Clear Data"
          subtitle="Remove local records"
          onPress={handleClearPlaceholder}
          danger
        />
      </View>

      {/* About */}
      <Text style={styles.sectionLabel}>About</Text>
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>EZ Split — Less Math. More Memories.</Text>
        <Text style={styles.infoBody}>
          A lightweight, dark-first expense-splitting app designed to keep shared trips, flat bills, and group hangouts effortless.
        </Text>
        <View style={styles.privacyBox}>
          <Ionicons name="shield-checkmark-outline" size={16} color={Colors.primaryAccent} />
          <Text style={styles.privacyText}>
            No sign-up, cloud tracking, or external servers are used.
          </Text>
        </View>
      </View>

      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Version {appVersion} (Phase 2 UI)</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    ...Typography.subtitle,
    color: Colors.primaryText,
  },
  profileSubtext: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  sectionLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.minHeight + 6,
    paddingHorizontal: Layout.cardPadding,
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.md,
  },
  rowPressed: {
    backgroundColor: Colors.elevatedSurface,
  },
  rowDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: Layout.cardPadding + 34 + Spacing.md,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: {
    backgroundColor: Colors.dangerMuted,
    borderColor: Colors.danger,
  },
  rowTextBlock: {
    flex: 1,
    gap: 1,
  },
  rowTitle: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  rowTitleDanger: {
    color: Colors.danger,
  },
  rowSubtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  rowValue: {
    ...Typography.caption,
    color: Colors.primaryAccent,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  infoTitle: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  infoBody: {
    ...Typography.body,
    color: Colors.secondaryText,
  },
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  privacyText: {
    flex: 1,
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  versionText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
