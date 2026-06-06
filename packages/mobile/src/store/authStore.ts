import {create} from 'zustand';
import type {User, AuthResponse} from '@ecom/shared';
import {api, saveToken, clearToken} from '../services/api';
import {createMMKV} from 'react-native-mmkv';

const tokenStorage = createMMKV({id: 'ecom-auth'});

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  hydrate: () => {
    const token = tokenStorage.getString('token') ?? null;
    const userJson = tokenStorage.getString('user') ?? null;
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson) as User;
        set({token, user});
      } catch {
        // corrupted storage — start fresh
        tokenStorage.remove('token');
        tokenStorage.remove('user');
      }
    }
  },

  login: async (email, password) => {
    set({isLoading: true, error: null});
    try {
      const data = await api.post<AuthResponse>('/api/auth/login', {email, password});
      saveToken(data.token);
      tokenStorage.set('user', JSON.stringify(data.user));
      set({user: data.user, token: data.token, isLoading: false});
    } catch (err) {
      set({isLoading: false, error: (err as Error).message});
      throw err;
    }
  },

  signup: async (name, email, password, phone) => {
    set({isLoading: true, error: null});
    try {
      const data = await api.post<AuthResponse>('/api/auth/signup', {
        name, email, password, phone,
      });
      saveToken(data.token);
      tokenStorage.set('user', JSON.stringify(data.user));
      set({user: data.user, token: data.token, isLoading: false});
    } catch (err) {
      set({isLoading: false, error: (err as Error).message});
      throw err;
    }
  },

  logout: () => {
    clearToken();
    tokenStorage.remove('user');
    set({user: null, token: null, error: null});
  },

  clearError: () => set({error: null}),
}));
