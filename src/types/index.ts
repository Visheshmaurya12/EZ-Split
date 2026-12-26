/**
 * Core domain and UI types for EZ Split.
 * Phase 3 adds persistent Group, Member, Expense, and AppData models.
 */

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

/** Persistent Group Member model (Phase 3+) */
export interface Member {
  id: string;
  name: string;
  joinedAt: number;
}

/** Persistent Expense model (amounts stored in integer paise) */
export interface Expense {
  id: string;
  title: string;
  /** Monetary amount in integer paise (e.g., ₹100.50 = 10050) */
  amount: number;
  payerId: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

/** Completed settlement record (Phase 5+) */
export interface Settlement {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  /** Monetary amount in integer paise */
  amount: number;
  createdAt: number;
  note?: string;
}

/** Deterministic suggested payment (never persisted as completed) */
export interface SettlementSuggestion {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  /** Suggested amount in integer paise */
  amount: number;
}

/** Persistent Group model (Phase 3–5+) */
export interface Group {
  id: string;
  name: string;
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
  createdAt: number;
  updatedAt: number;
}

/** Root persisted application payload */
export interface AppData {
  version: number;
  groups: Group[];
  activeGroupId: string | null;
}

/** Phase 2 / Quick Split & preview types */
export interface GroupMember {
  id: string;
  name: string;
  initials: string;
  totalContributed: number;
  netBalance: number;
}

export interface ExpenseItem {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  paidById: string;
  paidByName: string;
  date: string;
  categoryIcon: string;
  notes?: string;
}

export interface ActivityItemData {
  id: string;
  expenseTitle: string;
  groupId: string;
  groupName: string;
  date: string;
  amount: number;
  paidByName: string;
}

export interface SettlementTransaction {
  id: string;
  groupId: string;
  fromMemberName: string;
  fromInitials: string;
  toMemberName: string;
  toInitials: string;
  amount: number;
}

export interface GroupSummary {
  id: string;
  name: string;
  iconName: string;
  memberCount: number;
  expenseCount: number;
  totalSpent: number;
  userBalance: number;
  lastActivity: string;
  members: GroupMember[];
}

export interface BalanceOverview {
  totalYouOwe: number;
  totalYouGet: number;
  currency: CurrencyCode;
}

export interface AppPreferences {
  currency: CurrencyCode;
  notificationsEnabled: boolean;
}

export interface QuickSplitParticipant {
  id: string;
  name: string;
}

export interface QuickSplitShare {
  id: string;
  name: string;
  amountPaise: number;
  amount: number;
}

export type TabRouteName = 'index' | 'groups' | 'quick-split' | 'profile';
