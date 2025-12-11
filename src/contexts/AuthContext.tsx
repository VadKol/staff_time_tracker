import React, { createContext, useContext, useState, useEffect } from 'react';

export type EmployeeCategory = 'cashier' | 'sandwich-maker' | 'cook';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'employee';
  category?: EmployeeCategory;
  hireDate?: string;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  addUser: (user: Omit<User, 'id'>) => void;
  removeUser: (id: string) => void;
  updateUserRole: (id: string, role: 'admin' | 'employee') => void;
  updateUserCategory: (id: string, category: EmployeeCategory) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Мокані користувачі
const initialMockUsers = [
  { id: '1', email: 'admin@crm.com', password: 'admin123', name: 'Адміністратор', role: 'admin' as const, hireDate: '2024-01-01' },
  { id: '2', email: 'employee@crm.com', password: 'employee123', name: 'Іван Петренко', role: 'employee' as const, category: 'cashier' as const, hireDate: '2024-06-15' },
  { id: '3', email: 'maria@crm.com', password: 'maria123', name: 'Марія Коваленко', role: 'employee' as const, category: 'sandwich-maker' as const, hireDate: '2024-07-20' },
  { id: '4', email: 'petro@crm.com', password: 'petro123', name: 'Петро Сидоренко', role: 'employee' as const, category: 'cook' as const, hireDate: '2024-05-10' },
  { id: '5', email: 'olena@crm.com', password: 'olena123', name: 'Олена Мельник', role: 'employee' as const, category: 'cashier' as const, hireDate: '2024-08-01' },
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState(initialMockUsers);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const foundUser = users.find(u => u.email === email && u.password === password);
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
    } else {
      throw new Error('Невірний email або пароль');
    }
    setIsLoading(false);
  };

  const addUser = (newUser: Omit<User, 'id'>) => {
    const user = {
      ...newUser,
      id: Date.now().toString(),
      password: 'temp123',
    };
    setUsers(prev => [...prev, user as any]);
  };

  const removeUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const updateUserRole = (id: string, role: 'admin' | 'employee') => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const updated = { ...u, role };
        return updated as typeof u;
      }
      return u;
    }));
  };

  const updateUserCategory = (id: string, category: EmployeeCategory) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const updated = { ...u, category };
        return updated as typeof u;
      }
      return u;
    }));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, users, login, logout, isLoading, addUser, removeUser, updateUserRole, updateUserCategory }}>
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
