import axios from "axios";
import { authService } from "./authService";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true, // send cookies for cookie-based auth
});

const LOGOUT_PATH = "/api/auth/logout";

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    if ((status === 401 || status === 403) && !url.endsWith(LOGOUT_PATH)) {
      // Best-effort forced logout; avoids hooks from here
      await authService.forceLogout("session_expired");
    }
    return Promise.reject(error);
  }
);

export default api;
