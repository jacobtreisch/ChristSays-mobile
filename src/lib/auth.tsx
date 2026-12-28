import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { resetUser } from '@/lib/analytics';
import { syncPrayerWidget } from '@/widgets/sync';

import { api, setSignedOutHandler } from './api';
import { cancelReminders } from './reminders';
import { signOutOfGoogle } from './social';
import { loadTokens, saveTokens } from './tokens';
import type { AuthResult, User } from './types';

type AuthState = {
  ready: boolean;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithGoogleToken: (idToken: string) => Promise<void>;
  signInWithAppleToken: (idToken: string, nonce: string, fullName: string | null) => Promise<void>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
  reload: () => Promise<void>;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const reload = useCallback(async () => {
    setUser(await api<User>('/me'));
  }, []);

  const clear = useCallback(() => {
    resetUser();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setSignedOutHandler(clear);
    (async () => {
      try {
        if (await loadTokens()) await reload();
      } catch {
        // Keep the user signed out if the saved session no longer works; offline keeps tokens for later.
      } finally {
        setReady(true);
      }
    })();
    return () => setSignedOutHandler(null);
  }, [clear, reload]);

  const finish = useCallback(
    async (result: AuthResult) => {
      await saveTokens(result.tokens);
      queryClient.clear();
      setUser(result.user);
    },
    [queryClient],
  );

  const value = useMemo<AuthState>(
    () => ({
      ready,
      user,
      reload,
      setUser,
      signIn: async (email, password) => finish(await api<AuthResult>('/auth/login', { body: { email, password }, auth: false })),
      signUp: async (email, password, displayName) =>
        finish(await api<AuthResult>('/auth/register', { body: { email, password, displayName }, auth: false })),
      signInWithGoogleToken: async (idToken) => finish(await api<AuthResult>('/auth/google', { body: { idToken }, auth: false })),
      signInWithAppleToken: async (idToken, nonce, fullName) =>
        finish(await api<AuthResult>('/auth/apple', { body: { idToken, nonce, fullName }, auth: false })),
      resetPassword: async (email, code, newPassword) =>
        finish(await api<AuthResult>('/auth/reset-password', { body: { email, code, newPassword }, auth: false })),
      signOut: async () => {
        const tokens = await loadTokens();
        if (tokens) await api('/auth/logout', { body: { refreshToken: tokens.refreshToken }, auth: false }).catch(() => undefined);
        await signOutOfGoogle();
        await cancelReminders();
        await syncPrayerWidget(null);
        await saveTokens(null);
        clear();
      },
    }),
    [ready, user, reload, finish, clear],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
