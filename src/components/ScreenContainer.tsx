import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { Layout, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { Text } from 'react-native';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  edges?: Edge[];
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

/**
 * Base layout wrapper for all EZ Split screens.
 * Handles safe areas, dark background, responsive max width, scrolling, and loading state.
 */
export function ScreenContainer({
  children,
  scrollable = true,
  isLoading = false,
  loadingText = 'Loading...',
  edges = ['top', 'left', 'right'],
  contentContainerStyle,
  style,
}: ScreenContainerProps) {
  if (isLoading) {
    return (
      <SafeAreaView edges={edges} style={[styles.safeArea, style]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primaryAccent} />
          <Text style={styles.loadingText}>{loadingText}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, style]}>
      {scrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.innerContainer}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.nonScrollContent, contentContainerStyle]}>
          <View style={[styles.innerContainer, styles.flexOne]}>{children}</View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Layout.screenPaddingHorizontal,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
  },
  nonScrollContent: {
    flex: 1,
    paddingHorizontal: Layout.screenPaddingHorizontal,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: Layout.maxContentWidth,
  },
  flexOne: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
