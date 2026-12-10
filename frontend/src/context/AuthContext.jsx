import { createContext, useContext, useEffect, useState } from 'react';
import { api, http } from '../services/api';
import { loadDemoState } from '../services/demoStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('smartspend_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user?.theme]);

  useEffect(() => {
    const token = localStorage.getItem('smartspend_token');
    const mode = localStorage.getItem('smartspend_mode');
    if (token && mode !== 'demo') {
      http
        .get('/auth/me')
        .then(({ data }) => {
          setUser(data.user);
          localStorage.setItem('smartspend_user', JSON.stringify(data.user));
        })
        .catch(() => {
          // Keep existing state or clear if unauthorized
        });
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api.login({ email, password });
      localStorage.setItem('smartspend_token', data.token);
      localStorage.setItem('smartspend_user', JSON.stringify(data.user));
      localStorage.setItem('smartspend_mode', 'api');
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, currency = 'INR') => {
    setLoading(true);
    try {
      const data = await api.register({ name, email, password, currency });
      localStorage.setItem('smartspend_token', data.token);
      localStorage.setItem('smartspend_user', JSON.stringify(data.user));
      localStorage.setItem('smartspend_mode', 'api');
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const loginAsDemo = (role = 'user') => {
    const state = loadDemoState();
    const demoUser = state.users.find((u) => u.role === role) || state.users[0];
    localStorage.setItem('smartspend_token', 'DEMO_MODE_TOKEN');
    localStorage.setItem('smartspend_mode', 'demo');
    localStorage.setItem('smartspend_user', JSON.stringify(demoUser));
    setUser(demoUser);
    return demoUser;
  };

  const refreshUser = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('smartspend_user', JSON.stringify(nextUser));
  };

  const logout = () => {
    localStorage.removeItem('smartspend_token');
    localStorage.removeItem('smartspend_user');
    localStorage.removeItem('smartspend_mode');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, loginAsDemo, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
