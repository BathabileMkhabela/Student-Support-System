import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true,
});

const LOGOUT_PATH = "/api/auth/logout";

// Non-React, safe logout routine (keeps your function name)
const Logout = async () => {
  try {
    // call server to clear cookies/session
    await api.post(LOGOUT_PATH, {});
  } catch (e) {
    // ignore server errors; proceed to client clear
  } finally {
    // Clear client-side state
    localStorage.removeItem("username");
    localStorage.removeItem("rolesName");
    localStorage.removeItem("results");
    sessionStorage.clear();

    // Notify any listeners (e.g., NavBar) about auth change
    window.dispatchEvent(new Event("authChange"));

    // Hard redirect to avoid needing hooks here
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    if ((status === 401 || status === 403) && !url.endsWith(LOGOUT_PATH)) {
      await Logout(); // safe to call here
    }
    return Promise.reject(error);
  }
);

export default api;
export { Logout }; // preserve named export in case you use it elsewhere
