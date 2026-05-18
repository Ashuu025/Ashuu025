import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        const response = await authAPI.getMe();
        setUser(response.data.user);
        setIsAuthenticated(true);
      } catch (error) {
        logout();
      }
    }
    setLoading(false);
  };

  const loginPassenger = async (phone, otp) => {
    const response = await authAPI.verifyOTP(phone, otp);
    const { token, user: userData } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
    return response.data;
  };

  const loginDriver = async (phone, password) => {
    const response = await authAPI.driverLogin(phone, password);
    const { token, driver } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(driver));
    setUser(driver);
    setIsAuthenticated(true);
    return response.data;
  };

  const loginAdmin = async (phone, password) => {
    const response = await authAPI.adminLogin(phone, password);
    const { token, user: userData } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
    return response.data;
  };

  const registerDriver = async (data) => {
    const response = await authAPI.driverRegister(data);
    const { token, driver } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(driver));
    setUser(driver);
    setIsAuthenticated(true);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated,
      loginPassenger,
      loginDriver,
      loginAdmin,
      registerDriver,
      logout,
      updateUser,
      checkAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
