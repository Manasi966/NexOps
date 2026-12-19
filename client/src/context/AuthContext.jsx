import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  // Restore the session on page load.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    api.get('/auth/me')
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, payload) => {
    const res = await api.post(path, payload);
    localStorage.setItem(TOKEN_KEY, res.data.data.token);
    setUser(res.data.data.user);
  };

  const login = (email, password) => authenticate('/auth/login', { email, password });
  const register = (payload) => authenticate('/auth/register', payload);
  const logout = useCallback(() => { localStorage.removeItem(TOKEN_KEY); setUser(null); }, []);

  const role = user?.role;
  const value = { user, loading, login, register, logout, setUser, canWrite: role === 'admin' || role === 'engineer', isAdmin: role === 'admin' };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
