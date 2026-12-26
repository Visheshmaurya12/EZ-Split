import type { AppData, Expense, Group, Member } from '@/types';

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
        groups: state.groups.map((group) =>
          group.id === groupId
            ? {
                ...group,
                members: [...group.members, member],
                updatedAt,
              }
            : group
        ),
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
          // Phase 4 rule: prevent member deletion once a group has recorded expenses
          if (group.expenses.length > 0) {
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
