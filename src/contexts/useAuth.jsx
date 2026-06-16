import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { setTokens, clearTokens } from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check login status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await api.get('/api/users/me');
      setUser(res.data);
      return res.data;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password });
    if (res?.data) {
      setTokens(res.data.accessToken, res.data.refreshToken);
    }
    return await checkAuth(); // refetch user info, trả về user để điều hướng theo role
  };

  const register = async (username, fullName, email, password) => {
    const res = await api.post('/api/auth/register', { username, fullName, email, password });
    if (res?.data) {
      setTokens(res.data.accessToken, res.data.refreshToken);
    }
    return await checkAuth();
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      console.error(error);
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, checkAuth }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);