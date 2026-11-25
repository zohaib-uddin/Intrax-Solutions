import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  claimFirstAdmin,
  loginAdmin,
  logoutAdmin,
  fetchCurrentAdmin,
  adminFetchJson,
  type AdminUserInfo,
} from '../lib/api';

interface AdminAuthContextValue {
  token: string | null;
  admin: AdminUserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  claim: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  authFetch: <T>(url: string, options?: RequestInit) => Promise<T>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Never store auth tokens in localStorage or sessionStorage; persistence relies on HttpOnly cookies
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminUserInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetchCurrentAdmin()
      .then((res) => {
        if (active) {
          setAdmin(res.admin);
        }
      })
      .catch(() => {
        if (active) {
          setAdmin(null);
          setToken(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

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

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } catch {
      // Ignore network errors and clear local auth state regardless
    } finally {
      setToken(null);
      setAdmin(null);
    }
  }, []);

  const authFetch = useCallback(
    async <T,>(url: string, options: RequestInit = {}): Promise<T> => {
      try {
        return await adminFetchJson<T>(url, token, options);
      } catch (err) {
        if (
          err instanceof Error &&
          (err.message.toLowerCase().includes('session') ||
            err.message.toLowerCase().includes('authentication required'))
        ) {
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
        isAuthenticated: Boolean(admin),
        isLoading,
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
