import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentIdentity, login as loginRequest, logout as logoutRequest } from '../services/authenticationService.js';
import { clearSession, readSession } from '../services/apiClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(readSession()?.refreshToken));

  useEffect(() => {
    let active = true;
    const session = readSession();
    if (!session?.refreshToken) {
      setLoading(false);
      return undefined;
    }

    getCurrentIdentity()
      .then(identity => { if (active) setUser(identity); })
      .catch(() => { clearSession(); if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });

    const expire = () => { if (active) setUser(null); };
    window.addEventListener('fraudguard:session-expired', expire);
    return () => {
      active = false;
      window.removeEventListener('fraudguard:session-expired', expire);
    };
  }, []);

  const login = useCallback(async (email, password, rememberMe) => {
    const identity = await loginRequest(email, password, rememberMe);
    const nextUser = {
      staffId: identity.staffId,
      fullName: identity.fullName,
      email: identity.email,
      roles: identity.roles || [],
      permissions: identity.permissions || [],
    };
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    try { await logoutRequest(); } finally { setUser(null); }
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    hasPermission: permission => user?.permissions?.includes(permission) ?? false,
    login,
    logout,
  }), [user, loading, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
