/**
 * Core domain and UI types for EZ Split.
 * Prepared for Phase 1 and extensible for upcoming phases.
 */

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export interface GroupSummary {
  id: string;
  name: string;
  memberCount: number;
  totalSpent: number;
  /** Positive means you get back; negative means you owe; 0 means settled. */
  userBalance: number;
  lastActivity: string;
  iconName: string;
}

export interface BalanceOverview {
  totalYouOwe: number;
  totalYouGet: number;
  currency: CurrencyCode;
}

export interface AppPreferences {
  currency: CurrencyCode;
}

export type TabRouteName = 'index' | 'groups' | 'quick-split' | 'profile';
