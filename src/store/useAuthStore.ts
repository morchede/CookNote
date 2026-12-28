import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { generateSalt, hashPassword } from '@/utils/passwordHash';
import { storage } from './storage';

export type AuthStatus = 'idle' | 'loading' | 'success' | 'error';

export type AuthState = {
  users: User[];
  currentUserId: string | null;
  status: AuthStatus;
  error: string | null;
};

export type AuthActions = {
  /** Renvoie true si l'inscription a réussi (l'utilisateur est alors connecté). */
  register: (name: string, email: string, password: string) => Promise<boolean>;
  /** Renvoie true si la connexion a réussi. */
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  /** Supprime le compte (les données du compte sont supprimées par deleteAccount). Déconnecte si besoin. */
  deleteUser: (userId: string) => void;
};

export type AuthStore = AuthState & AuthActions;

const GENERIC_LOGIN_ERROR = 'Identifiants incorrects';

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      users: [],
      currentUserId: null,
      status: 'idle',
      error: null,

      register: async (name, email, password) => {
        set({ status: 'loading', error: null });
        const normalizedEmail = email.trim().toLowerCase();

        if (get().users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
          set({ status: 'error', error: 'Cet email est déjà utilisé.' });
          return false;
        }

        try {
          const salt = generateSalt();
          const user: User = {
            id: `u-${Date.now()}`,
            name: name.trim(),
            email: normalizedEmail,
            passwordHash: hashPassword(password, salt),
            salt,
          };
          set((state) => ({
            users: [...state.users, user],
            currentUserId: user.id,
            status: 'success',
            error: null,
          }));
          return true;
        } catch {
          set({ status: 'error', error: "Impossible de créer le compte." });
          return false;
        }
      },

      login: async (email, password) => {
        set({ status: 'loading', error: null });
        const normalizedEmail = email.trim().toLowerCase();
        const user = get().users.find((u) => u.email.toLowerCase() === normalizedEmail);

        try {
          if (user && hashPassword(password, user.salt) === user.passwordHash) {
            set({ currentUserId: user.id, status: 'success', error: null });
            return true;
          }
        } catch {
          // on retombe sur le message générique
        }
        set({ status: 'error', error: GENERIC_LOGIN_ERROR });
        return false;
      },

      logout: () => set({ currentUserId: null, status: 'idle', error: null }),

      clearError: () => set({ status: 'idle', error: null }),

      deleteUser: (userId) =>
        set((state) => ({
          users: state.users.filter((user) => user.id !== userId),
          currentUserId: state.currentUserId === userId ? null : state.currentUserId,
        })),
    }),
    {
      name: 'cooknote-auth',
      storage,
      // On ne persiste que les comptes et la session, jamais status ni error.
      partialize: (state) => ({
        users: state.users,
        currentUserId: state.currentUserId,
      }),
    },
  ),
);
