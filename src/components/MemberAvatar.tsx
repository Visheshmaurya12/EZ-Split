import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';

export interface MemberAvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  highlighted?: boolean;
  style?: StyleProp<ViewStyle>;
}

const DIMENSIONS = {
  sm: { box: 28, fontSize: 11 },
  md: { box: 38, fontSize: 13 },
  lg: { box: 46, fontSize: 15 },
} as const;

/**
 * Circular initials avatar for group members and settlement participants.
 */
export function MemberAvatar({
  initials,
  size = 'md',
  highlighted = false,
  style,
}: MemberAvatarProps) {
  const dim = DIMENSIONS[size];

  return (
    <View
      style={[
        styles.container,
        {
          width: dim.box,
          height: dim.box,
          backgroundColor: highlighted ? Colors.accentMuted : Colors.elevatedSurface,
          borderColor: highlighted ? Colors.primaryAccent : Colors.border,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.initials,
          { fontSize: dim.fontSize, color: highlighted ? Colors.primaryAccent : Colors.primaryText },
        ]}
      >
        {initials.slice(0, 2).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...Typography.label,
    fontWeight: '700',
  },
});
