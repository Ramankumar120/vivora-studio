import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUserSummary, Permission } from '@vyora/shared-types';
import { apiRequest, getGoogleOAuthLoginUrl } from '../lib/api';

interface AuthContextValue {
  user: AuthUserSummary | null;
  loading: boolean;
  googleOAuthConfigured: boolean;
  refreshAuth: () => Promise<void>;
  hasPermission: (perm: Permission) => boolean;
  loginWithGoogle: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  googleOAuthConfigured: false,
  refreshAuth: async () => undefined,
  hasPermission: () => false,
  loginWithGoogle: () => undefined,
  logout: async () => undefined,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleOAuthConfigured, setGoogleOAuthConfigured] = useState(false);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, meRes] = await Promise.allSettled([
        apiRequest<{ googleOAuthConfigured: boolean }>('/auth/status'),
        apiRequest<{ user: AuthUserSummary }>('/auth/me'),
      ]);

      if (statusRes.status === 'fulfilled') {
        setGoogleOAuthConfigured(statusRes.value.googleOAuthConfigured);
      }

      if (meRes.status === 'fulfilled') {
        setUser(meRes.value.user);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const hasPermission = useCallback(
    (perm: Permission) => {
      if (!user) return false;
      if (user.isOwner) return true;
      return user.permissions.includes(perm);
    },
    [user],
  );

  const loginWithGoogle = useCallback(() => {
    window.location.href = getGoogleOAuthLoginUrl();
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      window.location.href = '/';
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        googleOAuthConfigured,
        refreshAuth,
        hasPermission,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
