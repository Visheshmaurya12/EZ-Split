import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';

import { AmountDisplay } from '@/components/AmountDisplay';
import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { MemberAvatar } from '@/components/MemberAvatar';
import { MemberChip } from '@/components/MemberChip';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { QuickSplitParticipant, QuickSplitShare } from '@/types';
import { DEFAULT_CURRENCY, formatCurrency, SUPPORTED_CURRENCIES } from '@/utils/formatCurrency';

interface SplitCalculationResult {
  description: string;
  totalAmount: number;
  basePerPerson: number;
  shares: QuickSplitShare[];
}

const DEFAULT_PARTICIPANTS: QuickSplitParticipant[] = [
  { id: 'qp-1', name: 'You' },
  { id: 'qp-2', name: 'Friend 1' },
];

export function QuickSplitScreen() {
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [participantInput, setParticipantInput] = useState('');
  const [participants, setParticipants] = useState<QuickSplitParticipant[]>(DEFAULT_PARTICIPANTS);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<SplitCalculationResult | null>(null);

  const handleAddParticipant = () => {
    const trimmed = participantInput.trim();
    if (!trimmed) {
      setErrorMessage('Enter a participant name before adding.');
      return;
    }
    const alreadyExists = participants.some(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (alreadyExists) {
      setErrorMessage(`${trimmed} is already in the split.`);
      return;
    }

    setParticipants((prev) => [
      ...prev,
      { id: `qp-${Date.now()}-${prev.length}`, name: trimmed },
    ]);
    setParticipantInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setResult(null);
    setErrorMessage(null);
  };

  const handleCalculateSplit = () => {
    Keyboard.dismiss();
    const numericAmount = Number.parseFloat(amountInput.replace(/,/g, ''));

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Please enter a valid bill amount greater than 0.');
      setResult(null);
      return;
    }
    if (participants.length < 2) {
      setErrorMessage('Add at least 2 participants to split a bill.');
      setResult(null);
      return;
    }

    // Exact paise rounding so individual shares always sum to the total bill
    const totalPaise = Math.round(numericAmount * 100);
    const count = participants.length;
    const basePaise = Math.floor(totalPaise / count);
    const remainderPaise = totalPaise % count;

    const shares: QuickSplitShare[] = participants.map((participant, index) => {
      const sharePaise = basePaise + (index < remainderPaise ? 1 : 0);
      return {
        id: participant.id,
        name: participant.name,
        amountPaise: sharePaise,
        amount: sharePaise / 100,
      };
    });

    setErrorMessage(null);
    setResult({
      description: description.trim() || 'Quick Split Bill',
      totalAmount: totalPaise / 100,
      basePerPerson: basePaise / 100,
      shares,
    });
  };

  const handleReset = () => {
    setDescription('');
    setAmountInput('');
    setParticipantInput('');
    setParticipants(DEFAULT_PARTICIPANTS);
    setErrorMessage(null);
    setResult(null);
  };

  return (
    <ScreenContainer keyboardAvoiding>
      <AppHeader
        title="Quick Split"
        subtitle="Split bills without the hassle."
        rightElement={
          result ? (
            <CustomButton
              label="Reset"
              onPress={handleReset}
              variant="ghost"
              size="sm"
            />
          ) : null
        }
      />

      {/* Input Card */}
      <View style={styles.card}>
        <CustomInput
          label="Expense Description"
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (result) {
              setResult(null);
            }
          }}
          placeholder="e.g. Dinner at Indiranagar"
          leftIcon="receipt-outline"
          returnKeyType="next"
          accessibilityLabel="Expense description"
        />

        <CustomInput
          label="Total Bill Amount"
          value={amountInput}
          onChangeText={(text) => {
            setAmountInput(text);
            setErrorMessage(null);
            if (result) {
              setResult(null);
            }
          }}
          placeholder="0.00"
          prefix={SUPPORTED_CURRENCIES[DEFAULT_CURRENCY].symbol}
          keyboardType="decimal-pad"
          returnKeyType="done"
          inputStyle={styles.amountInputText}
          accessibilityLabel="Total bill amount"
        />

        {/* Participant Management */}
        <View style={styles.participantSection}>
          <View style={styles.participantHeader}>
            <Text style={styles.fieldLabel}>Participants</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{participants.length} people</Text>
            </View>
          </View>

          <View style={styles.addRow}>
            <CustomInput
              value={participantInput}
              onChangeText={(text) => {
                setParticipantInput(text);
                setErrorMessage(null);
              }}
              placeholder="Add participant name"
              leftIcon="person-add-outline"
              returnKeyType="done"
              onSubmitEditing={handleAddParticipant}
              containerStyle={styles.addInputContainer}
              accessibilityLabel="Participant name"
            />
            <CustomButton
              label="Add"
              onPress={handleAddParticipant}
              variant="secondary"
              style={styles.addButton}
            />
          </View>

          {participants.length > 0 ? (
            <View style={styles.chipsWrap}>
              {participants.map((participant) => (
                <MemberChip
                  key={participant.id}
                  name={participant.name}
                  onRemove={() => handleRemoveParticipant(participant.id)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyHint}>
              No participants added yet. Add at least 2 people.
            </Text>
          )}
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={Colors.danger} />
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <CustomButton
          label="Calculate Split"
          onPress={handleCalculateSplit}
          leftIcon="calculator-outline"
          fullWidth
        />
      </View>

      {/* Results UI */}
      {result ? (
        <View style={styles.resultsCard}>
          <View style={styles.resultsHeader}>
            <View style={styles.resultsTitleBlock}>
              <Text style={styles.resultsEyebrow}>SPLIT BREAKDOWN</Text>
              <Text style={styles.resultsTitle} numberOfLines={1}>
                {result.description}
              </Text>
            </View>
            <View style={styles.perPersonBadge}>
              <Text style={styles.perPersonLabel}>Each pays ~</Text>
              <AmountDisplay
                amount={result.basePerPerson}
                tone="positive"
                size="medium"
              />
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Total Amount</Text>
              <Text style={styles.statValue}>{formatCurrency(result.totalAmount)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Participants</Text>
              <Text style={styles.statValue}>{result.shares.length}</Text>
            </View>
          </View>

          <View style={styles.breakdownList}>
            {result.shares.map((share) => {
              const initials = share.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2);
              return (
                <View key={share.id} style={styles.breakdownRow}>
                  <View style={styles.breakdownPerson}>
                    <MemberAvatar
                      initials={initials || 'P'}
                      size="sm"
                      highlighted={share.name.toLowerCase() === 'you'}
                    />
                    <Text style={styles.breakdownName} numberOfLines={1}>
                      {share.name}
                    </Text>
                  </View>
                  <AmountDisplay
                    amount={share.amount}
                    tone="positive"
                    size="small"
                  />
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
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
  amountInputText: {
    ...Typography.amountMedium,
  },
  participantSection: {
    gap: Spacing.sm,
  },
  participantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
    textTransform: 'uppercase',
  },
  countBadge: {
    backgroundColor: Colors.accentMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  countBadgeText: {
    ...Typography.label,
    color: Colors.primaryAccent,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  addInputContainer: {
    flex: 1,
  },
  addButton: {
    paddingHorizontal: Spacing.lg,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  emptyHint: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dangerMuted,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  errorText: {
    flex: 1,
    ...Typography.caption,
    color: Colors.danger,
  },
  resultsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.primaryAccent,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  resultsTitleBlock: {
    flex: 1,
    gap: 2,
  },
  resultsEyebrow: {
    ...Typography.label,
    color: Colors.primaryAccent,
  },
  resultsTitle: {
    ...Typography.subtitle,
    color: Colors.primaryText,
  },
  perPersonBadge: {
    alignItems: 'flex-end',
  },
  perPersonLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
    fontWeight: '400',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.elevatedSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  statValue: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  breakdownList: {
    gap: Spacing.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  breakdownPerson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  breakdownName: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
    flexShrink: 1,
  },
});
