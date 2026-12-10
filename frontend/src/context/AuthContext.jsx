import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler } from '../api/client.js';
import { clearSession, getSession, saveSession } from '../utils/session.js';

const AuthContext = createContext(null);

/** Holds the logged-in user and exposes sign-in / sign-out to the whole app. */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(getSession);
  const [sessionExpired, setSessionExpired] = useState(false);

  const signIn = useCallback((newSession) => {
    saveSession(newSession);
    setSession(newSession);
    setSessionExpired(false);
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
    queryClient.clear(); // Never show one user's cached data to the next.
  }, [queryClient]);

  // Any request rejected with 401 while logged in means the token is no longer valid.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
      setSessionExpired(true);
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session),
      isAdmin: session?.user.role === 'ADMIN',
      sessionExpired,
      signIn,
      signOut,
    }),
    [session, sessionExpired, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
