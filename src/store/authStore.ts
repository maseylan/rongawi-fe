// src/store/authStore.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthStore {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  isAuthenticated: () => boolean;
}

function setCookie(name: string, value: string, days = 1) {
  const expires = new Date(Date.now() + days * 86400000).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      setAuth: (user, token) => {
        // Simpan ke cookie untuk middleware + localStorage untuk axios
        setCookie('access_token', token, 1);
        localStorage.setItem('access_token', token);
        set({ user, token });
      },

      clearAuth: () => {
        deleteCookie('access_token');
        localStorage.removeItem('access_token');
        set({ user: null, token: null });
      },

      isAuthenticated: () => !!get().token
    }),
    { name: 'auth-store' }
  )
);