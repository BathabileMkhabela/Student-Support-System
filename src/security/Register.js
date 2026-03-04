import React, { useState, useEffect } from "react";
import { registerUser } from "../services/securityService";
import { NavLink } from "react-router-dom";
import NavBar from "../components/NavBar";
import "./Register.css";

function Register() {
  const [username, setUsername] = useState("");
  const [firstNames, setFirstNames] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [confirmContactNumber, setConfirmContactNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [message, setMessage] = useState("");

  const [emailError, setEmailError] = useState("");
  const [emailsMatch, setEmailsMatch] = useState(false);

  const [contactError, setContactError] = useState("");
  const [contactsMatch, setContactsMatch] = useState(false);

  const [passwordError, setPasswordError] = useState("");
  const [passwordsMatch, setPasswordsMatch] = useState(false);

  const [loading, setLoading] = useState(false); // added earlier

  useEffect(() => {
    if (confirmEmail === "") { setEmailError(""); setEmailsMatch(false); }
    else if (email !== confirmEmail) { setEmailError("Emails do not match."); setEmailsMatch(false); }
    else { setEmailError(""); setEmailsMatch(true); }
  }, [email, confirmEmail]);

  useEffect(() => {
    if (confirmContactNumber === "") { setContactError(""); setContactsMatch(false); }
    else if (contactNumber !== confirmContactNumber) { setContactError("Contact numbers do not match."); setContactsMatch(false); }
    else { setContactError(""); setContactsMatch(true); }
  }, [contactNumber, confirmContactNumber]);

  useEffect(() => {
    if (confirmPassword === "") { setPasswordError(""); setPasswordsMatch(false); }
    else if (password !== confirmPassword) { setPasswordError("Passwords do not match."); setPasswordsMatch(false); }
    else { setPasswordError(""); setPasswordsMatch(true); }
  }, [password, confirmPassword]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!emailsMatch || !contactsMatch || !passwordsMatch) return;

    setLoading(true);
    try {
      await registerUser({ username, firstNames, lastName, email, contactNumber, password, role });
      setMessage("We have sent a user verification link to your email. Please verify that you have created an account with us.");
      alert("We have sent a user verification link to your email. Please verify that you have created an account with us.");
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data || "Registration failed.");
        alert(error.response.data || "Registration failed.");
      } else {
        setMessage("Server error. Please try again.");
        alert("Server error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <div className="container mt-5 pt-3">
        <h2 className="text-center mb-4 text-accent">Register</h2>

        {message && (message.includes("already") || message.includes("error")) ? (
          <p className="mt-3 text-center text-danger">{message}</p>
        ) : (
          <p className="mt-3 text-center text-accent">{message}</p>
        )}

        <div className="border rounded p-4 shadow-sm so-auth-card">
          <form onSubmit={handleRegister}>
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
              />
            </div>

            <div className="mb-3">
              <label htmlFor="firstname" className="form-label text-lightgray">Firstname</label>
              <input
                type="text"
                className="form-control sb-input-dark"
                id="firstname"
                placeholder="Enter firstname"
                value={firstNames}
                onChange={(e) => setFirstNames(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="surname" className="form-label text-lightgray">Surname</label>
              <input
                type="text"
                className="form-control sb-input-dark"
                id="surname"
                placeholder="Enter surname"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            {/* Email */}
            <div className="mb-3">
              <label htmlFor="email" className="form-label text-lightgray">Email</label>
              <input
                type="email"
                className={`form-control sb-input-dark ${emailError ? "is-invalid" : emailsMatch ? "is-valid" : ""}`}
                id="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="confirmEmail" className="form-label text-lightgray">Confirm Email</label>
              <input
                type="email"
                className={`form-control sb-input-dark ${emailError ? "is-invalid" : emailsMatch ? "is-valid" : ""}`}
                id="confirmEmail"
                placeholder="Confirm your email"
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                required
              />
              {emailError && <div className="invalid-feedback">{emailError}</div>}
            </div>

            {/* Contact Number */}
            <div className="mb-3">
              <label htmlFor="contactNumber" className="form-label text-lightgray">Contact Number</label>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="tel"
                maxLength={15}
                className={`form-control sb-input-dark ${contactError ? "is-invalid" : contactsMatch ? "is-valid" : ""}`}
                id="contactNumber"
                placeholder="Enter contact number"
                value={contactNumber}
                onChange={(e) => {
                  const onlyDigits = e.target.value.replace(/\D/g, "");
                  setContactNumber(onlyDigits);
                }}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="confirmContactNumber" className="form-label text-lightgray">Confirm Contact Number</label>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="tel"
                maxLength={15}
                className={`form-control sb-input-dark ${contactError ? "is-invalid" : contactsMatch ? "is-valid" : ""}`}
                id="confirmContactNumber"
                placeholder="Confirm contact number"
                value={confirmContactNumber}
                onChange={(e) => {
                  const onlyDigits = e.target.value.replace(/\D/g, "");
                  setConfirmContactNumber(onlyDigits);
                }}
                required
              />
              {contactError && <div className="invalid-feedback">{contactError}</div>}
            </div>

            {/* Password */}
            <div className="mb-3">
              <label htmlFor="password" className="form-label text-lightgray">Password</label>
              <input
                type="password"
                className={`form-control sb-input-dark ${passwordError ? "is-invalid" : passwordsMatch ? "is-valid" : ""}`}
                id="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label text-lightgray">Confirm Password</label>
              <input
                type="password"
                className={`form-control sb-input-dark ${passwordError ? "is-invalid" : passwordsMatch ? "is-valid" : ""}`}
                id="confirmPassword"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {passwordError && <div className="invalid-feedback">{passwordError}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="role" className="form-label text-lightgray">User Type</label>
              <select
                className="form-select sb-input-dark"
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="STUDENT">Student</option>
                {/* <option value="STUDENT">Student</option> */}
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-accent w-100"
              disabled={loading || !emailsMatch || !contactsMatch || !passwordsMatch}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Processing...
                </>
              ) : (
                "Register"
              )}
            </button>

            <NavLink to="/login" className="pt-4 d-block text-center link-accent">
              Click here to <strong>Login</strong> if you have an account already
            </NavLink>
          </form>
        </div>

        {message && (message.includes("already") || message.includes("error")) ? (
          <p className="mt-3 text-center text-danger">{message}</p>
        ) : (
          <p className="mt-3 text-center text-accent">{message}</p>
        )}
      </div>
    </>
  );
}

export default Register;
