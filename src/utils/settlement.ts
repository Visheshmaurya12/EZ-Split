import type {
  Expense,
  Group,
  Member,
  Settlement,
  SettlementSuggestion,
} from '@/types';
import {
  calculateIndividualShares,
  calculateMemberBalances,
  calculateMemberContributions,
  calculateTotalExpenses,
} from '@/utils/calculations';

export interface MemberSettlementStanding {
  member: Member;
  amount: number;
}

export interface OutstandingBalanceResult {
  totalExpenditurePaise: number;
  originalBalances: Record<string, number>;
  paymentsMade: Record<string, number>;
  paymentsReceived: Record<string, number>;
  outstandingBalances: Record<string, number>;
}

export interface SettlementSummary {
  totalExpenditurePaise: number;
  completedSettlementPaise: number;
  totalOutstandingPaise: number;
  suggestedTransactions: SettlementSuggestion[];
  completedCount: number;
  remainingMembersCount: number;
  originalBalances: Record<string, number>;
  paymentsMade: Record<string, number>;
  paymentsReceived: Record<string, number>;
  outstandingBalances: Record<string, number>;
}

/**
 * Validates whether a settlement record is structurally sound for the given members.
 */
export function isValidSettlementForMembers(
  settlement: Settlement,
  memberIds: Set<string>
): boolean {
  return (
    typeof settlement.id === 'string' &&
    settlement.id.length > 0 &&
    settlement.fromMemberId !== settlement.toMemberId &&
    memberIds.has(settlement.fromMemberId) &&
    memberIds.has(settlement.toMemberId) &&
    Number.isInteger(settlement.amount) &&
    settlement.amount > 0
  );
}

/**
 * Computes original expense balances and applies completed settlements
 * to produce current outstanding balances in integer paise.
 */
export function calculateOutstandingBalances(
  members: readonly Member[],
  expenses: readonly Expense[],
  settlements: readonly Settlement[]
): OutstandingBalanceResult {
  const totalExpenditurePaise = calculateTotalExpenses(expenses);
  const contributions = calculateMemberContributions(members, expenses);
  const shares = calculateIndividualShares(totalExpenditurePaise, members);
  const originalBalances = calculateMemberBalances(members, contributions, shares);

  const paymentsMade: Record<string, number> = {};
  const paymentsReceived: Record<string, number> = {};
  const outstandingBalances: Record<string, number> = {};
  const memberIds = new Set<string>();

  for (const member of members) {
    memberIds.add(member.id);
    paymentsMade[member.id] = 0;
    paymentsReceived[member.id] = 0;
    outstandingBalances[member.id] = originalBalances[member.id] ?? 0;
  }

  for (const settlement of settlements) {
    if (!isValidSettlementForMembers(settlement, memberIds)) {
      continue;
    }
    paymentsMade[settlement.fromMemberId] += settlement.amount;
    paymentsReceived[settlement.toMemberId] += settlement.amount;
    outstandingBalances[settlement.fromMemberId] += settlement.amount;
    outstandingBalances[settlement.toMemberId] -= settlement.amount;
  }

  return {
    totalExpenditurePaise,
    originalBalances,
    paymentsMade,
    paymentsReceived,
    outstandingBalances,
  };
}

/**
 * Returns members with positive outstanding balances sorted descending.
 */
export function identifyCreditors(
  members: readonly Member[],
  outstandingBalances: Record<string, number>
): MemberSettlementStanding[] {
  return members
    .filter((m) => (outstandingBalances[m.id] ?? 0) > 0)
    .map((member) => ({
      member,
      amount: outstandingBalances[member.id],
    }))
    .sort((a, b) => {
      if (b.amount !== a.amount) {
        return b.amount - a.amount;
      }
      return a.member.id.localeCompare(b.member.id);
    });
}

/**
 * Returns members with negative outstanding balances (as positive debt amounts) sorted descending.
 */
export function identifyDebtors(
  members: readonly Member[],
  outstandingBalances: Record<string, number>
): MemberSettlementStanding[] {
  return members
    .filter((m) => (outstandingBalances[m.id] ?? 0) < 0)
    .map((member) => ({
      member,
      amount: Math.abs(outstandingBalances[member.id]),
    }))
    .sort((a, b) => {
      if (b.amount !== a.amount) {
        return b.amount - a.amount;
      }
      return a.member.id.localeCompare(b.member.id);
    });
}

