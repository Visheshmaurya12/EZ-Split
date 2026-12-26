import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';

export interface CustomInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  prefix?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

/**
 * Reusable dark-theme text input with label, optional prefix/icon, and validation error state.
 */
export function CustomInput({
  label,
  prefix,
  leftIcon,
  error,
  containerStyle,
  inputStyle,
  multiline,
  ...textInputProps
}: CustomInputProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputWrapper,
          multiline && styles.inputWrapperMultiline,
          Boolean(error) && styles.inputWrapperError,
        ]}
      >
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        {leftIcon ? (
          <Ionicons name={leftIcon} size={18} color={Colors.secondaryText} />
        ) : null}

        <TextInput
          placeholderTextColor={Colors.secondaryText}
          multiline={multiline}
          style={[styles.input, multiline && styles.inputMultiline, inputStyle]}
          {...textInputProps}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs + 2,
  },
  label: {
    ...Typography.label,
    color: Colors.secondaryText,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.elevatedSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    minHeight: TouchTarget.minHeight,
    gap: Spacing.sm,
  },
  inputWrapperMultiline: {
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
    minHeight: 88,
  },
  inputWrapperError: {
    borderColor: Colors.danger,
  },
  prefix: {
    ...Typography.amountMedium,
    color: Colors.primaryAccent,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.primaryText,
    paddingVertical: Spacing.sm,
  },
  inputMultiline: {
    textAlignVertical: 'top',
  },
  errorText: {
    ...Typography.caption,
    color: Colors.danger,
  },
});
