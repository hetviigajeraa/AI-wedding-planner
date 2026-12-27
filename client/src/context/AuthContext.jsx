import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hh_user_data');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authToken, setAuthToken] = useState(() => {
    return localStorage.getItem('hh_auth_token') || null;
  });

  // Entrance modal opens if not logged in and not explicitly dismissed in this session
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(() => {
    try {
      const token = localStorage.getItem('hh_auth_token');
      const dismissed = sessionStorage.getItem('hh_guest_dismissed');
      return !token && !dismissed;
    } catch {
      return false;
    }
  });

  // Role-based portal open state
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [activePortalTab, setActivePortalTab] = useState('wedding'); // for couple or admin tab

  // Wedding Profile State (stored in context for couple use)
  const [weddingProfile, setWeddingProfile] = useState(null);

  // Sync session on mount
  useEffect(() => {
    if (authToken) {
      api.auth.getMe()
        .then(res => {
          if (res.data.success) {
            setCurrentUser(res.data.user);
            localStorage.setItem('hh_user_data', JSON.stringify(res.data.user));
          }
        })
        .catch(() => {
          // Token invalid or expired
          logout();
        });

      // Load wedding profile
      api.wedding.getProfile()
        .then(res => {
          if (res.data.success) {
            setWeddingProfile(res.data.profile);
          }
        })
        .catch(() => {});
    }
  }, [authToken]);

  const login = async (email, password) => {
    const res = await api.auth.login(email, password);
    if (res.data.success) {
      const { token, user } = res.data;
      localStorage.setItem('hh_auth_token', token);
      localStorage.setItem('hh_user_data', JSON.stringify(user));
      setAuthToken(token);
      setCurrentUser(user);
      setIsAuthModalOpen(false);
      setIsPortalOpen(true);
      return user;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const register = async (data) => {
    const res = await api.auth.register(data);
    if (res.data.success) {
      const { token, user } = res.data;
      localStorage.setItem('hh_auth_token', token);
      localStorage.setItem('hh_user_data', JSON.stringify(user));
      setAuthToken(token);
      setCurrentUser(user);
      setIsAuthModalOpen(false);
      setIsPortalOpen(true);
      return user;
    }
    throw new Error(res.data.message || 'Registration failed');
  };

  const logout = () => {
    api.auth.logout();
    setAuthToken(null);
    setCurrentUser(null);
    setWeddingProfile(null);
    setIsPortalOpen(false);
  };

  const quickLoginCouple = async () => {
    return login('couple@heritageharmony.com', 'Password123!');
  };

  const quickLoginAdmin = async () => {
    return login('admin@heritageharmony.com', 'AdminSecret2026!');
  };

  const dismissAuthModal = () => {
    setIsAuthModalOpen(false);
    sessionStorage.setItem('hh_guest_dismissed', 'true');
  };

  const openAuthModal = () => {
    setIsAuthModalOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authToken,
        isAuthModalOpen,
        isPortalOpen,
        activePortalTab,
        weddingProfile,
        setActivePortalTab,
        setIsPortalOpen,
        openAuthModal,
        dismissAuthModal,
        login,
        register,
        logout,
        quickLoginCouple,
        quickLoginAdmin,
        setWeddingProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
