import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AmountDisplay } from '@/components/AmountDisplay';
import { MemberAvatar } from '@/components/MemberAvatar';
import { Layout, Radius, Spacing } from '@/constants/layout';
import { Colors, Typography } from '@/constants/theme';
import type { CurrencyCode, SettlementTransaction } from '@/types';
import { DEFAULT_CURRENCY } from '@/utils/formatCurrency';

export interface SettlementCardProps {
  transaction: SettlementTransaction;
  currency?: CurrencyCode;
}

/**
 * Displays a directional settlement transfer: Person A -> Person B with payment amount.
 */
export function SettlementCard({
  transaction,
  currency = DEFAULT_CURRENCY,
}: SettlementCardProps) {
  const involvesUserReceiving = transaction.toMemberName === 'You';
  const involvesUserPaying = transaction.fromMemberName === 'You';

  return (
    <View style={styles.card}>
      <View style={styles.participantsRow}>
        {/* Payer */}
        <View style={styles.personCol}>
          <MemberAvatar
            initials={transaction.fromInitials}
            size="md"
            highlighted={involvesUserPaying}
          />
          <Text style={styles.personName} numberOfLines={1}>
            {transaction.fromMemberName}
          </Text>
          <View style={[styles.roleBadge, styles.paysBadge]}>
            <Text style={[styles.roleText, { color: Colors.danger }]}>Pays</Text>
          </View>
        </View>

        {/* Arrow & Amount */}
        <View style={styles.centerCol}>
          <AmountDisplay
            amount={transaction.amount}
            currency={currency}
            tone={involvesUserReceiving ? 'positive' : involvesUserPaying ? 'negative' : 'neutral'}
            size="medium"
          />
          <View style={styles.arrowTrack}>
            <View style={styles.arrowLine} />
            <Ionicons name="arrow-forward" size={16} color={Colors.primaryAccent} />
          </View>
        </View>

        {/* Receiver */}
        <View style={styles.personCol}>
          <MemberAvatar
            initials={transaction.toInitials}
            size="md"
            highlighted={involvesUserReceiving}
          />
          <Text style={styles.personName} numberOfLines={1}>
            {transaction.toMemberName}
          </Text>
          <View style={[styles.roleBadge, styles.receivesBadge]}>
            <Text style={[styles.roleText, { color: Colors.primaryAccent }]}>Receives</Text>
          </View>
        </View>
      </View>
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
    flex: 1.1,
    alignItems: 'center',
    gap: Spacing.xs,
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
});
