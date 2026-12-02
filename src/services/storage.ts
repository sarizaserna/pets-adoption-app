import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as MMKVModule from 'react-native-mmkv';

export const STORAGE_KEYS = {
  PREF_SPECIES_FILTER: 'pref_species_filter',
  PREF_COMPACT_VIEW: 'pref_compact_view',
  OFFLINE_PETS_CACHE: '@huellitas/offline_pets_cache',
  SECURE_SHELTER_TOKEN: 'huellitas_shelter_token',
} as const;

type SyncPrefStore = {
  getString: (key: string) => string | undefined;
  getBoolean: (key: string) => boolean | undefined;
  set: (key: string, value: string | boolean | number) => void;
};

const memoryPrefs = new Map<string, string | boolean | number>();

function createPreferenceStorage(): SyncPrefStore {
  try {
    const mod = MMKVModule as unknown as {
      createMMKV?: (cfg: { id: string }) => SyncPrefStore;
      MMKV?: new (cfg: { id: string }) => SyncPrefStore;
    };

    if (typeof mod.createMMKV === 'function') {
      return mod.createMMKV({ id: 'huellitas-preferences' });
    }
    if (typeof mod.MMKV === 'function') {
      return new mod.MMKV({ id: 'huellitas-preferences' });
    }
  } catch {
    // Si corre en Expo Go sin módulo nativo de MMKV, usa fallback en memoria
  }

  return {
    getString: (key) => {
      const val = memoryPrefs.get(key);
      return typeof val === 'string' ? val : undefined;
    },
    getBoolean: (key) => {
      const val = memoryPrefs.get(key);
      return typeof val === 'boolean' ? val : undefined;
    },
    set: (key, value) => {
      memoryPrefs.set(key, value);
    },
  };
}

export const mmkvStorage = createPreferenceStorage();

export const asyncCache = {
  async get<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  },

  async set<T>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key);
  },

  async set(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  },

  async remove(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};