import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiClientError, apiRequest } from '../services/api';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} from '../services/auth.service';
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateUser: (nextUser: AuthUser) => void;
  refreshUserProfile: () => Promise<AuthUser | null>;
  authorizedRequest: <T>(
    path: string,
    options?: { method?: string; body?: unknown }
  ) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    refreshSession()
      .then((res) => {
        if (active) {
          setAccessToken(res.data.accessToken);
          setUser(res.data.user);
        }
      })
      .catch(() => {
        if (active) {
          setAccessToken(null);
          setUser(null);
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

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const res = await loginUser(payload);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const res = await registerUser(payload);
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
      return res.data.user;
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((nextUser: AuthUser): void => {
    setUser(nextUser);
  }, []);

  const authorizedRequest = useCallback(
    async <T,>(
      path: string,
      options: { method?: string; body?: unknown } = {}
    ): Promise<T> => {
      try {
        return await apiRequest<T>(path, {
          ...options,
          accessToken,
        });
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          try {
            const refreshed = await refreshSession();
            setAccessToken(refreshed.data.accessToken);
            setUser(refreshed.data.user);
            return await apiRequest<T>(path, {
              ...options,
              accessToken: refreshed.data.accessToken,
            });
          } catch {
            setAccessToken(null);
            setUser(null);
            throw error;
          }
        }
        throw error;
      }
    },
    [accessToken]
  );

  const refreshUserProfile = useCallback(async (): Promise<AuthUser | null> => {
    if (!accessToken) {
      return null;
    }
    try {
      const res = await fetchCurrentUser(accessToken);
      setUser(res.data.user);
      return res.data.user;
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        const refreshed = await refreshSession();
        setAccessToken(refreshed.data.accessToken);
        setUser(refreshed.data.user);
        return refreshed.data.user;
      }
      throw error;
    }
  }, [accessToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user && accessToken),
      isLoading,
      login,
      register,
      logout,
      updateUser,
      refreshUserProfile,
      authorizedRequest,
    }),
    [
      user,
      accessToken,
      isLoading,
      login,
      register,
      logout,
      updateUser,
      refreshUserProfile,
      authorizedRequest,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
