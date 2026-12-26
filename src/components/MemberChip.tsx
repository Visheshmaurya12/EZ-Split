import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';

export interface MemberChipProps {
  name: string;
  onRemove?: () => void;
}

/**
 * Removable participant chip used in Create Group and Quick Split flows.
 */
export function MemberChip({ name, onRemove }: MemberChipProps) {
  return (
    <View style={styles.chip}>
      <View style={styles.dot} />
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${name}`}
          style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
        >
          <Ionicons name="close" size={14} color={Colors.secondaryText} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.elevatedSurface,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.sm,
    paddingVertical: Spacing.xs + 2,
    gap: Spacing.xs + 2,
    maxWidth: '100%',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryAccent,
  },
  name: {
    ...Typography.caption,
    color: Colors.primaryText,
    fontWeight: '500',
    flexShrink: 1,
  },
  removeBtn: {
    width: 20,
    height: 20,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
});
