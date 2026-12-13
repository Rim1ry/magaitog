import AsyncStorage from '@react-native-async-storage/async-storage';

import { PersistedVisitState } from '@/types';

const DEFAULT_STORAGE_KEY = 'forma:visit:v1';

export interface VisitStorage {
  load(): Promise<PersistedVisitState | null>;
  save(state: PersistedVisitState): Promise<void>;
  clear(): Promise<void>;
}

function getWebStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidPersistedState(raw: unknown): raw is PersistedVisitState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<PersistedVisitState>;
  if (candidate.version !== 1) return false;
  if (typeof candidate.exhibitionId !== 'string') return false;
  if (!candidate.settings || typeof candidate.settings !== 'object') return false;
  if (!Array.isArray(candidate.completedWorkIds)) return false;
  if (!Array.isArray(candidate.favoriteWorkIds)) return false;
  return true;
}

export function createAsyncVisitStorage(
  storageKey: string = DEFAULT_STORAGE_KEY
): VisitStorage {
  return {
    async load(): Promise<PersistedVisitState | null> {
      const webStorage = getWebStorage();
      const raw = webStorage
        ? webStorage.getItem(storageKey)
        : await AsyncStorage.getItem(storageKey);

      if (!raw) return null;

      try {
        const parsed: unknown = JSON.parse(raw);
        return isValidPersistedState(parsed) ? parsed : null;
      } catch {
        return null;
      }
    },

    async save(state: PersistedVisitState): Promise<void> {
      const serialized = JSON.stringify(state);
      const webStorage = getWebStorage();
      if (webStorage) {
        webStorage.setItem(storageKey, serialized);
        return;
      }
      await AsyncStorage.setItem(storageKey, serialized);
    },

    async clear(): Promise<void> {
      const webStorage = getWebStorage();
      if (webStorage) {
        webStorage.removeItem(storageKey);
        return;
      }
      await AsyncStorage.removeItem(storageKey);
    },
  };
}

export const defaultVisitStorage: VisitStorage = createAsyncVisitStorage();
