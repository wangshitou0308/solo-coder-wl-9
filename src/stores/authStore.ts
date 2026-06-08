import { create } from 'zustand';
import type { User } from '@/types';
import { users } from '@/mock/users';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (userId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  currentUser: null,
  isAuthenticated: false,
  login: (userId: string) => {
    const user = users.find((u) => u.id === userId) ?? null;
    set({ currentUser: user, isAuthenticated: user !== null });
  },
  logout: () => {
    set({ currentUser: null, isAuthenticated: false });
  },
}));
