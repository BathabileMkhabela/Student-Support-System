import { useState, useEffect, useCallback } from "react";
import notificationService from "../services/notificationService";

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async (unreadOnly = false) => {
    setLoading(true);
    setError(null);
    try {
      const response = await notificationService.getNotifications(unreadOnly);
      // Handle different response structures
      const notifs = response.data?.content || response.data || response || [];
      const unread = notifs.filter(n => !n.isRead).length;
      
      setNotifications(notifs);
      setUnreadCount(unread);
      return notifs;
    } catch (err) {
      setError(err.toString());
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      await fetchNotifications(true);
    } catch (err) {
      setError(err.toString());
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      await fetchNotifications(true);
    } catch (err) {
      setError(err.toString());
    }
  };

  useEffect(() => {
    fetchNotifications(true);
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refresh: () => fetchNotifications(true),
  };
};
