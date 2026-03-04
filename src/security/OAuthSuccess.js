import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const OAuthSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" }
        });

        if (!response.ok) throw new Error("Unauthorized");

        const data = await response.json();
        const { username, rolesName, results } = data;

        localStorage.setItem("username", username);
        localStorage.setItem("rolesName", JSON.stringify(rolesName));
        localStorage.setItem("results", JSON.stringify(results ?? null));

        window.dispatchEvent(new Event("authChange"));
        navigate("/"); // or role-based landing if you prefer
      } catch (error) {
        console.error("Failed to fetch current user:", error);
        navigate("/login");
      }
    };

    fetchCurrentUser();
  }, [navigate]);

  return <div>Loading...</div>;
};

export default OAuthSuccess;
