import type { AppData, Expense, Group, Member, Settlement } from '@/types';
import { generateSettlementPlan } from '@/utils/settlement';

export interface AppState {
  groups: Group[];
  activeGroupId: string | null;
  isLoading: boolean;
  hasHydrated: boolean;
  storageError: string | null;
}

export const INITIAL_APP_STATE: AppState = {
  groups: [],
  activeGroupId: null,
  isLoading: true,
  hasHydrated: false,
  storageError: null,
};

export type AppAction =
  | { type: 'LOAD_DATA'; payload: AppData }
  | { type: 'CREATE_GROUP'; payload: Group }
  | { type: 'UPDATE_GROUP'; payload: { groupId: string; name: string; updatedAt: number } }
  | { type: 'DELETE_GROUP'; payload: { groupId: string } }
  | { type: 'ADD_MEMBER'; payload: { groupId: string; member: Member; updatedAt: number } }
  | {
      type: 'UPDATE_MEMBER';
      payload: { groupId: string; memberId: string; name: string; updatedAt: number };
    }
  | {
      type: 'REMOVE_MEMBER';
      payload: { groupId: string; memberId: string; updatedAt: number };
    }
  | { type: 'ADD_EXPENSE'; payload: { groupId: string; expense: Expense; updatedAt: number } }
  | {
      type: 'UPDATE_EXPENSE';
      payload: { groupId: string; expense: Expense; updatedAt: number };
    }
  | {
      type: 'DELETE_EXPENSE';
      payload: { groupId: string; expenseId: string; updatedAt: number };
    }
  | {
      type: 'ADD_SETTLEMENT';
      payload: { groupId: string; settlement: Settlement; updatedAt: number };
    }
  | {
      type: 'DELETE_SETTLEMENT';
      payload: { groupId: string; settlementId: string; updatedAt: number };
    }
  | { type: 'SET_ACTIVE_GROUP'; payload: { groupId: string | null } }
  | { type: 'CLEAR_ALL_DATA' }
  | { type: 'SET_STORAGE_ERROR'; payload: string | null };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_DATA': {
      const { groups, activeGroupId } = action.payload;
      const validActiveId =
        activeGroupId && groups.some((g) => g.id === activeGroupId)
          ? activeGroupId
          : (groups[0]?.id ?? null);

      return {
        ...state,
        groups,
        activeGroupId: validActiveId,
        isLoading: false,
        hasHydrated: true,
        storageError: null,
      };
    }

    case 'CREATE_GROUP': {
      const newGroup = action.payload;
      return {
        ...state,
        groups: [newGroup, ...state.groups],
        activeGroupId: newGroup.id,
        storageError: null,
      };
    }

    case 'UPDATE_GROUP': {
      const { groupId, name, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) =>
          group.id === groupId ? { ...group, name, updatedAt } : group
        ),
        storageError: null,
      };
    }

    case 'DELETE_GROUP': {
      const { groupId } = action.payload;
      const remaining = state.groups.filter((group) => group.id !== groupId);
      const nextActiveGroupId =
        state.activeGroupId === groupId
          ? (remaining[0]?.id ?? null)
          : state.activeGroupId;

      return {
        ...state,
        groups: remaining,
        activeGroupId: nextActiveGroupId,
        storageError: null,
      };
    }

    case 'ADD_MEMBER': {
      const { groupId, member, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          if (group.expenses.length > 0 || group.settlements.length > 0) {
            return group;
          }
          return {
            ...group,
            members: [...group.members, member],
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'UPDATE_MEMBER': {
      const { groupId, memberId, name, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) =>
          group.id === groupId
            ? {
                ...group,
                members: group.members.map((member) =>
                  member.id === memberId ? { ...member, name } : member
                ),
                updatedAt,
              }
            : group
        ),
        storageError: null,
      };
    }

    case 'REMOVE_MEMBER': {
      const { groupId, memberId, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          // Phase 5 rule: prevent member deletion once expenses or settlements exist
          if (group.expenses.length > 0 || group.settlements.length > 0) {
            return group;
          }
          return {
            ...group,
            members: group.members.filter((member) => member.id !== memberId),
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'ADD_EXPENSE': {
      const { groupId, expense, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          const payerExists = group.members.some((m) => m.id === expense.payerId);
          if (!payerExists) {
            return group;
          }
          return {
            ...group,
            expenses: [expense, ...group.expenses],
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'UPDATE_EXPENSE': {
      const { groupId, expense, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          const payerExists = group.members.some((m) => m.id === expense.payerId);
          const expenseExists = group.expenses.some((e) => e.id === expense.id);
          if (!payerExists || !expenseExists) {
            return group;
          }
          return {
            ...group,
            expenses: group.expenses.map((existing) =>
              existing.id === expense.id ? expense : existing
            ),
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'DELETE_EXPENSE': {
      const { groupId, expenseId, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          const exists = group.expenses.some((e) => e.id === expenseId);
          if (!exists) {
            return group;
          }
          return {
            ...group,
            expenses: group.expenses.filter((e) => e.id !== expenseId),
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'ADD_SETTLEMENT': {
      const { groupId, settlement, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          if (
            settlement.id.length === 0 ||
            settlement.fromMemberId === settlement.toMemberId ||
            !Number.isInteger(settlement.amount) ||
            settlement.amount <= 0 ||
            !Number.isFinite(settlement.createdAt) ||
            (group.settlements ?? []).some((existing) => existing.id === settlement.id)
          ) {
            return group;
          }
          const fromExists = group.members.some((m) => m.id === settlement.fromMemberId);
          const toExists = group.members.some((m) => m.id === settlement.toMemberId);
          if (!fromExists || !toExists) {
            return group;
          }
          const isCurrentSuggestion = generateSettlementPlan(group).some(
            (suggestion) =>
              suggestion.fromMemberId === settlement.fromMemberId &&
              suggestion.toMemberId === settlement.toMemberId &&
              suggestion.amount === settlement.amount
          );
          if (!isCurrentSuggestion) {
            return group;
          }
          return {
            ...group,
            settlements: [settlement, ...(group.settlements ?? [])],
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'DELETE_SETTLEMENT': {
      const { groupId, settlementId, updatedAt } = action.payload;
      return {
        ...state,
        groups: state.groups.map((group) => {
          if (group.id !== groupId) {
            return group;
          }
          const settlements = group.settlements ?? [];
          if (!settlements.some((s) => s.id === settlementId)) {
            return group;
          }
          return {
            ...group,
            settlements: settlements.filter((s) => s.id !== settlementId),
            updatedAt,
          };
        }),
        storageError: null,
      };
    }

    case 'SET_ACTIVE_GROUP': {
      const { groupId } = action.payload;
      if (groupId === null) {
        return { ...state, activeGroupId: null };
      }
      const exists = state.groups.some((group) => group.id === groupId);
      if (!exists) {
        return state;
      }
      return {
        ...state,
        activeGroupId: groupId,
      };
    }

    case 'CLEAR_ALL_DATA': {
      return {
        ...state,
        groups: [],
        activeGroupId: null,
        storageError: null,
      };
    }

    case 'SET_STORAGE_ERROR': {
      return {
        ...state,
        storageError: action.payload,
      };
    }

    default:
      return state;
  }
}
