import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAuthSession,
  getStoredSession,
  isTokenExpired,
  loginRequest,
  persistAuthSession,
} from '../services/authService';
import { registerUnauthorizedHandler } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { showToast } = useToast();

  const logout = useCallback(() => {
    clearAuthSession();
    setSession({ token: null, user: null });
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearAuthSession();
      setSession({ token: null, user: null });
      showToast({
        type: 'error',
        title: 'Session Expired',
        message: 'Your authentication token is invalid or expired. Please sign in again.',
      });
    });
    return () => registerUnauthorizedHandler(null);
  }, [showToast]);

  const login = useCallback(async ({ username, password }) => {
    setIsLoggingIn(true);
    try {
      const data = await loginRequest({ username, password });
      const nextSession = persistAuthSession(data);
      setSession(nextSession);
      return nextSession.user;
    } finally {
      setIsLoggingIn(false);
    }
  }, []);

  const isAuthenticated = Boolean(
    session.token && session.user && !isTokenExpired(session.token)
  );

  const value = useMemo(
    () => ({
      user: isAuthenticated ? session.user : null,
      token: isAuthenticated ? session.token : null,
      isAuthenticated,
      isLoggingIn,
      login,
      logout,
    }),
    [session, isAuthenticated, isLoggingIn, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
