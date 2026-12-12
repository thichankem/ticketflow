import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setAuthToken, getAuthToken } from '../services/api';
import { toast } from './ToastContext';

const AuthContext = createContext(null);

function clearCachedOrderSession() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('tf_my_orders');
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('tf_active_guest_token');
      for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
        const key = sessionStorage.key(i);
        if (key && (key.startsWith('tf_guest_token_') || key.startsWith('tf_awaiting_payment_'))) {
          sessionStorage.removeItem(key);
        }
      }
    }
  } catch {
    // ignore storage errors
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);

  // Load user profile on mount
  useEffect(() => {
    let isMounted = true;
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me', { skipAuthRedirect: true });
        if (isMounted && res.user) {
          setUser(res.user);
        }
      } catch (err) {
        // Try refresh token if 401
        try {
          const refreshRes = await api.post('/auth/refresh', {});
          if (refreshRes.token) {
            setAuthToken(refreshRes.token);
            setToken(refreshRes.token);
            const userRes = await api.get('/auth/me', { skipAuthRedirect: true });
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

  // Active online presence heartbeat while user has web app open
  useEffect(() => {
    if (!token || !user) return;
    const sendHeartbeat = () => {
      api.post('/auth/heartbeat', {}, { skipAuthRedirect: true }).catch(() => {});
    };
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 60000);
    return () => clearInterval(interval);
  }, [token, user]);

  const login = async (email, password) => {
    clearCachedOrderSession();
    const res = await api.post('/auth/login', { email, password });
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const register = async (name, email, password, role = 'ATTENDEE') => {
    clearCachedOrderSession();
    const res = await api.post('/auth/register', { name, email, password, role });
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // ignore
    }
    clearCachedOrderSession();
    setAuthToken(null);
    setToken(null);
    setUser(null);
    toast.info('Bạn đã đăng xuất an toàn khỏi tài khoản.', 'Đăng xuất');
  };

  const updateProfile = async ({ name, email, phone, avatar_url, description, ...rest }) => {
    const res = await api.auth.updateProfile({ name, email, phone, avatar_url, description, ...rest });
    if (res?.user) {
      setUser(res.user);
    }
    if (res?.token) {
      setAuthToken(res.token);
      setToken(res.token);
    }
    return res;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    return await api.auth.changePassword({ currentPassword, newPassword });
  };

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
        isAdmin: user?.role === 'ADMIN',
        isOrganizer: user?.role === 'ORGANIZER',
        isAttendee: !user || user?.role === 'ATTENDEE',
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
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
