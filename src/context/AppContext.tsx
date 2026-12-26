import React, { createContext, useCallback, useEffect, useMemo, useReducer } from 'react';

import { appReducer, INITIAL_APP_STATE } from '@/context/appReducer';
import {
  APP_DATA_VERSION,
  clearAppData,
  initializeAppData,
  saveAppData,
} from '@/services/storage';
import type { Group, Member } from '@/types';
import { generateUniqueId, normalizeName } from '@/utils/id';

export interface ActionResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface AppContextValue {
  groups: Group[];
  activeGroupId: string | null;
  activeGroup: Group | null;
  isLoading: boolean;
  storageError: string | null;
  getGroupById: (groupId?: string | null) => Group | null;
  createGroup: (name: string, memberNames: string[]) => ActionResult<Group>;
  updateGroupName: (groupId: string, name: string) => ActionResult;
  deleteGroup: (groupId: string) => void;
  addMember: (groupId: string, memberName: string) => ActionResult<Member>;
  updateMember: (groupId: string, memberId: string, name: string) => ActionResult;
  removeMember: (groupId: string, memberId: string) => ActionResult;
  setActiveGroup: (groupId: string | null) => void;
  clearAllData: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_APP_STATE);

  // Hydrate state from AsyncStorage on startup
  useEffect(() => {
    let isMounted = true;
    initializeAppData()
      .then((data) => {
        if (isMounted) {
          dispatch({ type: 'LOAD_DATA', payload: data });
        }
      })
      .catch(() => {
        if (isMounted) {
          dispatch({
            type: 'LOAD_DATA',
            payload: { version: APP_DATA_VERSION, groups: [], activeGroupId: null },
          });
          dispatch({
            type: 'SET_STORAGE_ERROR',
            payload: 'Could not load saved groups. Starting with a clean workspace.',
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Persist changes automatically after initial hydration completes
  useEffect(() => {
    if (!state.hasHydrated) {
      return;
    }

    saveAppData({
      version: APP_DATA_VERSION,
      groups: state.groups,
      activeGroupId: state.activeGroupId,
    }).catch(() => {
      dispatch({
        type: 'SET_STORAGE_ERROR',
        payload: 'Unable to save changes locally. Please try again.',
      });
    });
  }, [state.groups, state.activeGroupId, state.hasHydrated]);

  const getGroupById = useCallback(
    (groupId?: string | null): Group | null => {
      if (!groupId) {
        return null;
      }
      return state.groups.find((group) => group.id === groupId) ?? null;
    },
    [state.groups]
  );

  const activeGroup = useMemo(
    () => getGroupById(state.activeGroupId),
    [getGroupById, state.activeGroupId]
  );

  const createGroup = useCallback(
    (name: string, memberNames: string[]): ActionResult<Group> => {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        return { ok: false, error: 'Group name must be at least 2 characters.' };
      }

      const cleanedMembers: string[] = [];
      const seen = new Set<string>();

      for (const raw of memberNames) {
        const trimmed = raw.trim();
        if (!trimmed) {
          continue;
        }
        const normalized = normalizeName(trimmed);
        if (seen.has(normalized)) {
          return {
            ok: false,
            error: `Duplicate member name "${trimmed}" is not allowed.`,
          };
        }
        seen.add(normalized);
        cleanedMembers.push(trimmed);
      }

      if (cleanedMembers.length === 0) {
        return { ok: false, error: 'Add at least 1 member to create a group.' };
      }

      const now = Date.now();
      const members: Member[] = cleanedMembers.map((memberName) => ({
        id: generateUniqueId('mem'),
        name: memberName,
        joinedAt: now,
      }));

      const newGroup: Group = {
        id: generateUniqueId('grp'),
        name: trimmedName,
        members,
        expenses: [],
        createdAt: now,
        updatedAt: now,
      };

      dispatch({ type: 'CREATE_GROUP', payload: newGroup });
      return { ok: true, data: newGroup };
    },
    []
  );

  const updateGroupName = useCallback(
    (groupId: string, name: string): ActionResult => {
      const trimmed = name.trim();
      if (trimmed.length < 2) {
        return { ok: false, error: 'Group name must be at least 2 characters.' };
      }

      const target = state.groups.find((g) => g.id === groupId);
      if (!target) {
        return { ok: false, error: 'Group not found.' };
      }

      dispatch({
        type: 'UPDATE_GROUP',
        payload: { groupId, name: trimmed, updatedAt: Date.now() },
      });
      return { ok: true };
    },
    [state.groups]
  );

  const deleteGroup = useCallback((groupId: string) => {
    dispatch({ type: 'DELETE_GROUP', payload: { groupId } });
  }, []);

  const addMember = useCallback(
    (groupId: string, memberName: string): ActionResult<Member> => {
      const trimmed = memberName.trim();
      if (!trimmed) {
        return { ok: false, error: 'Enter a member name.' };
      }

      const group = state.groups.find((g) => g.id === groupId);
      if (!group) {
        return { ok: false, error: 'Group not found.' };
      }

      const normalized = normalizeName(trimmed);
      const duplicate = group.members.some(
        (m) => normalizeName(m.name) === normalized
      );
      if (duplicate) {
        return {
          ok: false,
          error: `${trimmed} is already a member of this group.`,
        };
      }

      const now = Date.now();
      const newMember: Member = {
        id: generateUniqueId('mem'),
        name: trimmed,
        joinedAt: now,
      };

      dispatch({
        type: 'ADD_MEMBER',
        payload: { groupId, member: newMember, updatedAt: now },
      });
      return { ok: true, data: newMember };
    },
    [state.groups]
  );

  const updateMember = useCallback(
    (groupId: string, memberId: string, name: string): ActionResult => {
      const trimmed = name.trim();
      if (!trimmed) {
        return { ok: false, error: 'Member name cannot be empty.' };
      }

      const group = state.groups.find((g) => g.id === groupId);
      if (!group) {
        return { ok: false, error: 'Group not found.' };
      }

      const normalized = normalizeName(trimmed);
      const duplicate = group.members.some(
        (m) => m.id !== memberId && normalizeName(m.name) === normalized
      );
      if (duplicate) {
        return {
          ok: false,
          error: `${trimmed} is already in this group.`,
        };
      }

      dispatch({
        type: 'UPDATE_MEMBER',
        payload: { groupId, memberId, name: trimmed, updatedAt: Date.now() },
      });
      return { ok: true };
    },
    [state.groups]
  );

  const removeMember = useCallback(
    (groupId: string, memberId: string): ActionResult => {
      const group = state.groups.find((g) => g.id === groupId);
      if (!group) {
        return { ok: false, error: 'Group not found.' };
      }

      const hasExpense = group.expenses.some((e) => e.payerId === memberId);
      if (hasExpense) {
        return {
          ok: false,
          error: 'Cannot remove a member who has recorded expenses.',
        };
      }

      dispatch({
        type: 'REMOVE_MEMBER',
        payload: { groupId, memberId, updatedAt: Date.now() },
      });
      return { ok: true };
    },
    [state.groups]
  );

  const setActiveGroup = useCallback((groupId: string | null) => {
    dispatch({ type: 'SET_ACTIVE_GROUP', payload: { groupId } });
  }, []);

  const clearAllData = useCallback(async () => {
    await clearAppData();
    dispatch({ type: 'CLEAR_ALL_DATA' });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      groups: state.groups,
      activeGroupId: state.activeGroupId,
      activeGroup,
      isLoading: state.isLoading,
      storageError: state.storageError,
      getGroupById,
      createGroup,
      updateGroupName,
      deleteGroup,
      addMember,
      updateMember,
      removeMember,
      setActiveGroup,
      clearAllData,
    }),
    [
      state.groups,
      state.activeGroupId,
      activeGroup,
      state.isLoading,
      state.storageError,
      getGroupById,
      createGroup,
      updateGroupName,
      deleteGroup,
      addMember,
      updateMember,
      removeMember,
      setActiveGroup,
      clearAllData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
