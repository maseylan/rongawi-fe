'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { LoginInput, RegisterInput } from '@/types';
import { AxiosError } from 'axios';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginInput) => authService.login(data),
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      router.push('/chat');
      router.refresh();
    },
    onError: (err: AxiosError<{ error: string }>) => {
      // Hapus console.error, biarkan isError di komponen yang handle UI
      const message = err.response?.data?.error ?? err.message ?? 'Login gagal';
      console.log('Login error:', message); // pakai log bukan error agar tidak trigger Next.js overlay
    }
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: Omit<RegisterInput, 'confirmPassword'>) =>
      authService.register(data),
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      router.push('/chat');
      router.refresh();
    },
    onError: (err: AxiosError<{ error: string }>) => {
      console.log('Register error:', err.response?.data?.error ?? err.message);
    }
  });
}

export function useLogout() {
  const { clearAuth } = useAuthStore();
  const router = useRouter();

  return () => {
    clearAuth();
    router.push('/login');
    router.refresh();
  };
}