import { create } from 'zustand';
import { authDB } from '@/db';
import type { User } from '@/types';

export interface UpdateProfileData {
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  address?: string;
  avatar?: string; // initials color
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initialize: () => void;
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
}

export interface RegisterData {
  username: string;
  fullName: string;
  email: string;
  password: string;
  role: 'dispatcher';
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: () => {
    const user = authDB.getCurrentUser();
    set({ user, isAuthenticated: !!user, isLoading: false });
  },

  login: async (username: string, password: string) => {
    const user = authDB.login(username, password);
    set({ user, isAuthenticated: true });
  },

  register: async (data: RegisterData) => {
    const user = authDB.register(data);
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    authDB.logout();
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (data: UpdateProfileData) => {
    const { user } = get();
    if (!user) throw new Error('Не авторизован');
    const updated = authDB.updateProfile(user.id, data);
    set({ user: updated });
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    const { user } = get();
    if (!user) throw new Error('Не авторизован');
    authDB.changePassword(user.id, oldPassword, newPassword);
  },
}));
