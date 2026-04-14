import React, { useState } from "react";
import axios from "axios";
import NavBar from "../components/NavBar";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/forgot-password`,
        { email }
      );
      setMessage(response.data || "Password reset link sent.");
    } catch (error) {
      setMessage(
        error?.response?.data?.message || "Account not found or error sending reset link."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <div className="container mt-5 pt-3">
        <h2 className="text-center mb-4 text-accent">Forgot Password</h2>

        <div className="border rounded p-4 shadow-sm so-auth-card">
          <form onSubmit={handleForgotPassword}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label text-lightgray">
                Email Address
              </label>
              <input
                type="email"
                className="form-control sb-input-dark"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn btn-accent w-100 d-flex justify-content-center align-items-center"
              disabled={loading}
            >
              {loading && (
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
              )}
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          {message && (
            <p
              className={`mt-3 text-center auth-message ${
                message.toLowerCase().includes("error") ? "text-danger" : "text-success"
              }`}
              aria-live="polite"
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default ForgotPassword;
