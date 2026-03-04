import api from "./api";

export const authService = {
  async logout() {
    try {
      await api.post("/api/auth/logout", {}); // server clears cookies/session
    } catch (_) {
      // ignore errors here; we still clear client state
    } finally {
      this.clearClientAuth();
      // Hard redirect keeps this independent of React Router context
      window.location.assign("/login");
    }
  },

  async forceLogout(reason = "unknown") {
    // Optional: allow components to listen and react
    window.dispatchEvent(new CustomEvent("auth:logout", { detail: { reason } }));
    await this.logout();
  },

  clearClientAuth() {
    localStorage.removeItem("username");
    localStorage.removeItem("rolesName");
    localStorage.removeItem("results");
    sessionStorage.clear();
    window.dispatchEvent(new Event("authChange"));
  },
};
