
import api from "../utilities/axiosConfig";
class NotificationService {

  async getNotifications(unreadOnly = false) {
    try {
      const response = await api.get("/api/notifications", {
        params: unreadOnly ? { unread_only: true } : {},
      });
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async markAsRead(notificationId) {
    try {
      const response = await api.patch(`/api/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async markAllAsRead() {
    try {
      // backend uses @PostMapping("/read-all")
      const response = await api.post("/api/notifications/read-all");
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      return "Session expired. Please log in again.";
    }
    return error.response?.data?.message || error.response?.data || error.message || "An error occurred";
  }
}

const notificationService = new NotificationService();
export default notificationService;