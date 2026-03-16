import { useState, useEffect } from 'react';
import api from '../utilities/axiosConfig';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = async (unreadOnly = false) => {
    setLoading(true);
    try {
      const response = await api.get('/notifications', {
        params: { unread_only: unreadOnly }
      });
      setNotifications(response.data.data.content || []);
      setUnreadCount(response.data.data.unread_count || 0);
    } catch (err) {
      setError('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (err) {
      setError('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      await fetchNotifications();
    } catch (err) {
      setError('Failed to mark all as read');
    }
  };

  useEffect(() => {
    fetchNotifications(true);
    
    // Set up polling for new notifications (every 30 seconds)
    const interval = setInterval(() => {
      fetchNotifications(true);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refresh: () => fetchNotifications(true)
  };
};