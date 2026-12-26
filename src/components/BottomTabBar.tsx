import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { TabRouteName } from '@/types';

export interface BottomTabBarProps {
  state: {
    index: number;
    routes: readonly {
      key: string;
      name: string;
    }[];
  };
  descriptors: Record<
    string,
    {
      options?: {
        tabBarAccessibilityLabel?: string;
        tabBarButtonTestID?: string;
      };
    }
  >;
  emitter: {
    emit: (options: {
      type: 'tabPress' | 'tabLongPress';
      target: string;
      canPreventDefault?: boolean;
    }) => object;
  };
  navigateToTab: (routeKey: string) => void;
}

interface TabConfig {
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}

const TAB_CONFIG: Record<TabRouteName, TabConfig> = {
  index: {
    label: 'Home',
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
  },
  groups: {
    label: 'Groups',
    activeIcon: 'people',
    inactiveIcon: 'people-outline',
  },
  'quick-split': {
    label: 'Quick Split',
    activeIcon: 'calculator',
    inactiveIcon: 'calculator-outline',
  },
  profile: {
    label: 'Profile',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
};

/**
 * Custom dark-themed bottom tab bar for EZ Split.
 * Highlights the active route in lime green and respects device safe area insets.
 */
export function BottomTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, Spacing.sm);

  return (
    <View style={[styles.container, { paddingBottom: bottomPadding }]}>
      <View style={styles.innerRow}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const routeName = route.name as TabRouteName;
          const config = TAB_CONFIG[routeName];

          if (!config) {
            return null;
          }

          const descriptor = descriptors[route.key];
          const options = descriptor?.options;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            const isPrevented =
              'defaultPrevented' in event && Boolean(event.defaultPrevented);

            if (!isFocused && !isPrevented) {
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const tintColor = isFocused ? Colors.primaryAccent : Colors.secondaryText;
          const iconName = isFocused ? config.activeIcon : config.inactiveIcon;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options?.tabBarAccessibilityLabel ?? config.label}
              testID={options?.tabBarButtonTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={({ pressed }) => [
                styles.tabItem,
                pressed && styles.tabItemPressed,
              ]}
            >
              <View style={[styles.iconPill, isFocused && styles.iconPillActive]}>
                <Ionicons name={iconName} size={20} color={tintColor} />
              </View>
              <Text
                style={[styles.label, { color: tintColor }, isFocused && styles.labelActive]}
                numberOfLines={1}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    alignItems: 'center',
  },
  innerRow: {
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.xs,
  },
  tabItem: {
    flex: 1,
    minHeight: TouchTarget.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabItemPressed: {
    opacity: 0.75,
  },
  iconPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  iconPillActive: {
    backgroundColor: Colors.accentMuted,
  },
  label: {
    ...Typography.label,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  labelActive: {
    fontWeight: '700',
  },
});
