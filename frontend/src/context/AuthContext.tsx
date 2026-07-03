import React, { createContext, useState, useEffect, useContext } from 'react';

export interface User {
  username: string;
  name: string;
  email: string;
  is_staff: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  login: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
  signup: (name: string, email: string, username: string, password: string, isAdmin?: boolean) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  apiFetch: (endpoint: string, options?: RequestInit) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const API_URL = 'http://127.0.0.1:8080/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Load auth info
    const savedToken = localStorage.getItem('sa_token');
    const savedUser = localStorage.getItem('sa_logged_in_user');
    const savedTheme = (localStorage.getItem('sa_theme') as 'light' | 'dark') || 'light';

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('sa_token');
        localStorage.removeItem('sa_logged_in_user');
      }
    }
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    setLoading(false);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('sa_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const login = async (username: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('sa_token', data.token);
        const userObj = {
          username: data.user.username,
          name: data.user.name,
          email: data.user.email,
          is_staff: !!data.user.is_staff,
        };
        localStorage.setItem('sa_logged_in_user', JSON.stringify(userObj));
        setToken(data.token);
        setUser(userObj);
        return { success: true };
      } else {
        return { success: false, message: data.non_field_errors?.[0] || data.detail || 'Invalid credentials' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Failed to connect to backend server' };
    }
  };

  const signup = async (name: string, email: string, username: string, password: string, isAdmin: boolean = false) => {
    try {
      const res = await fetch(`${API_URL}/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, username, password, is_staff: isAdmin }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('sa_token', data.token);
        const userObj = {
          username: data.user.username,
          name: data.user.name,
          email: data.user.email,
          is_staff: !!data.user.is_staff,
        };
        localStorage.setItem('sa_logged_in_user', JSON.stringify(userObj));
        setToken(data.token);
        setUser(userObj);
        return { success: true };
      } else {
        // Collect errors
        let errorMsg = 'Registration failed';
        if (data.username) errorMsg = `Username: ${data.username.join(' ')}`;
        else if (data.email) errorMsg = `Email: ${data.email.join(' ')}`;
        else if (data.password) errorMsg = `Password: ${data.password.join(' ')}`;
        else if (data.message) errorMsg = data.message;
        
        return { success: false, message: errorMsg };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'Failed to connect to backend server' };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await fetch(`${API_URL}/auth/logout/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
        });
      }
    } catch (e) {
      console.error('Logout request failed', e);
    } finally {
      localStorage.removeItem('sa_token');
      localStorage.removeItem('sa_logged_in_user');
      setToken(null);
      setUser(null);
    }
  };

  const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Token ${token}`);
    }
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      // Auto logout on unauthorized
      localStorage.removeItem('sa_token');
      localStorage.removeItem('sa_logged_in_user');
      setToken(null);
      setUser(null);
      throw new Error('Unauthorized');
    }

    if (res.status === 204) {
      return null;
    }

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.detail || 'API request failed');
    }
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, theme, toggleTheme, login, signup, logout, apiFetch }}>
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
