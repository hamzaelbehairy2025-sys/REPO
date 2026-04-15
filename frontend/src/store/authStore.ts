'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '@/lib/api';

export interface User {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: 'admin' | 'user' | 'moderator';
  isActive: boolean;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username?: string) => Promise<void>;
  logout: () => Promise<void>;
  setTokenAndUser: (token: string, user: User) => void;
  fetchMe: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,

      setTokenAndUser: (token: string, user: User) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', token);
        }
        set({
          accessToken: token,
          user,
          isAuthenticated: true,
          isAdmin: user.role === 'admin',
        });
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const res = await api.auth.login({ email, password }) as any;
          const { accessToken, user } = res.data;
          get().setTokenAndUser(accessToken, user);
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (email: string, password: string, username?: string) => {
        set({ isLoading: true });
        try {
          const res = await api.auth.register({ email, password, username }) as any;
          const { accessToken, user } = res.data;
          get().setTokenAndUser(accessToken, user);
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await api.auth.logout();
        } catch {}
        get().clearAuth();
      },

      fetchMe: async () => {
        const token = get().accessToken;
        if (!token) return;
        try {
          const res = await api.auth.me() as any;
          set({
            user: res.data,
            isAuthenticated: true,
            isAdmin: res.data?.role === 'admin',
          });
        } catch {
          get().clearAuth();
        }
      },

      clearAuth: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
        }
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isAdmin: false,
        });
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
        isAdmin: state.isAdmin,
      }),
    },
  ),
);
