
import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { User, Role } from '../types';
import { db } from '../services/db';

interface AuthContextType {
  user: User | null;
  login: (email: string, passwordAttempt: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkUserSession = async () => {
      setIsLoading(true);
      const sessionUser = await db.checkSession();
      setUser(sessionUser);
      setIsLoading(false);
    };
    checkUserSession();
  }, []);

  const login = useCallback(async (email: string, passwordAttempt: string): Promise<boolean> => {
    setIsLoading(true);
    const loggedInUser = await db.login(email, passwordAttempt);
    setUser(loggedInUser);
    setIsLoading(false);
    return !!loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    await db.logout();
    setUser(null);
    setIsLoading(false);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    const success = await db.registerExpert({ name, email, password });
    setIsLoading(false);
    return success;
  }, []);

  const value = { user, login, logout, register, isLoading };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
