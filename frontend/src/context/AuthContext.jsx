import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { api, setAuthToken, getAuthToken } from '../services/api';
import { toast } from './ToastContext';

const AuthContext = createContext(null);

function clearCachedOrderSession() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem('tf_my_orders');
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('tf_active_guest_token');
      for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
        const key = sessionStorage.key(i);
        if (key && (key.startsWith('tf_guest_token_') || key.startsWith('tf_awaiting_payment_'))) {
          sessionStorage.removeItem(key);
        }
      }
    }
  } catch {}
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);
  const skipTokenEffectRef = useRef(false);

  useEffect(() => {
    if (skipTokenEffectRef.current) {
      skipTokenEffectRef.current = false;
      return undefined;
    }
    let isMounted = true;
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.auth.getProfile({ skipAuthRedirect: true, skipSilentRefresh: true });
        if (isMounted && res.user) setUser(res.user);
      } catch {
        try {
          const refreshRes = await api.auth.refresh();
          if (refreshRes?.token) {
            setAuthToken(refreshRes.token);
            skipTokenEffectRef.current = true;
            setToken(refreshRes.token);
            const userRes = await api.auth.getProfile({ skipAuthRedirect: true, skipSilentRefresh: true });
            if (isMounted) setUser(userRes.user);
          }
        } catch {
          if (isMounted) {
            setAuthToken(null);
            setToken(null);
            setUser(null);
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMe();
    return () => { isMounted = false; };
  }, [token]);

  useEffect(() => {
    if (!token || !user) return;
    const sendHeartbeat = () => api.auth.heartbeat().catch(() => {});
    const initialTimer = setTimeout(sendHeartbeat, 1500);
    const interval = setInterval(sendHeartbeat, 60000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [token, user]);

  const applyAuthSession = (res) => {
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const login = async (email, password) => {
    clearCachedOrderSession();
    return applyAuthSession(await api.auth.login({ email, password }));
  };

  const register = async (name, email, password, role = 'ATTENDEE') => {
    clearCachedOrderSession();
    return applyAuthSession(await api.auth.register({ name, email, password, role }));
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {}
    clearCachedOrderSession();
    setAuthToken(null);
    setToken(null);
    setUser(null);
    toast.info('Bạn đã đăng xuất an toàn khỏi tài khoản.', 'Đăng xuất');
  };

  const updateProfile = async (payload) => {
    const res = await api.auth.updateProfile(payload);
    if (res?.user) setUser(res.user);
    if (res?.token) {
      setAuthToken(res.token);
      setToken(res.token);
    }
    return res;
  };

  const changePassword = (payload) => api.auth.changePassword(payload);

  const refreshUser = async () => {
    try {
      const res = await api.auth.getProfile();
      if (res?.user) {
        setUser(res.user);
        return res.user;
      }
    } catch {}
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        isAuthenticated: !!user,
        isOrganizer: user?.role === 'ORGANIZER',
        loading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
