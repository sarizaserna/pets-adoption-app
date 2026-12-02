import { create } from 'zustand';
import axios from 'axios';
import { secureStorage } from '../services/storage';

const ACCESS_TOKEN_KEY = 'auth_access_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const AUTH_BASE_URL = process.env.EXPO_PUBLIC_AUTH_URL || 'https://dummyjson.com';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  error: string | null;
  hydrateSession: () => Promise<void>;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<string | null>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isLoading: false,
  error: null,

  hydrateSession: async () => {
    set({ isLoading: true });
    try {
      const accessToken = await secureStorage.get(ACCESS_TOKEN_KEY);
      const refreshToken = await secureStorage.get(REFRESH_TOKEN_KEY);
      set({ accessToken, refreshToken });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (username, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await axios.post(`${AUTH_BASE_URL}/auth/login`, {
        username,
        password,
        expiresInMins: 30,
      });

      const accessToken: string = data.accessToken ?? data.token ?? '';
      const refreshToken: string = data.refreshToken ?? '';

      if (accessToken) {
        await secureStorage.set(ACCESS_TOKEN_KEY, accessToken);
      }
      if (refreshToken) {
        await secureStorage.set(REFRESH_TOKEN_KEY, refreshToken);
      }

      set({
        user: {
          id: data.id,
          username: data.username,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
        },
        accessToken: accessToken || null,
        refreshToken: refreshToken || null,
        isLoading: false,
      });

      return true;
    } catch {
      set({
        error: 'Usuario o contraseña incorrectos.',
        isLoading: false,
      });
      return false;
    }
  },

  logout: async () => {
    await secureStorage.remove(ACCESS_TOKEN_KEY);
    await secureStorage.remove(REFRESH_TOKEN_KEY);
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      error: null,
    });
  },

  refreshTokens: async () => {
    const currentRefresh = get().refreshToken ?? (await secureStorage.get(REFRESH_TOKEN_KEY));
    if (!currentRefresh) {
      await get().logout();
      return null;
    }

    try {
      const { data } = await axios.post(`${AUTH_BASE_URL}/auth/refresh`, {
        refreshToken: currentRefresh,
        expiresInMins: 30,
      });

      const nextAccess: string = data.accessToken ?? data.token ?? '';
      const nextRefresh: string = data.refreshToken ?? currentRefresh;

      if (nextAccess) {
        await secureStorage.set(ACCESS_TOKEN_KEY, nextAccess);
      }
      if (nextRefresh) {
        await secureStorage.set(REFRESH_TOKEN_KEY, nextRefresh);
      }

      set({
        accessToken: nextAccess || null,
        refreshToken: nextRefresh || null,
      });

      return nextAccess || null;
    } catch {
      await get().logout();
      return null;
    }
  },
}));