import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole, Permission } from '@/types';
import { ROLE_PERMISSIONS } from '@/types';
import { users } from '@/mock/users';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (userId: string) => void;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      login: (userId: string) => {
        const user = users.find((u) => u.id === userId) ?? null;
        set({ currentUser: user, isAuthenticated: user !== null });
      },
      logout: () => {
        set({ currentUser: null, isAuthenticated: false });
      },
      hasPermission: (permission: Permission) => {
        const user = get().currentUser;
        if (!user) return false;
        if (user.role === 'admin') return true;
        return ROLE_PERMISSIONS[user.role]?.includes(permission) ?? false;
      },
      hasAnyPermission: (permissions: Permission[]) => {
        return permissions.some((p) => get().hasPermission(p));
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ currentUser: state.currentUser, isAuthenticated: state.isAuthenticated }),
    }
  )
);
