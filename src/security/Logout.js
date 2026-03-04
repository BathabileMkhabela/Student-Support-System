import React, { useEffect, useState } from 'react';
import api from '../utilities/axiosConfig';
import { useNavigate } from 'react-router-dom';
import NavBar from '../components/NavBar';

const Logout = () => {
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("username") && localStorage.getItem("rolesName");
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const response = await api.post("/api/auth/logout", {}); // uses same axios instance (with creds)
      // Clear client state regardless
      localStorage.removeItem("username");
      localStorage.removeItem("rolesName");
      localStorage.removeItem("results");
      sessionStorage.clear();

      setMessage(response?.data?.message || "Logout successful!");

      window.dispatchEvent(new Event("authChange"));
      setTimeout(() => navigate("/login"), 800);
    } catch (error) {
      console.error("Logout failed:", error);
      // Still clear client and go to login to avoid a stuck session
      localStorage.removeItem("username");
      localStorage.removeItem("rolesName");
      localStorage.removeItem("results");
      sessionStorage.clear();
      window.dispatchEvent(new Event("authChange"));
      setMessage("Server logout failed, but your local session was cleared.");
      setTimeout(() => navigate("/login"), 800);
    }
  };

  return (
    <>
      <NavBar />
      <div className="container mt-5">
        <div className="card">
          <div className="card-body">
            <h2 className="card-title text-center">Logout</h2>
            <p className="card-text text-center">Are you sure you want to logout?</p>
            <div className="text-center">
              <button onClick={handleLogout} className="btn btn-danger">
                Logout
              </button>
            </div>
            {message && (
              <div className="alert alert-info mt-3 text-center" role="alert">
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Logout;