/**
 * Deterministic O(N log N) greedy net-balance settlement algorithm.
 * Matches sorted debtors with sorted creditors without mutating stored data.
 */
export function generateSettlementPlan(group: Group): SettlementSuggestion[] {
  const { outstandingBalances } = calculateOutstandingBalances(
    group.members,
    group.expenses,
    group.settlements
  );

  const creditors = identifyCreditors(group.members, outstandingBalances).map((c) => ({
    id: c.member.id,
    remaining: c.amount,
  }));
  const debtors = identifyDebtors(group.members, outstandingBalances).map((d) => ({
    id: d.member.id,
    remaining: d.amount,
  }));

  const suggestions: SettlementSuggestion[] = [];
  let cIndex = 0;
  let dIndex = 0;

  while (cIndex < creditors.length && dIndex < debtors.length) {
    const creditor = creditors[cIndex];
    const debtor = debtors[dIndex];
    const transferAmount = Math.min(creditor.remaining, debtor.remaining);

    if (transferAmount > 0 && debtor.id !== creditor.id) {
      suggestions.push({
        id: `sug_${group.id}_${debtor.id}_${creditor.id}_${transferAmount}`,
        fromMemberId: debtor.id,
        toMemberId: creditor.id,
        amount: transferAmount,
      });
    }

    creditor.remaining -= transferAmount;
    debtor.remaining -= transferAmount;

    if (creditor.remaining === 0) {
      cIndex += 1;
    }
    if (debtor.remaining === 0) {
      dIndex += 1;
    }
  }

  return suggestions;
}

/**
 * Validates a proposed settlement against the latest group state and active settlement plan.
 */
export function validateSettlement(
  group: Group | null,
  fromMemberId: string,
  toMemberId: string,
  amountPaise: number
): { ok: boolean; error?: string } {
  if (!group) {
    return { ok: false, error: 'Group not found.' };
  }

  if (fromMemberId === toMemberId) {
    return { ok: false, error: 'Payer and receiver must be different members.' };
  }

  const fromExists = group.members.some((m) => m.id === fromMemberId);
  const toExists = group.members.some((m) => m.id === toMemberId);
  if (!fromExists || !toExists) {
    return { ok: false, error: 'Both payer and receiver must belong to this group.' };
  }

  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    return { ok: false, error: 'Settlement amount must be a positive integer.' };
  }

  const currentSuggestions = generateSettlementPlan(group);
  const matchingSuggestion = currentSuggestions.find(
    (s) =>
      s.fromMemberId === fromMemberId &&
      s.toMemberId === toMemberId &&
      s.amount === amountPaise
  );

  if (!matchingSuggestion) {
    return {
      ok: false,
      error:
        'This settlement suggestion is no longer current. Please review the refreshed plan.',
    };
  }

  return { ok: true };
}

/**
 * Computes the complete settlement overview for a group.
 */
export function calculateSettlementSummary(group: Group): SettlementSummary {
  const {
    totalExpenditurePaise,
    originalBalances,
    paymentsMade,
    paymentsReceived,
    outstandingBalances,
  } = calculateOutstandingBalances(
    group.members,
    group.expenses,
    group.settlements
  );

  const suggestedTransactions = generateSettlementPlan(group);

  let totalOutstandingPaise = 0;
  let remainingMembersCount = 0;

  for (const member of group.members) {
    const balance = outstandingBalances[member.id] ?? 0;
    if (balance > 0) {
      totalOutstandingPaise += balance;
    }
    if (balance !== 0) {
      remainingMembersCount += 1;
    }
  }

  const completedSettlementPaise = group.settlements.reduce(
    (sum, s) => sum + (Number.isInteger(s.amount) && s.amount > 0 ? s.amount : 0),
    0
  );

  return {
    totalExpenditurePaise,
    completedSettlementPaise,
    totalOutstandingPaise,
    suggestedTransactions,
    completedCount: group.settlements.length,
    remainingMembersCount,
    originalBalances,
    paymentsMade,
    paymentsReceived,
    outstandingBalances,
  };
}
