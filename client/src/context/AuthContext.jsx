import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      if (token.startsWith('local_')) {
        const localUser = JSON.parse(localStorage.getItem('user') || 'null');
        if (localUser && localUser.isLocal) {
          setUser(localUser);
          setWorkspace(localUser.workspace);
        }
        setLoading(false);
      } else {
        fetchUser();
      }
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const data = await api.auth.me();
      if (!data.error) {
        setUser(data.user);
        setWorkspace(data.user.workspace);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    if (userData.workspace) {
      setWorkspace(userData.workspace);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('offlineMode');
    setUser(null);
    setWorkspace(null);
  };

  const updateWorkspace = (data) => {
    setWorkspace(prev => ({ ...prev, ...data }));
  };

  return (
    <AuthContext.Provider value={{ user, workspace, loading, login, logout, updateWorkspace, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
