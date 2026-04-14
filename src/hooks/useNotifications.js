// src/hooks/useNotifications.js
//
// Uses notificationService — never calls the API directly.

import { useState, useEffect, useCallback } from 'react';
import notificationService from '../services/notificationService';

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const [loading, setLoading]             = useState(false);

  // Stable reference — safe in any useEffect dependency array
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data);
      // Backend field is isRead (Java Boolean → JSON isRead)
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (err) {
      // 401/403 are handled by the axiosConfig interceptor — suppress here
      if (typeof err !== 'string' || !err.includes('Session expired')) {
        console.error('useNotifications: refresh failed', err);
      }
    } finally {
      setLoading(false);
    }
  }, []); // empty deps → stable forever

  // Fetch once on mount
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Mark one notification as read
  const markAsRead = useCallback(async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('useNotifications: markAsRead failed', err);
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('useNotifications: markAllAsRead failed', err);
    }
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    refresh,
    markAsRead,
    markAllAsRead,
  };
}