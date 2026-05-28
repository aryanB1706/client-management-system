import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../../domain/entities/User';
import { AuthRepositoryImpl } from '../../data/repositories/AuthRepositoryImpl';
import { tokenStorage } from '../../data/storage/tokenStorage';
import { Alert } from 'react-native';
import { setApiAuthToken } from '../../data/api/apiClient';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, passwordConfirm: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  setError: (error: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const authRepository = new AuthRepositoryImpl();

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Restore session credentials on initial app bootstrap
    const bootstrapAsync = async () => {
      try {
        const storedToken = await tokenStorage.getToken();
        const storedUser = await tokenStorage.getUser();

        if (storedToken && storedUser) {
          setApiAuthToken(storedToken);
          setToken(storedToken);
          setUser(storedUser);
        }
      } catch (e) {
        console.error('Failed to load session details from storage:', e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const login = async (email: string, password: string) => {
    setError(null);
    try {
      const response = await authRepository.login(email, password);
      if (response.success) {
        const { user: loggedUser, access_token } = response.data;
        
        await tokenStorage.setToken(access_token);
        await tokenStorage.setUser(loggedUser);
        
        setApiAuthToken(access_token);
        setToken(access_token);
        setUser(loggedUser);
      } else {
        throw new Error(response.message || 'Login failed.');
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'An error occurred during login.';
      setError(errMsg);
      Alert.alert('Login Error', errMsg);
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string, passwordConfirm: string) => {
    setError(null);
    try {
      const response = await authRepository.register(name, email, password, passwordConfirm);
      if (response.success) {
        const { user: registeredUser, access_token } = response.data;
        
        await tokenStorage.setToken(access_token);
        await tokenStorage.setUser(registeredUser);
        
        setApiAuthToken(access_token);
        setToken(access_token);
        setUser(registeredUser);
      } else {
        throw new Error(response.message || 'Registration failed.');
      }
    } catch (err: any) {
      // Capture detailed validation errors if provided by Laravel (422)
      let errMsg = err.response?.data?.message || err.message || 'An error occurred during registration.';
      const valErrors = err.response?.data?.data;
      if (valErrors && typeof valErrors === 'object') {
        const messages = Object.values(valErrors).flat().join('\n');
        if (messages) {
          errMsg = messages;
        }
      }
      setError(errMsg);
      Alert.alert('Registration Error', errMsg);
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    setIsLoading(true);
    try {
      // Silently try to revoke backend token, ignoring failure if offline
      await authRepository.logout().catch(console.warn);
    } finally {
      // Always clear local cache to secure client side immediately
      await tokenStorage.clear();
      setApiAuthToken(null);
      setToken(null);
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        register,
        logout,
        error,
        setError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
