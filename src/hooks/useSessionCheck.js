import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utilities/axiosConfig";

const useSessionCheck = () => {
    /*
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    api.get("/api/auth/me", { signal: controller.signal })
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          // interceptor will also handle hard redirect; this is fallback
          localStorage.clear();
          navigate("/login");
        }
      });

    return () => controller.abort();
  }, [navigate]);
  */
};

export default useSessionCheck;
