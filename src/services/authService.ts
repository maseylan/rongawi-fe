import api from '@/lib/api';
import { AuthResponse, LoginInput, RegisterInput } from '@/types';

export const authService = {
  async login(data: LoginInput): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async register(data: Omit<RegisterInput, 'confirmPassword'>): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  }
};