import { useState, useEffect } from "react";
import accountService from "../services/accountService";
import { authService } from "../utilities/authService";
import { toast } from "react-toastify";

export const useAccount = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await accountService.getCurrentUser();
      setProfile(data);
      return data;
    } catch (err) {
      console.error("Failed to fetch profile:", err);
      setError(err.toString());
      
      // If unauthorized, redirect to login
      if (err.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        authService.clearClientAuth();
        window.location.href = "/login";
      } else {
        toast.error("Failed to load profile");
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  // ... rest of the hook


  const updateProfile = async (profileData) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await accountService.updateProfile(profileData);
      setProfile(updated);
      toast.success("Profile updated successfully");
      return updated;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return null;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwordData) => {
    setLoading(true);
    setError(null);
    try {
      await accountService.changePassword(passwordData);
      toast.success("Password changed successfully");
      return true;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return false;
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file) => {
    setLoading(true);
    setError(null);
    try {
      await accountService.uploadProfileImage(file);
      await fetchProfile(); // Refresh profile to get updated image status
      toast.success("Profile image updated");
      return true;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async () => {
    setLoading(true);
    setError(null);
    try {
      await accountService.deleteProfileImage();
      await fetchProfile(); // Refresh profile
      toast.success("Profile image removed");
      return true;
    } catch (err) {
      setError(err.toString());
      toast.error(err.toString());
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
    changePassword,
    uploadImage,
    deleteImage,
    getProfileImageUrl: accountService.getProfileImageUrl,
  };
};
