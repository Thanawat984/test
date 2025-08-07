import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType, User } from '@/types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for testing
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@test.com',
    fullName: 'Super Admin',
    role: 'super_admin',
    permissions: ['all'],
    state: 'approve'
  },
  {
    id: '2',
    email: 'client@test.com',
    fullName: 'Test Client',
    role: 'client',
    permissions: ['view_files', 'send_documents'],
    linkedCompany: 'Test Company',
    department: 'Finance',
    state: 'approve'
  },
  {
    id: '3',
    email: 'accountant@test.com',
    fullName: 'Test Accountant',
    role: 'accountant',
    permissions: ['view_clients', 'manage_files'],
    state: 'approve'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    // Mock login - find user by email
    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser && password === 'password') {
      setUser(foundUser);
      localStorage.setItem('user', JSON.stringify(foundUser));
    } else {
      throw new Error('Invalid credentials');
    }
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};