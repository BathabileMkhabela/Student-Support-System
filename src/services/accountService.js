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

  // Get lecturer academic profile (returns the LecturerProfileDTO inside ProfileResponseDTO.profile)
  async getLecturerProfile() {
    try {
      const response = await api.get("/api/v1/users/me");
      return response.data?.profile ?? null;
    } catch (error) {
      if (error.response?.status === 404) return null; // no profile yet
      throw this.handleError(error);
    }
  }

  // Create or update lecturer academic profile
  async saveLecturerProfile(data, hasProfile) {
    try {
      if (hasProfile) {
        await api.put("/api/v1/users/lecturer", data);
      } else {
        await api.post("/api/v1/users/lecturer", data);
      }
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get the current admin's department assignment (AdminMeta via AdminController)
  async getAdminMeta() {
    try {
      const response = await api.get("/api/admin/me");
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) return null;
      throw this.handleError(error);
    }
  }

  // Get staff profile (ADMIN role — returns the StaffProfileDTO inside ProfileResponseDTO.profile)
  async getStaffProfile() {
    try {
      const response = await api.get("/api/v1/users/me");
      return response.data?.profile ?? null;
    } catch (error) {
      if (error.response?.status === 404) return null;
      throw this.handleError(error);
    }
  }

  // Create or update staff profile
  async saveStaffProfile(data, hasProfile) {
    try {
      if (hasProfile) {
        await api.put("/api/v1/users/staff", data);
      } else {
        await api.post("/api/v1/users/staff", data);
      }
      return true;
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

const accountService = new AccountService();
export default accountService;