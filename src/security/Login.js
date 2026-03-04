import React, { useState, useEffect, useCallback } from "react";
import api from "../utilities/axiosConfig";
import { useNavigate, NavLink } from "react-router-dom";
import GoogleLoginButton from "./GoogleLoginButton";
import NavBar from "../components/NavBar";
import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [savedUsername, setSavedUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaToken, setMfaToken] = useState("");
  const [message, setMessage] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);

  // NEW: loading states
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loadingMfa, setLoadingMfa] = useState(false);

  const navigate = useNavigate();

  const redirectUserByRoles = useCallback((roles) => {
    if (!roles || roles.length === 0) { navigate("/"); return; }
    if (roles.includes("ADMIN")) navigate("/admin/dashboard");
    else if (roles.includes("LECTURER")) navigate("/lecturer/dashboard");
    else if (roles.includes("STUDENT")) navigate("/student/dashboard");
    else if (roles.includes("MASTER_ADMIN")) navigate("/master-admin/dashboard");
    else navigate("/");
  }, [navigate]);

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    const storedRoles = localStorage.getItem("rolesName");
    if (storedUsername && storedRoles) {
      try { redirectUserByRoles(JSON.parse(storedRoles)); }
      catch { localStorage.clear(); }
    }
  }, [redirectUserByRoles]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoadingLogin(true);
    try {
      const response = await api.post("/api/auth/login", { username, password });
      if (response.data === "MFA_REQUIRED") {
        setMfaRequired(true);
        setMessage("MFA required. Please check your email for your verification code.");
        setSavedUsername(username);
      } else {
        const { username: resUsername, rolesName, results } = response.data;
        localStorage.setItem("username", resUsername);
        localStorage.setItem("rolesName", JSON.stringify(rolesName));
        localStorage.setItem("results", JSON.stringify(results ?? null));
        window.dispatchEvent(new Event("authChange"));
        redirectUserByRoles(rolesName);
      }
    } catch (error) {
      setMessage(
        error?.response?.data ||
        "Invalid username or password."
      );
    } finally {
      setLoadingLogin(false);
    }
  };

  const handleMfaVerification = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!savedUsername) { setMessage("Username missing for MFA verification."); return; }

    setLoadingMfa(true);
    try {
      const response = await api.post("/api/auth/verify-mfa", { username: savedUsername, mfaToken });
      const { name: resUsername, rolesName, results } = response.data;
      localStorage.setItem("username", resUsername);
      localStorage.setItem("rolesName", JSON.stringify(rolesName));
      localStorage.setItem("results", JSON.stringify(results ?? null));
      window.dispatchEvent(new Event("authChange"));
      redirectUserByRoles(rolesName);
    } catch (error) {
      setMessage("MFA verification failed: " + (error?.response?.data?.message || "Unknown error"));
    } finally {
      setLoadingMfa(false);
    }
  };

  const isLoggedIn = localStorage.getItem("username") && localStorage.getItem("rolesName");
  if (isLoggedIn) return null;

  const disableAuthInputs = loadingLogin || loadingMfa;

  return (
    <>
      <NavBar />
      <div className="container mt-5 pt-3">
        <h2 className="text-center mb-4 text-accent">Smart Student Help Desk</h2>

        <div className="border rounded p-4 shadow-sm so-auth-card">
          {!mfaRequired ? (
            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label htmlFor="username" className="form-label text-lightgray">Username</label>
                <input
                  type="text"
                  className="form-control sb-input-dark"
                  id="username"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={disableAuthInputs}
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label text-lightgray">Password</label>
                <div className="input-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control sb-input-dark"
                    id="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={disableAuthInputs}
                  />
                  <button
                    type="button"
                    className="btn btn-muted-outline"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                    disabled={disableAuthInputs}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-accent w-100 mb-2 d-flex justify-content-center align-items-center"
                disabled={loadingLogin}
              >
                {loadingLogin && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                )}
                {loadingLogin ? "Signing in..." : "Login"}
              </button>

              <div className="d-flex justify-content-between">
                <NavLink to="/forgot-password" className="link-accent">Forgot Password?</NavLink>
                <NavLink to="/register" className="link-accent">New user? Signup</NavLink>
              </div>
            </form>
          ) : (
            <div className="mt-4">
              <h3 className="text-center text-accent">MFA Verification</h3>
              <form onSubmit={handleMfaVerification}>
                <div className="mb-3">
                  <label htmlFor="mfaToken" className="form-label text-lightgray">MFA Token</label>
                  <input
                    type="text"
                    className="form-control sb-input-dark"
                    id="mfaToken"
                    placeholder="Enter MFA token"
                    value={mfaToken}
                    onChange={(e) => setMfaToken(e.target.value)}
                    required
                    disabled={disableAuthInputs}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-accent w-100 d-flex justify-content-center align-items-center"
                  disabled={loadingMfa}
                >
                  {loadingMfa && (
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                  )}
                  {loadingMfa ? "Verifying..." : "Verify MFA"}
                </button>
              </form>
            </div>
          )}

          {message && (
            <p className="mt-3 text-center auth-message text-white" aria-live="polite">
              {message}
            </p>
          )}

          <div className="d-flex justify-content-center mt-3">
            <GoogleLoginButton />
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
