import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBrandMark?: boolean;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightElement?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Consistent top header for screens with optional back button, brand mark, and trailing action.
 */
export function AppHeader({
  title,
  subtitle,
  showBrandMark = false,
  showBackButton = false,
  onBackPress,
  rightElement,
  style,
}: AppHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/index');
    }
  };

  return (
    <View style={[styles.container, style]}>
      {showBackButton ? (
        <Pressable
          onPress={handleBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
        >
          <Ionicons name="chevron-back" size={20} color={Colors.primaryText} />
        </Pressable>
      ) : null}

      <View style={styles.leftColumn}>
        <View style={styles.titleRow}>
          {showBrandMark ? (
            <View style={styles.brandMark} accessibilityLabel="EZ Split logo">
              <Text style={styles.brandMarkText}>EZ</Text>
            </View>
          ) : null}
          <Text style={showBrandMark ? styles.heroTitle : styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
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
  backButton: {
    width: TouchTarget.iconButtonSize,
    height: TouchTarget.iconButtonSize,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: Colors.elevatedSurface,
  },
  leftColumn: {
    flex: 1,
    gap: 2,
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
    flexShrink: 1,
  },
  title: {
    ...Typography.title,
    color: Colors.primaryText,
    flexShrink: 1,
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
