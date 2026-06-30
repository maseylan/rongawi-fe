'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { MOCK_TOKEN } from '@/lib/mockData';

const IS_MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';
const MOCK_USER = { id: 'usr_demo01', email: 'demo@rongawi.ai' };

export default function MockHydrator() {
  const { user, setAuth } = useAuthStore();

  useEffect(() => {
    if (!IS_MOCK) return;
    if (user) return;

    // Cookie sudah di-set oleh middleware, hydrate Zustand store
    setAuth(MOCK_USER, MOCK_TOKEN);
  }, [user, setAuth]);

  return null;
}
