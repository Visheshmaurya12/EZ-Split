import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CustomButton } from '@/components/CustomButton';
import { MemberAvatar } from '@/components/MemberAvatar';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode } from '@/types';
import { DEFAULT_CURRENCY, formatPaise } from '@/utils/formatCurrency';
import { getInitials } from '@/utils/id';

export interface SettlementCardProps {
  fromName: string;
  toName: string;
  amountPaise: number;
  currency?: CurrencyCode;
  onMarkAsPaid?: () => void;
  isSubmitting?: boolean;
}

/**
 * Displays a suggested settlement transfer: Payer -> Receiver with amount and Mark as Paid action.
 */
export function SettlementCard({
  fromName,
  toName,
  amountPaise,
  currency = DEFAULT_CURRENCY,
  onMarkAsPaid,
  isSubmitting = false,
}: SettlementCardProps) {
  const involvesUserReceiving = toName.trim().toLowerCase() === 'you';
  const involvesUserPaying = fromName.trim().toLowerCase() === 'you';
  const amountColor = involvesUserReceiving
    ? Colors.primaryAccent
    : involvesUserPaying
      ? Colors.danger
      : Colors.primaryText;

  return (
    <View style={styles.card}>
      <View style={styles.participantsRow}>
        {/* Payer */}
        <View style={styles.personCol}>
          <MemberAvatar
            initials={getInitials(fromName)}
            size="md"
            highlighted={involvesUserPaying}
          />
          <Text style={styles.personName} numberOfLines={1}>
            {fromName}
          </Text>
          <View style={[styles.roleBadge, styles.paysBadge]}>
            <Text style={[styles.roleText, { color: Colors.danger }]}>Pays</Text>
          </View>
        </View>

        {/* Arrow & Amount */}
        <View style={styles.centerCol}>
          <Text style={[styles.amountText, { color: amountColor }]} numberOfLines={1}>
            {formatPaise(amountPaise, currency)}
          </Text>
          <View style={styles.arrowTrack}>
            <View style={styles.arrowLine} />
            <Ionicons name="arrow-forward" size={16} color={Colors.primaryAccent} />
          </View>
        </View>

        {/* Receiver */}
        <View style={styles.personCol}>
          <MemberAvatar
            initials={getInitials(toName)}
            size="md"
            highlighted={involvesUserReceiving}
          />
          <Text style={styles.personName} numberOfLines={1}>
            {toName}
          </Text>
          <View style={[styles.roleBadge, styles.receivesBadge]}>
            <Text style={[styles.roleText, { color: Colors.primaryAccent }]}>Receives</Text>
          </View>
        </View>
      </View>

      <Text style={styles.instructionText}>
        {fromName} pays {toName} {formatPaise(amountPaise, currency)}
      </Text>

      {onMarkAsPaid ? (
        <CustomButton
          label="Mark as Paid"
          onPress={onMarkAsPaid}
          loading={isSubmitting}
          disabled={isSubmitting}
          size="sm"
          leftIcon="checkmark-circle-outline"
          fullWidth
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Layout.cardPadding,
    gap: Spacing.md,
  },
  participantsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  personCol: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  personName: {
    ...Typography.bodyMedium,
    color: Colors.primaryText,
  },
  roleBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  paysBadge: {
    backgroundColor: Colors.dangerMuted,
  },
  receivesBadge: {
    backgroundColor: Colors.accentMuted,
  },
  roleText: {
    ...Typography.label,
    fontSize: 11,
  },
  centerCol: {
    flex: 1.15,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  amountText: {
    ...Typography.amountMedium,
    fontWeight: '700',
  },
  arrowTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '80%',
  },
  arrowLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: Colors.border,
  },
  instructionText: {
    ...Typography.caption,
    color: Colors.secondaryText,
    textAlign: 'center',
  },
});
