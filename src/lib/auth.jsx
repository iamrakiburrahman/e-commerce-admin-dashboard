import { createContext, useContext, useState } from 'react';
import { api } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const decode = (t) => {
  try {
    return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return {};
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('adminUser'));
    } catch {
      return null;
    }
  });

  const login = async (emailOrPhone, password) => {
    const { data } = await api.post('/auth/login', { emailOrPhone: emailOrPhone.trim(), password });
    const token = data.data.accessToken;
    const role = decode(token).role;
    if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
      throw new Error('Only admins can access this dashboard');
    }
    const u = { id: data.data.userId, name: data.data.userName, image: data.data.image, role };
    localStorage.setItem('accessToken', token);
    localStorage.setItem('adminUser', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('adminUser');
    setUser(null);
  };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
