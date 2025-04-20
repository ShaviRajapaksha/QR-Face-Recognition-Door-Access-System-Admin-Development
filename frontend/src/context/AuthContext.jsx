import { createContext, useContext, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  const login = async (email, password, navigate) => {
    try {
      const res = await axios.post('/api/admin/login', {
        email,
        password
      });

      const { token, role } = res.data;

      localStorage.setItem('token', token);
      setToken(token);
      setUser(role);

      navigate('/dashbord');
    } catch (err) {
      alert('Login failed');
      console.error(err);
    }
  };

  const logout = (navigate) => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    if (navigate) navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
