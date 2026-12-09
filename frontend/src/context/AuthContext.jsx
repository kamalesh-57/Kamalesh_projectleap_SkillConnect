import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import AuthContext from './authContext.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('skillconnect_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('skillconnect_token');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('skillconnect_token');
    if (!token) return;
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('skillconnect_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const authenticate = useCallback((data) => {
    localStorage.setItem('skillconnect_token', data.token);
    setUser(data.user);
  }, []);

  const value = useMemo(() => ({ user, loading, authenticate, logout }), [user, loading, authenticate, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
