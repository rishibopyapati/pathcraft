import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('email');
    return token && email ? { email } : null;
  });
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      const email = localStorage.getItem('email');
      if (email) {
        setUser({ email });
      }
    }
  }, [token, user]);

  const login = async (email, password) => {
    const response = await apiService.login(email, password);
    localStorage.setItem('token', response.access_token);
    localStorage.setItem('email', response.email);
    setUser({ email: response.email });
    setToken(response.access_token);
  };

  const register = async (email, password) => {
    const response = await apiService.register(email, password);
    localStorage.setItem('token', response.access_token);
    localStorage.setItem('email', response.email);
    setUser({ email: response.email });
    setToken(response.access_token);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
