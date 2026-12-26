import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CustomButton } from '@/components/CustomButton';
import { CustomInput } from '@/components/CustomInput';
import { EmptyState } from '@/components/EmptyState';
import { MemberAvatar } from '@/components/MemberAvatar';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Layout, Radius, Spacing, TouchTarget } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import { useAppData } from '@/hooks/useAppData';
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES } from '@/utils/formatCurrency';
import { formatTimestampDate, getInitials } from '@/utils/id';

export function AddExpenseScreen() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const { activeGroupId, getGroupById } = useAppData();

  const targetId = typeof groupId === 'string' && groupId.length > 0 ? groupId : activeGroupId;
  const group = getGroupById(targetId);

  const [amountInput, setAmountInput] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPayerId, setSelectedPayerId] = useState<string | null>(
    group?.members[0]?.id ?? null
  );
  const [formattedDate] = useState(() => formatTimestampDate(Date.now()));
  const [notes, setNotes] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);

  const [amountError, setAmountError] = useState<string | undefined>();
  const [descriptionError, setDescriptionError] = useState<string | undefined>();

  const selectedPayer =
    group?.members.find((m) => m.id === selectedPayerId) ??
    group?.members[0] ??
    null;

  if (!group) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Add Expense" showBackButton />
        <EmptyState
          iconName="alert-circle-outline"
          title="Group not found"
          description="Select a group first before previewing expense entry."
          actionLabel="Back to Groups"
          onActionPress={() => router.replace('/groups')}
        />
      </ScreenContainer>
    );
  }

  const handleSubmit = () => {
    let valid = true;
    const numericAmount = Number.parseFloat(amountInput.replace(/,/g, ''));

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setAmountError('Enter a valid amount greater than 0.');
      valid = false;
    }

    if (!description.trim()) {
      setDescriptionError('Expense description is required.');
      valid = false;
    }

    if (!valid) {
      return;
    }

    const payerLabel = selectedPayer ? selectedPayer.name : 'Unassigned';
    Alert.alert(
      'Coming in Phase 4',
      `Preview validated: "${description.trim()}" (${SUPPORTED_CURRENCIES[DEFAULT_CURRENCY].symbol}${numericAmount.toFixed(2)}) paid by ${payerLabel} in ${group.name}.\n\nExpense persistence and balance calculations will be implemented in Phase 4.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  return (
    <ScreenContainer keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Add Expense"
        subtitle={`For ${group.name} • Phase 4 preview`}
        showBackButton
      />

      {/* Prominent Amount Input Card */}
      <View style={styles.amountCard}>
        <Text style={styles.amountCardLabel}>AMOUNT</Text>
        <View style={styles.amountInputRow}>
          <Text style={styles.currencySymbol}>
            {SUPPORTED_CURRENCIES[DEFAULT_CURRENCY].symbol}
          </Text>
          <TextInput
            value={amountInput}
            onChangeText={(text) => {
              setAmountInput(text);
              if (amountError) {
                setAmountError(undefined);
              }
            }}
            placeholder="0.00"
            placeholderTextColor={Colors.secondaryText}
            keyboardType="decimal-pad"
            returnKeyType="next"
            style={styles.amountInput}
            accessibilityLabel="Expense amount"
          />
        </View>
        {amountError ? <Text style={styles.errorText}>{amountError}</Text> : null}
      </View>

      {/* Details Card */}
      <View style={styles.formCard}>
        <CustomInput
          label="Expense Description"
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (descriptionError) {
              setDescriptionError(undefined);
            }
          }}
          placeholder="e.g. Dinner, Cab, Groceries"
          leftIcon="receipt-outline"
          error={descriptionError}
          returnKeyType="next"
          accessibilityLabel="Expense description"
        />

        {/* Paid By Selector */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Paid By</Text>
          <Pressable
            onPress={() => {
              if (group.members.length > 0) {
                setPickerVisible(true);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={`Paid by ${selectedPayer?.name ?? 'No members'}`}
            style={({ pressed }) => [styles.selectorRow, pressed && styles.pressed]}
          >
            {selectedPayer ? (
              <MemberAvatar initials={getInitials(selectedPayer.name)} size="sm" highlighted />
            ) : null}
            <Text style={styles.selectorText}>
              {selectedPayer ? selectedPayer.name : 'No members in group'}
            </Text>
            <Ionicons name="chevron-down" size={18} color={Colors.secondaryText} />
          </Pressable>
        </View>

        {/* Date Display */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Date</Text>
          <View style={styles.dateDisplayRow}>
            <Ionicons name="calendar-outline" size={18} color={Colors.primaryAccent} />
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>
        </View>

        {/* Optional Notes */}
        <CustomInput
          label="Notes (Optional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Add any extra context..."
          multiline
          numberOfLines={3}
          accessibilityLabel="Optional notes"
        />
      </View>

      <View style={styles.footerActions}>
        <CustomButton
          label="Add Expense"
          onPress={handleSubmit}
          leftIcon="checkmark-circle-outline"
          fullWidth
        />
        <CustomButton
          label="Cancel"
          onPress={() => router.back()}
          variant="outline"
          fullWidth
        />
      </View>

      {/* Paid By Selection Modal */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerVisible(false)}>
          <Pressable style={styles.modalSheet} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Who paid for this?</Text>

            {group.members.map((member) => {
              const isSelected = selectedPayer?.id === member.id;
              return (
                <Pressable
                  key={member.id}
                  onPress={() => {
                    setSelectedPayerId(member.id);
                    setPickerVisible(false);
                  }}
                  style={({ pressed }) => [
                    styles.memberOption,
                    isSelected && styles.memberOptionSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <MemberAvatar
                    initials={getInitials(member.name)}
                    size="sm"
                    highlighted={isSelected}
                  />
                  <Text style={styles.memberOptionName}>{member.name}</Text>
                  {isSelected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={Colors.primaryAccent}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  amountCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  amountCardLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.primaryAccent,
  },
  amountInput: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.primaryText,
    minWidth: 120,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    paddingVertical: Spacing.xs,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.danger,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  fieldGroup: {
    gap: Spacing.xs + 2,
  },
  fieldLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
    textTransform: 'uppercase',
  },
  selectorRow: {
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
  selectorText: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
    flex: 1,
  },
  dateDisplayRow: {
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
  dateText: {
    ...Typography.body,
    color: Colors.primaryText,
  },
  pressed: {
    opacity: 0.78,
  },
  footerActions: {
    gap: Spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.xs,
  },
  modalTitle: {
    ...Typography.subtitle,
    color: Colors.primaryText,
    marginBottom: Spacing.xs,
  },
  memberOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.elevatedSurface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  memberOptionSelected: {
    borderColor: Colors.primaryAccent,
  },
  memberOptionName: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
    flex: 1,
  },
});
