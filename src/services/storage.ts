import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppData, Expense, Group, Member } from '@/types';

export const STORAGE_KEY = 'ezsplit.v1';
export const APP_DATA_VERSION = 1;

export const DEFAULT_APP_DATA: AppData = {
  version: APP_DATA_VERSION,
  groups: [],
  activeGroupId: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidMember(value: unknown): value is Member {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.joinedAt === 'number' &&
    Number.isFinite(value.joinedAt)
  );
}

function isValidExpense(value: unknown): value is Expense {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    typeof value.payerId === 'string' &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt)
  );
}

function sanitizeGroup(value: unknown): Group | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    typeof value.name !== 'string' ||
    value.name.trim().length === 0 ||
    !Array.isArray(value.members) ||
    !Array.isArray(value.expenses) ||
    typeof value.createdAt !== 'number' ||
    typeof value.updatedAt !== 'number'
  ) {
    return null;
  }

  return {
    id: value.id,
    name: value.name.trim(),
    members: value.members.filter(isValidMember),
    expenses: value.expenses.filter(isValidExpense),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

/**
 * Validates and normalizes parsed storage data so malformed fields never crash the app.
 */
export function sanitizeAppData(raw: unknown): AppData {
  if (!isRecord(raw) || !Array.isArray(raw.groups)) {
    return { ...DEFAULT_APP_DATA, groups: [] };
  }

  const groups = raw.groups
    .map(sanitizeGroup)
    .filter((group): group is Group => group !== null);

  const rawActiveId =
    typeof raw.activeGroupId === 'string' ? raw.activeGroupId : null;
  const activeExists = rawActiveId !== null && groups.some((g) => g.id === rawActiveId);

  return {
    version: typeof raw.version === 'number' ? raw.version : APP_DATA_VERSION,
    groups,
    activeGroupId: activeExists ? rawActiveId : (groups[0]?.id ?? null),
  };
}

/**
 * Loads saved application data from AsyncStorage.
 * Returns default state if storage is empty or contains malformed JSON.
 */
export async function loadAppData(): Promise<AppData> {
  try {
    const serialized = await AsyncStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return { ...DEFAULT_APP_DATA, groups: [] };
    }
    const parsed: unknown = JSON.parse(serialized);
    return sanitizeAppData(parsed);
  } catch {
    return { ...DEFAULT_APP_DATA, groups: [] };
  }
}

/**
 * Persists application data to AsyncStorage.
 */
export async function saveAppData(data: AppData): Promise<void> {
  const payload: AppData = {
    version: data.version ?? APP_DATA_VERSION,
    groups: data.groups,
    activeGroupId: data.activeGroupId,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

/**
 * Clears all persisted EZ Split data from AsyncStorage.
 */
export async function clearAppData(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

/**
 * Initializes application data on startup without overwriting valid saved state.
 */
export async function initializeAppData(): Promise<AppData> {
  const existing = await loadAppData();
  return existing;
}
