import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';
import AuthContext from './authContext.js';
import { Notice } from '../components/Notice.jsx';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('skillconnect_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('skillconnect_token');
    setUser(null);
    setError('');
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('skillconnect_token');
    if (!token) return;
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch((requestError) => {
        if (requestError.response?.status === 401) {
          localStorage.removeItem('skillconnect_token');
          setUser(null);
          setError('Your session has expired. Please sign in again.');
          return;
        }
        setError(getErrorMessage(requestError));
      })
      .finally(() => setLoading(false));
  }, []);

  const authenticate = useCallback((data) => {
    localStorage.setItem('skillconnect_token', data.token);
    setUser(data.user);
    setError('');
  }, []);

  const value = useMemo(() => ({ user, loading, authenticate, logout }), [user, loading, authenticate, logout]);
  return (
    <AuthContext.Provider value={value}>
      {error && <div className="container"><Notice onClose={() => setError('')}>{error}</Notice></div>}
      {children}
    </AuthContext.Provider>
  );
}
