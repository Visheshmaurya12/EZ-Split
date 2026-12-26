import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AppData, Expense, Group, Member, Settlement } from '@/types';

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

function sanitizeExpense(value: unknown): Expense | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    typeof value.title !== 'string' ||
    value.title.trim().length === 0 ||
    typeof value.amount !== 'number' ||
    !Number.isFinite(value.amount) ||
    value.amount <= 0 ||
    typeof value.payerId !== 'string' ||
    value.payerId.length === 0 ||
    typeof value.createdAt !== 'number' ||
    !Number.isFinite(value.createdAt)
  ) {
    return null;
  }

  const updatedAt =
    typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt)
      ? value.updatedAt
      : value.createdAt;

  return {
    id: value.id,
    title: value.title.trim(),
    amount: Math.round(value.amount),
    payerId: value.payerId,
    notes: typeof value.notes === 'string' && value.notes.trim() ? value.notes.trim() : undefined,
    createdAt: value.createdAt,
    updatedAt,
  };
}

function sanitizeSettlement(
  value: unknown,
  memberIds: Set<string>
): Settlement | null {
  if (!isRecord(value)) {
    return null;
  }
  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    typeof value.fromMemberId !== 'string' ||
    typeof value.toMemberId !== 'string' ||
    value.fromMemberId === value.toMemberId ||
    !memberIds.has(value.fromMemberId) ||
    !memberIds.has(value.toMemberId) ||
    typeof value.amount !== 'number' ||
    !Number.isInteger(value.amount) ||
    value.amount <= 0 ||
    typeof value.createdAt !== 'number' ||
    !Number.isFinite(value.createdAt)
  ) {
    return null;
  }

  return {
    id: value.id,
    fromMemberId: value.fromMemberId,
    toMemberId: value.toMemberId,
    amount: value.amount,
    createdAt: value.createdAt,
    note: typeof value.note === 'string' && value.note.trim() ? value.note.trim() : undefined,
  };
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

  const members = value.members.filter(isValidMember);
  const memberIds = new Set(members.map((m) => m.id));
  const expenses = value.expenses
    .map(sanitizeExpense)
    .filter((exp): exp is Expense => exp !== null && memberIds.has(exp.payerId));
  const settlements: Settlement[] = [];
  const settlementIds = new Set<string>();
  if (Array.isArray(value.settlements)) {
    for (const rawSettlement of value.settlements) {
      const settlement = sanitizeSettlement(rawSettlement, memberIds);
      if (settlement && !settlementIds.has(settlement.id)) {
        settlements.push(settlement);
        settlementIds.add(settlement.id);
      }
    }
  }

  return {
    id: value.id,
    name: value.name.trim(),
    members,
    expenses,
    settlements,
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
