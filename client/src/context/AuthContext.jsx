import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('habmate_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('habmate_token'))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('habmate_token', data.token);
    setUser(data.user);
  }

  async function register(username, email, password) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
    localStorage.setItem('habmate_token', data.token);
    setUser(data.user);
  }

  async function loginWithGoogle(credential) {
    const data = await apiRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });
    localStorage.setItem('habmate_token', data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('habmate_token');
    setUser(null);
  }

  function updateXp(xp) {
    setUser((prev) => (prev ? { ...prev, xp } : prev));
  }

  function updateUser(updatedUser) {
    setUser(updatedUser);
  }

  function updateFreezes(freezes) {
    setUser((prev) => (prev ? { ...prev, freezes } : prev));
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, updateXp, updateUser, updateFreezes }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
