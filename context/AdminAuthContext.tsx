import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  claimFirstAdmin,
  loginAdmin,
  adminFetchJson,
  type AdminUserInfo,
} from '../lib/api';

interface AdminAuthContextValue {
  token: string | null;
  admin: AdminUserInfo | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  claim: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  authFetch: <T>(url: string, options?: RequestInit) => Promise<T>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Strictly in-memory token storage (never localStorage or sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUserInfo | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginAdmin({ email, password });
    setToken(result.token);
    setAdmin(result.admin);
  }, []);

  const claim = useCallback(async (name: string, email: string, password: string) => {
    const result = await claimFirstAdmin({ name, email, password });
    setToken(result.token);
    setAdmin(result.admin);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
  }, []);

  const authFetch = useCallback(
    async <T,>(url: string, options: RequestInit = {}): Promise<T> => {
      if (!token) {
        throw new Error('Not authenticated');
      }
      try {
        return await adminFetchJson<T>(url, token, options);
      } catch (err) {
        if (err instanceof Error && err.message.toLowerCase().includes('session')) {
          setToken(null);
          setAdmin(null);
        }
        throw err;
      }
    },
    [token]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token),
        login,
        claim,
        logout,
        authFetch,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
