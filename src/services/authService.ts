import api from '@/lib/api';
import { AuthResponse, LoginInput, RegisterInput } from '@/types';
import { MOCK_USERS, MOCK_TOKEN, delay } from '@/lib/mockData';

const IS_MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

export const authService = {
  async login(data: LoginInput): Promise<AuthResponse> {
    if (IS_MOCK) {
      await delay(600);
      const entry = MOCK_USERS[data.email];
      if (!entry || entry.password !== data.password) {
        throw { response: { data: { error: 'Email atau password salah (mock)' } } };
      }
      return { token: MOCK_TOKEN, user: entry.user };
    }
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async register(data: Omit<RegisterInput, 'confirmPassword'>): Promise<AuthResponse> {
    if (IS_MOCK) {
      await delay(600);
      const newUser = { id: 'usr_' + Date.now(), email: data.email };
      MOCK_USERS[data.email] = { user: newUser, password: data.password };
      return { token: MOCK_TOKEN, user: newUser };
    }
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  }
};
