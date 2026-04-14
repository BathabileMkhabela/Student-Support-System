import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import NavBar from "../components/NavBar";
import "./ResetPassword.css";

function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordsMatch, setPasswordsMatch] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState("");

  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");

  useEffect(() => {
    if (confirmPassword === "") {
      setPasswordError("");
      setPasswordsMatch(false);
    } else if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      setPasswordsMatch(false);
    } else {
      setPasswordError("");
      setPasswordsMatch(true);
    }
  }, [newPassword, confirmPassword]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!passwordsMatch) return;

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/reset-password`,
        { token, newPassword }
      );
      setMessage(response.data);
    } catch (error) {
      setMessage("Failed to reset password.");
    }
  };

  return (
    <>
      <NavBar />
      <div className="container mt-5 pt-3">
        <h2 className="text-center mb-4 text-accent">Reset Password</h2>

        <div className="border rounded p-4 shadow-sm so-auth-card">
          <form onSubmit={handleResetPassword}>
            <div className="mb-3">
              <label htmlFor="newPassword" className="form-label text-lightgray">
                New Password
              </label>
              <input
                type="password"
                className={`form-control sb-input-dark ${
                  passwordError ? "is-invalid" : passwordsMatch ? "is-valid" : ""
                }`}
                id="newPassword"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label text-lightgray">
                Confirm Password
              </label>
              <input
                type="password"
                className={`form-control sb-input-dark ${
                  passwordError ? "is-invalid" : passwordsMatch ? "is-valid" : ""
                }`}
                id="confirmPassword"
                placeholder="Re-type new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {passwordError && <div className="invalid-feedback">{passwordError}</div>}
            </div>

            <button
              type="submit"
              className="btn btn-accent w-100"
              disabled={!passwordsMatch}
            >
              Reset Password
            </button>
          </form>

          {message && <p className="mt-3 text-center auth-message">{message}</p>}
        </div>
      </div>
    </>
  );
}

export default ResetPassword;
