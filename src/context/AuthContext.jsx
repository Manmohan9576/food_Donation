import React, { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Load user data if token exists
  useEffect(() => {
    const fetchMe = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.data);
        } catch (error) {
          console.error('Error fetching user:', error);
          logout(); // Invalid token
        }
      }
      setLoading(false);
    };

    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: jwt_token, user: userData } = res.data;
      
      localStorage.setItem('token', jwt_token);
      setToken(jwt_token);
      setUser(userData);
      
      return { success: true, role: userData.role };
    } catch (error) {
      return { success: false, error: error.response?.data?.errors?.[0]?.msg || error.response?.data?.error || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      const { token: jwt_token, user: newUserData } = res.data;
      
      localStorage.setItem('token', jwt_token);
      setToken(jwt_token);
      setUser(newUserData);
      
      return { success: true, role: newUserData.role };
    } catch (error) {
       return { success: false, error: error.response?.data?.errors?.[0]?.msg || error.response?.data?.error || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
