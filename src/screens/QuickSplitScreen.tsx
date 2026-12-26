import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { SUPPORTED_CURRENCIES } from '@/utils/formatCurrency';

export function QuickSplitScreen() {
  const [amountInput, setAmountInput] = useState('');
  const [participantInput, setParticipantInput] = useState('');

  const handleCalculatePress = () => {
    Alert.alert(
      'Coming Soon',
      'Quick Split calculation logic will be added in an upcoming phase.'
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Quick Split"
        subtitle="Divide a one-off bill equally in seconds"
      />

      <View style={styles.card}>
        {/* Amount Input Placeholder */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Total Amount</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.currencyPrefix}>{SUPPORTED_CURRENCIES.INR.symbol}</Text>
            <TextInput
              value={amountInput}
              onChangeText={setAmountInput}
              placeholder="0.00"
              placeholderTextColor={Colors.secondaryText}
              keyboardType="decimal-pad"
              returnKeyType="next"
              style={styles.textInput}
              accessibilityLabel="Total amount"
            />
          </View>
        </View>

        {/* Participant Count Placeholder */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Number of Participants</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="people-outline" size={18} color={Colors.secondaryText} />
            <TextInput
              value={participantInput}
              onChangeText={setParticipantInput}
              placeholder="e.g. 4"
              placeholderTextColor={Colors.secondaryText}
              keyboardType="number-pad"
              returnKeyType="done"
              style={styles.textInput}
              accessibilityLabel="Number of participants"
            />
          </View>
        </View>

        <CustomButton
          label="Calculate"
          onPress={handleCalculatePress}
          leftIcon="calculator-outline"
          fullWidth
          style={styles.calculateButton}
        />
      </View>

      <View style={styles.noteCard}>
        <Ionicons name="information-circle-outline" size={18} color={Colors.primaryAccent} />
        <Text style={styles.noteText}>
          Phase 1 layout preview. Instant per-person breakdown and rounding controls will be wired here next.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  fieldGroup: {
    gap: Spacing.sm,
  },
  fieldLabel: {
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
  currencyPrefix: {
    ...Typography.amountMedium,
    color: Colors.primaryAccent,
  },
  textInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.primaryText,
    paddingVertical: Spacing.sm,
  },
  calculateButton: {
    marginTop: Spacing.xs,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  noteText: {
    flex: 1,
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
