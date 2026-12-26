import type { Expense, Group, Member } from '@/types';

export interface MemberCalculationDetail {
  member: Member;
  contributedPaise: number;
  sharePaise: number;
  balancePaise: number;
}

export interface GroupCalculationSummary {
  totalExpensesPaise: number;
  expenseCount: number;
  memberCount: number;
  contributions: Record<string, number>;
  shares: Record<string, number>;
  balances: Record<string, number>;
  totalOutstandingPaise: number;
  memberDetails: MemberCalculationDetail[];
}

/**
 * Sums all valid expense amounts in integer paise.
 */
export function calculateTotalExpenses(expenses: readonly Expense[]): number {
  let total = 0;
  for (const expense of expenses) {
    if (Number.isFinite(expense.amount) && expense.amount > 0) {
      total += Math.round(expense.amount);
    }
  }
  return total;
}

/**
 * Computes total amount paid by each member (in integer paise).
 */
export function calculateMemberContributions(
  members: readonly Member[],
  expenses: readonly Expense[]
): Record<string, number> {
  const contributions: Record<string, number> = {};
  for (const member of members) {
    contributions[member.id] = 0;
  }

  for (const expense of expenses) {
    if (
      Number.isFinite(expense.amount) &&
      expense.amount > 0 &&
      Object.prototype.hasOwnProperty.call(contributions, expense.payerId)
    ) {
      contributions[expense.payerId] += Math.round(expense.amount);
    }
  }

  return contributions;
}

/**
 * Divides totalPaise equally among members with deterministic remainder distribution.
 * The sum of all shares always equals totalPaise exactly.
 */
export function calculateIndividualShares(
  totalPaise: number,
  members: readonly Member[]
): Record<string, number> {
  const shares: Record<string, number> = {};
  const count = members.length;

  if (count === 0) {
    return shares;
  }

  const safeTotal = Number.isFinite(totalPaise) && totalPaise > 0 ? Math.round(totalPaise) : 0;
  const baseShare = Math.floor(safeTotal / count);
  const remainder = safeTotal % count;

  members.forEach((member, index) => {
    shares[member.id] = baseShare + (index < remainder ? 1 : 0);
  });

  return shares;
}

/**
 * Computes net balance per member: Balance[i] = Contribution[i] - Share[i].
 * Positive -> member receives money; Negative -> member owes money; 0 -> settled.
 */
export function calculateMemberBalances(
  members: readonly Member[],
  contributions: Record<string, number>,
  shares: Record<string, number>
): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const member of members) {
    const contributed = contributions[member.id] ?? 0;
    const share = shares[member.id] ?? 0;
    balances[member.id] = contributed - share;
  }
  return balances;
}

/**
 * Computes full group financial summary in integer paise.
 */
export function calculateGroupSummary(group: Group): GroupCalculationSummary {
  const { members, expenses } = group;
  const totalExpensesPaise = calculateTotalExpenses(expenses);
  const contributions = calculateMemberContributions(members, expenses);
  const shares = calculateIndividualShares(totalExpensesPaise, members);
  const balances = calculateMemberBalances(members, contributions, shares);

  let totalOutstandingPaise = 0;
  const memberDetails: MemberCalculationDetail[] = members.map((member) => {
    const contributedPaise = contributions[member.id] ?? 0;
    const sharePaise = shares[member.id] ?? 0;
    const balancePaise = balances[member.id] ?? 0;

    if (balancePaise > 0) {
      totalOutstandingPaise += balancePaise;
    }

    return {
      member,
      contributedPaise,
      sharePaise,
      balancePaise,
    };
  });

  return {
    totalExpensesPaise,
    expenseCount: expenses.length,
    memberCount: members.length,
    contributions,
    shares,
    balances,
    totalOutstandingPaise,
    memberDetails,
  };
}

/**
 * Identifies the primary user member in a group ("You" if present, otherwise first member)
 * and returns their current outstanding balance in integer paise (factoring in completed settlements).
 */
export function getUserBalanceInGroup(group: Group): number {
  if (group.members.length === 0 || group.expenses.length === 0) {
    return 0;
  }
  const summary = calculateGroupSummary(group);
  const primaryMember =
    group.members.find((m) => m.name.trim().toLowerCase() === 'you') ??
    group.members[0];

  let balance = summary.balances[primaryMember.id] ?? 0;
  const memberIds = new Set(group.members.map((m) => m.id));

  for (const settlement of group.settlements ?? []) {
    if (
      settlement.fromMemberId !== settlement.toMemberId &&
      memberIds.has(settlement.fromMemberId) &&
      memberIds.has(settlement.toMemberId) &&
      Number.isInteger(settlement.amount) &&
      settlement.amount > 0
    ) {
      if (settlement.fromMemberId === primaryMember.id) {
        balance += settlement.amount;
      } else if (settlement.toMemberId === primaryMember.id) {
        balance -= settlement.amount;
      }
    }
  }

  return balance;
}

/**
 * Aggregates Total You Owe and Total You Get across all groups independently
 * without offsetting debts between unrelated groups.
 */
export function calculateOverallUserTotals(groups: readonly Group[]): {
  totalYouOwePaise: number;
  totalYouGetPaise: number;
} {
  let totalYouOwePaise = 0;
  let totalYouGetPaise = 0;

  for (const group of groups) {
    const balance = getUserBalanceInGroup(group);
    if (balance < 0) {
      totalYouOwePaise += Math.abs(balance);
    } else if (balance > 0) {
      totalYouGetPaise += balance;
    }
  }

  return { totalYouOwePaise, totalYouGetPaise };
}
