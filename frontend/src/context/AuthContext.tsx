import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ReactNode } from "react";
import type { AuthSession, User, LoginPayload } from "../types";

import {
  clearStoredToken,
  getStoredToken,
  getStoredUser,
  login as loginRequest,
} from "../services/authService";

import { setUnauthorizedHandler } from "../services/api";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isInitializing: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Logout user
  const logout = useCallback(() => {
    clearStoredToken();
    setSession(null);
  }, []);

  // Handle unauthorized API responses
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  // Restore login session from localStorage
  useEffect(() => {
    const token = getStoredToken();
    const user = getStoredUser();

    if (token && user) {
      setSession({ token, user });
    } else {
      clearStoredToken();
    }

    setIsInitializing(false);
  }, []);

  // Login user
  const login = useCallback(async (payload: LoginPayload) => {
    const nextSession = await loginRequest(payload);
    setSession(nextSession);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isInitializing,
      login,
      logout,
    }),
    [session, isInitializing, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
