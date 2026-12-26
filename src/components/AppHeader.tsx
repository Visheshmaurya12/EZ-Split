import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBrandMark?: boolean;
  rightElement?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Consistent top header for screens with optional brand mark and trailing action.
 */
export function AppHeader({
  title,
  subtitle,
  showBrandMark = false,
  rightElement,
  style,
}: AppHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftColumn}>
        <View style={styles.titleRow}>
          {showBrandMark ? (
            <View style={styles.brandMark} accessibilityLabel="EZ Split logo">
              <Text style={styles.brandMarkText}>EZ</Text>
            </View>
          ) : null}
          <Text style={showBrandMark ? styles.heroTitle : styles.title}>{title}</Text>
        </View>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {rightElement ? <View style={styles.rightColumn}>{rightElement}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  leftColumn: {
    flex: 1,
    gap: Spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: {
    color: Colors.accentText,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  heroTitle: {
    ...Typography.hero,
    color: Colors.primaryText,
  },
  title: {
    ...Typography.title,
    color: Colors.primaryText,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  rightColumn: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
