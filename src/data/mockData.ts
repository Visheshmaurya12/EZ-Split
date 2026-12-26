import type { BalanceOverview, GroupSummary } from '@/types';
import { DEFAULT_CURRENCY } from '@/utils/formatCurrency';

/**
 * Phase 1 visual preview data.
 * Kept strictly separate from application state so Phase 2+ can replace it with real storage.
 */
export const MOCK_BALANCE_OVERVIEW: BalanceOverview = {
  totalYouOwe: 850,
  totalYouGet: 2100,
  currency: DEFAULT_CURRENCY,
};

export const MOCK_GROUPS: GroupSummary[] = [
  {
    id: 'preview-goa-trip',
    name: 'Goa Weekend Trip',
    memberCount: 5,
    totalSpent: 18450,
    userBalance: 1650,
    lastActivity: 'Preview • 2h ago',
    iconName: 'airplane-outline',
  },
  {
    id: 'preview-flat-402',
    name: 'Flat 402 Utilities',
    memberCount: 3,
    totalSpent: 6200,
    userBalance: -850,
    lastActivity: 'Preview • Yesterday',
    iconName: 'home-outline',
  },
  {
    id: 'preview-friday-dinner',
    name: 'Friday Dinner Club',
    memberCount: 4,
    totalSpent: 3400,
    userBalance: 450,
    lastActivity: 'Preview • 3d ago',
    iconName: 'restaurant-outline',
  },
];
