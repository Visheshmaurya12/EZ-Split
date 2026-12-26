import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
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
import {
  DEFAULT_CURRENCY,
  parseRupeesToPaise,
  SUPPORTED_CURRENCIES,
} from '@/utils/formatCurrency';
import { formatTimestampDate, getInitials } from '@/utils/id';

const MAX_TITLE_LENGTH = 80;

export function AddExpenseScreen() {
  const router = useRouter();
  const { groupId, expenseId } = useLocalSearchParams<{
    groupId?: string;
    expenseId?: string;
  }>();
  const { activeGroupId, getGroupById, addExpense, updateExpense, deleteExpense } =
    useAppData();

  const targetGroupId =
    typeof groupId === 'string' && groupId.length > 0 ? groupId : activeGroupId;
  const group = getGroupById(targetGroupId);
  const existingExpense =
    group && typeof expenseId === 'string'
      ? group.expenses.find((e) => e.id === expenseId) ?? null
      : null;

  const isEditMode = existingExpense !== null;

  const [amountInput, setAmountInput] = useState(() =>
    existingExpense ? (existingExpense.amount / 100).toFixed(2) : ''
  );
  const [description, setDescription] = useState(() =>
    existingExpense ? existingExpense.title : ''
  );
  const [selectedPayerId, setSelectedPayerId] = useState<string | null>(() => {
    if (existingExpense) {
      return existingExpense.payerId;
    }
    return group?.members[0]?.id ?? null;
  });
  const [notes, setNotes] = useState(() => existingExpense?.notes ?? '');
  const [displayTimestamp] = useState(() =>
    existingExpense ? existingExpense.createdAt : Date.now()
  );
  const [pickerVisible, setPickerVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [amountError, setAmountError] = useState<string | undefined>();
  const [descriptionError, setDescriptionError] = useState<string | undefined>();
  const [payerError, setPayerError] = useState<string | undefined>();

  if (!group) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title={isEditMode ? 'Edit Expense' : 'Add Expense'} showBackButton />
        <EmptyState
          iconName="alert-circle-outline"
          title="Group not found"
          description="Select a valid group before adding or editing an expense."
          actionLabel="Back to Groups"
          onActionPress={() => router.replace('/groups')}
        />
      </ScreenContainer>
    );
  }

  if (group.members.length === 0) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader title="Add Expense" subtitle={group.name} showBackButton />
        <EmptyState
          iconName="people-outline"
          title="No members in group"
          description="Add at least one member to this group before recording an expense."
          actionLabel="Manage Members"
          onActionPress={() =>
            router.replace({ pathname: '/members', params: { groupId: group.id } })
          }
        />
      </ScreenContainer>
    );
  }

  const selectedPayer =
    group.members.find((m) => m.id === selectedPayerId) ?? group.members[0];

  const handleSubmit = () => {
    if (isSubmitting) {
      return;
    }
    Keyboard.dismiss();

    let hasError = false;
    const parsedAmount = parseRupeesToPaise(amountInput);
    if (!parsedAmount.ok || !parsedAmount.paise) {
      setAmountError(parsedAmount.error ?? 'Enter a valid amount.');
      hasError = true;
    }

    const trimmedTitle = description.trim();
    if (!trimmedTitle) {
      setDescriptionError('Expense description is required.');
      hasError = true;
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setDescriptionError(`Description must be ${MAX_TITLE_LENGTH} characters or fewer.`);
      hasError = true;
    }

    if (!selectedPayer) {
      setPayerError('Select the member who paid.');
      hasError = true;
    }

    if (hasError || !parsedAmount.paise || !selectedPayer) {
      return;
    }

    setIsSubmitting(true);

    const payload = {
      title: trimmedTitle,
      amountPaise: parsedAmount.paise,
      payerId: selectedPayer.id,
      notes,
      createdAt: displayTimestamp,
    };

    const result =
      isEditMode && existingExpense
        ? updateExpense(group.id, existingExpense.id, payload)
        : addExpense(group.id, payload);

    if (!result.ok) {
      setIsSubmitting(false);
      Alert.alert('Could Not Save Expense', result.error ?? 'Please try again.');
      return;
    }

    router.back();
  };

  const handleDelete = () => {
    if (!existingExpense) {
      return;
    }
    Alert.alert(
      'Delete Expense',
      `Delete "${existingExpense.title}"? Deleting this expense will recalculate all group balances.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteExpense(group.id, existingExpense.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={isEditMode ? 'Edit Expense' : 'Add Expense'}
        subtitle={`For ${group.name}`}
        showBackButton
        rightElement={
          isEditMode ? (
            <Pressable
              onPress={handleDelete}
              accessibilityRole="button"
              accessibilityLabel="Delete expense"
              style={({ pressed }) => [styles.deleteIconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="trash-outline" size={20} color={Colors.danger} />
            </Pressable>
          ) : null
        }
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
          maxLength={MAX_TITLE_LENGTH}
          error={descriptionError}
          returnKeyType="next"
          accessibilityLabel="Expense description"
        />

        {/* Paid By Selector */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Paid By</Text>
          <Pressable
            onPress={() => setPickerVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`Paid by ${selectedPayer.name}`}
            style={({ pressed }) => [styles.selectorRow, pressed && styles.pressed]}
          >
            <MemberAvatar initials={getInitials(selectedPayer.name)} size="sm" highlighted />
            <Text style={styles.selectorText}>{selectedPayer.name}</Text>
            <Ionicons name="chevron-down" size={18} color={Colors.secondaryText} />
          </Pressable>
          {payerError ? <Text style={styles.errorText}>{payerError}</Text> : null}
        </View>

        {/* Date Display */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Expense Date</Text>
          <View style={styles.dateDisplayRow}>
            <Ionicons name="calendar-outline" size={18} color={Colors.primaryAccent} />
            <Text style={styles.dateText}>{formatTimestampDate(displayTimestamp)}</Text>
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
          label={isEditMode ? 'Save Changes' : 'Save Expense'}
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={isSubmitting}
          leftIcon="checkmark-circle-outline"
          fullWidth
        />
        <CustomButton
          label="Cancel"
          onPress={() => router.back()}
          variant="outline"
          disabled={isSubmitting}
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
              const isSelected = selectedPayer.id === member.id;
              return (
                <Pressable
                  key={member.id}
                  onPress={() => {
                    setSelectedPayerId(member.id);
                    setPayerError(undefined);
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
  deleteIconBtn: {
    width: TouchTarget.iconButtonSize,
    height: TouchTarget.iconButtonSize,
    borderRadius: Radius.md,
    backgroundColor: Colors.dangerMuted,
    borderWidth: 1,
    borderColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
