import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES } from '@/utils/formatCurrency';

interface SettingsRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value?: string;
  onPress?: () => void;
}

function SettingsRow({ icon, title, value, onPress }: SettingsRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={({ pressed }) => [styles.row, pressed && onPress && styles.rowPressed]}
    >
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={Colors.primaryAccent} />
      </View>
      <Text style={styles.rowTitle}>{title}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {onPress ? (
        <Ionicons name="chevron-forward" size={16} color={Colors.secondaryText} />
      ) : null}
    </Pressable>
  );
}

export function ProfileScreen() {
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const defaultCurrency = SUPPORTED_CURRENCIES[DEFAULT_CURRENCY];

  const handleCurrencyPress = () => {
    Alert.alert(
      'Currency Preference',
      `Default currency is set to ${defaultCurrency.label}. Multi-currency switching will be enabled in a future update.`
    );
  };

  return (
    <ScreenContainer>
      <AppHeader title="Profile" subtitle="Preferences & app information" />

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

      {/* Settings Section */}
      <Text style={styles.sectionLabel}>Settings</Text>
      <View style={styles.sectionCard}>
        <SettingsRow
          icon="cash-outline"
          title="Default Currency"
          value={`${defaultCurrency.symbol} ${defaultCurrency.code}`}
          onPress={handleCurrencyPress}
        />
      </View>

      {/* About & Privacy */}
      <Text style={styles.sectionLabel}>About EZ Split</Text>
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>EZ Split — Less Math. More Memories.</Text>
        <Text style={styles.infoBody}>
          Designed to take the awkwardness out of splitting group expenses, trips, and everyday shared bills.
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Privacy</Text>
      <View style={styles.infoCard}>
        <View style={styles.privacyHeader}>
          <Ionicons name="shield-checkmark-outline" size={18} color={Colors.primaryAccent} />
          <Text style={styles.infoTitle}>Local-First & Private</Text>
        </View>
        <Text style={styles.infoBody}>
          EZ Split stores your data locally on your device. No sign-up, cloud tracking, or external servers are used in this foundation release.
        </Text>
      </View>

      {/* Version */}
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Version {appVersion} (Phase 1 Foundation)</Text>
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
    minHeight: TouchTarget.minHeight + 4,
    paddingHorizontal: Layout.cardPadding,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  rowPressed: {
    backgroundColor: Colors.elevatedSurface,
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
  rowTitle: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
    flex: 1,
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
    marginBottom: Spacing.xl,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  infoTitle: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  infoBody: {
    ...Typography.body,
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
