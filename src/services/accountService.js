import api from "./api";

class AccountService {
  // Get current user profile
  async getCurrentUser() {
    try {
      const response = await api.get("/api/account/me");
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await api.put("/api/account", profileData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Change password
  async changePassword(passwordData) {
    try {
      const response = await api.post("/api/account/change-password", passwordData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Upload profile image
  async uploadProfileImage(file) {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.put("/api/account/profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Delete profile image
  async deleteProfileImage() {
    try {
      const response = await api.delete("/api/account/profile-image");
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get profile image URL
  getProfileImageUrl() {
    return `/api/account/profile-image?t=${Date.now()}`;
  }

  handleError(error) {
    return error.response?.data || error.message || "An error occurred";
  }
}

export default new AccountService();