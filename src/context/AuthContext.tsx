import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { getMemoryToken, setMemoryToken } from '../lib/api';
import {
  loginWithCredentials,
  loginWithGoogleAccount,
  logoutSession,
  registerMember,
  restoreActiveSession,
  updateMemberProfile,
} from '../lib/localStore';
import type { UserProfile } from '../types';

interface RegisterPayload {
  name: string;
  email: string;
  photoUrl: string;
  phone?: string;
  address?: string;
  password: string;
}

interface GoogleLoginPayload {
  name?: string;
  email?: string;
  photoUrl?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  loginWithGoogle: (payload?: GoogleLoginPayload) => Promise<UserProfile>;
  updateProfile: (payload: { name: string; photoUrl: string }) => Promise<UserProfile>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(() => getMemoryToken());
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function hydrateSession() {
      try {
        const restored = await restoreActiveSession();
        if (active && restored) {
          setMemoryToken(restored.token);
          setToken(restored.token);
          setUser(restored.user);
        } else if (active) {
          setMemoryToken(null);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginWithCredentials(email, password);
    setMemoryToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await registerMember(payload);
    setMemoryToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const loginWithGoogle = useCallback(async (payload: GoogleLoginPayload = {}) => {
    const res = await loginWithGoogleAccount(payload);
    setMemoryToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const updateProfile = useCallback(async (payload: { name: string; photoUrl: string }) => {
    const updatedUser = await updateMemberProfile(payload);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const logout = useCallback(async () => {
    logoutSession();
    setMemoryToken(null);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginWithGoogle,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
