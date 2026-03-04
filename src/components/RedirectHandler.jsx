import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const RedirectHandler = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const rolesString = localStorage.getItem("rolesName");
    if (!rolesString) {
      navigate("/login");
      return;
    }

    try {
      const roles = JSON.parse(rolesString);
      if (roles.includes("ADMIN")) navigate("/admin/dashboard");
      else if (roles.includes("LECTURER")) navigate("/lecturer/dashboard");
      else if (roles.includes("STUDENT")) navigate("/student/dashboard");
      else if (roles.includes("MASTER_ADMIN")) navigate("/master-admin/dashboard");
      else navigate("/");
    } catch {
      localStorage.clear();
      navigate("/login");
    }
  }, [navigate]);

  return <p>Redirecting...</p>;
};

export default RedirectHandler;
