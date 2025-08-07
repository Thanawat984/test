export type UserRole = 'super_admin' | 'system_admin' | 'accountant' | 'client';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  permissions: string[];
  linkedCompany?: string;
  department?: string;
  phone?: string;
  cnpj?: string;
  state: 'request' | 'accept' | 'approve' | 'reject';
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}