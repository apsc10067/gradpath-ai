import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [loading, setLoading] = useState(true);

  // Dynamic backend API URL (useful for Render/local switching)
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    // Set theme class on body
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Load user profile on initial mount if token exists
  useEffect(() => {
    const loadProfile = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          if (data.student) {
            setStudent(data.student);
          }
        } else {
          // Token expired or invalid
          logout();
        }
      } catch (err) {
        console.error("Failed to load user profile:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [token]);

  const login = (authToken, userData, studentData) => {
    localStorage.setItem('token', authToken);
    setToken(authToken);
    setUser(userData);
    if (studentData) {
      setStudent(studentData);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setStudent(null);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Shared fetch helper incorporating auth token automatically
  const apiFetch = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers
    };

    const response = await fetch(`${API_URL}${endpoint}`, config);
    if (response.status === 401) {
      logout();
      throw new Error("Session expired, please login again.");
    }
    return response;
  };

  const refreshStudentProfile = async () => {
    if (!token || user?.role !== 'student') return;
    try {
      const res = await apiFetch('/student/profile');
      if (res.ok) {
        const data = await res.json();
        setStudent(data);
      }
    } catch (err) {
      console.error("Failed to refresh student profile:", err);
    }
  };

  return (
    <AppContext.Provider value={{
      token,
      user,
      student,
      theme,
      loading,
      API_URL,
      login,
      logout,
      toggleTheme,
      apiFetch,
      refreshStudentProfile,
      setStudent
    }}>
      {children}
    </AppContext.Provider>
  );
};
