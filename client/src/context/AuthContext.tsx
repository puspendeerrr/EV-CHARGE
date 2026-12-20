import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ApiClientError, apiRequest } from '../services/api';
import {
  broadcastAuthSessionCleared,
  fetchCurrentUser,
  isTerminalAuthError,
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
  subscribeToAuthEvents,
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

  const accessTokenRef = useRef<string | null>(null);
  const sessionGenerationRef = useRef(0);
  const singleFlightRefreshRef = useRef<Promise<string> | null>(null);

  const applySession = useCallback(
    (nextToken: string, nextUser: AuthUser): void => {
      sessionGenerationRef.current += 1;
      accessTokenRef.current = nextToken;
      setAccessToken(nextToken);
      setUser(nextUser);
    },
    []
  );

  const clearSessionState = useCallback(
    (expectedGeneration?: number): void => {
      if (
        expectedGeneration !== undefined &&
        expectedGeneration !== sessionGenerationRef.current
      ) {
        return;
      }
      sessionGenerationRef.current += 1;
      accessTokenRef.current = null;
      setAccessToken(null);
      setUser(null);
    },
    []
  );

  useEffect(() => {
    let active = true;

    refreshSession()
      .then((res) => {
        if (active) {
          applySession(res.data.accessToken, res.data.user);
        }
      })
      .catch((error) => {
        if (active && isTerminalAuthError(error)) {
          clearSessionState();
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    const unsubscribe = subscribeToAuthEvents(() => {
      if (active) {
        clearSessionState();
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [applySession, clearSessionState]);

  const runSingleFlightRefresh = useCallback(
    async (failedToken: string | null): Promise<string> => {
      const currentToken = accessTokenRef.current;
      if (currentToken && currentToken !== failedToken) {
        return currentToken;
      }

      if (!singleFlightRefreshRef.current) {
        const generationAtStart = sessionGenerationRef.current;
        singleFlightRefreshRef.current = refreshSession()
          .then((res) => {
            applySession(res.data.accessToken, res.data.user);
            return res.data.accessToken;
          })
          .catch((refreshError) => {
            if (isTerminalAuthError(refreshError)) {
              clearSessionState(generationAtStart);
              broadcastAuthSessionCleared();
            }
            throw refreshError;
          })
          .finally(() => {
            singleFlightRefreshRef.current = null;
          });
      }

      return singleFlightRefreshRef.current;
    },
    [applySession, clearSessionState]
  );

  const login = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const res = await loginUser(payload);
      applySession(res.data.accessToken, res.data.user);
      return res.data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const res = await registerUser(payload);
      applySession(res.data.accessToken, res.data.user);
      return res.data.user;
    },
    [applySession]
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } finally {
      clearSessionState();
    }
  }, [clearSessionState]);

  const updateUser = useCallback((nextUser: AuthUser): void => {
    setUser(nextUser);
  }, []);

  const authorizedRequest = useCallback(
    async <T,>(
      path: string,
      options: { method?: string; body?: unknown } = {}
    ): Promise<T> => {
      const tokenUsed = accessTokenRef.current;
      try {
        return await apiRequest<T>(path, {
          ...options,
          accessToken: tokenUsed,
        });
      } catch (error) {
        if (!(error instanceof ApiClientError) || error.status !== 401) {
          throw error;
        }

        const nextToken = await runSingleFlightRefresh(tokenUsed);
        // Single bounded retry after refresh; never loop indefinitely on repeated 401s
        return await apiRequest<T>(path, {
          ...options,
          accessToken: nextToken,
        });
      }
    },
    [runSingleFlightRefresh]
  );

  const refreshUserProfile = useCallback(async (): Promise<AuthUser | null> => {
    const tokenUsed = accessTokenRef.current;
    if (!tokenUsed) {
      return null;
    }

    try {
      const res = await fetchCurrentUser(tokenUsed);
      setUser(res.data.user);
      return res.data.user;
    } catch (error) {
      if (!(error instanceof ApiClientError) || error.status !== 401) {
        throw error;
      }

      const nextToken = await runSingleFlightRefresh(tokenUsed);
      const retryRes = await fetchCurrentUser(nextToken);
      setUser(retryRes.data.user);
      return retryRes.data.user;
    }
  }, [runSingleFlightRefresh]);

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
