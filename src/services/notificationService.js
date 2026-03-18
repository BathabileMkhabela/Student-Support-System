import api from "./api";

class NotificationService {
  // Get all notifications
  async getNotifications(unreadOnly = false) {
    try {
      const response = await api.get("/api/notifications", {
        params: { unread_only: unreadOnly },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      const response = await api.patch(`/api/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      const response = await api.post("/api/notifications/read-all");
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error) {
    return error.response?.data || error.message || "An error occurred";
  }
}

export default new NotificationService();
