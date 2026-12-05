
import React, { useCallback, useEffect, useState } from 'react';
import { authService } from '../../services/authService';
import { notificationService } from '../../services/notificationService';
import type { LoginPayload, RegisterPayload, User } from '../../types';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    authService.getCurrentUser(),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!authService.getCurrentUser()) {
      return;
    }

    try {
      const items = await notificationService.getNotifications();
      setUnreadNotifications(items.filter((n) => !n.isRead).length);
    } catch {
      // Non-blocking badge refresh.
    }
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;

    notificationService
      .getNotifications()
      .then((items) => {
        if (active) {
          setUnreadNotifications(items.filter((n) => !n.isRead).length);
        }
      })
      .catch(() => {
        // Non-blocking badge refresh.
      });

    return () => {
      active = false;
    };
  }, [user]);

  const login = async (payload: LoginPayload): Promise<User> => {
    setIsLoading(true);

    try {
      const res = await authService.login(payload);
      setUser(res.user);
      setUnreadNotifications(0);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    setIsLoading(true);

    try {
      const registeredUser = await authService.register(payload);

      // Mock registration creates a local session.
      // Real API registration must be followed by login.
      if (authService.getCurrentUser()) {
        setUser(registeredUser);
        setUnreadNotifications(0);
      }

      return registeredUser;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        unreadNotifications,
        login,
        register,
        logout,
        refreshUnreadCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
