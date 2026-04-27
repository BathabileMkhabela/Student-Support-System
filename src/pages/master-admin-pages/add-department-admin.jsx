import React, { useEffect, useState } from "react";
import api from "../../utilities/axiosConfig";
import "./master-pages.css";

const EMPTY_FORM = {
  username: "",
  firstNames: "",
  lastName: "",
  email: "",
  confirmEmail: "",
  contactNumber: "",
  password: "",
  confirmPassword: "",
  departmentId: "",
};

export default function AddDepartmentAdmin() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Inline validation states
  const [emailError, setEmailError] = useState("");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    api.get("/api/master/departments")
      .then(r => setDepartments(r.data || []))
      .catch(() => setDepartments([]));
  }, []);

  // Live validation
  useEffect(() => {
    if (!form.confirmEmail) { setEmailError(""); return; }
    setEmailError(form.email !== form.confirmEmail ? "Emails do not match." : "");
  }, [form.email, form.confirmEmail]);

  useEffect(() => {
    if (!form.confirmPassword) { setPwError(""); return; }
    setPwError(form.password !== form.confirmPassword ? "Passwords do not match." : "");
  }, [form.password, form.confirmPassword]);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const isValid =
    !emailError &&
    !pwError &&
    form.email === form.confirmEmail &&
    form.password === form.confirmPassword &&
    form.email &&
    form.password &&
    form.departmentId;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await api.post("/api/master/admins", {
        username: form.username,
        firstNames: form.firstNames,
        lastName: form.lastName,
        email: form.email,
        contactNumber: form.contactNumber,
        password: form.password,
        departmentId: form.departmentId,
        role: "ADMIN",
      });
      setSuccess(`Admin account for ${form.firstNames} ${form.lastName} created successfully. A verification email has been sent.`);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err?.response?.data || "Failed to create admin. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mp-page">
      {/* ── Header ── */}
      <div className="mp-page-header">
        <div>
          <h1 className="mp-page-title">Add Department Admin</h1>
          <p className="mp-page-sub">Create an admin account and assign them to a department</p>
        </div>
      </div>

      {success && <div className="mp-alert mp-alert-success">{success}</div>}
      {error && <div className="mp-alert mp-alert-error">{error}</div>}

      <div className="mp-form-card">
        <form className="mp-form" onSubmit={handleSubmit}>

          {/* Section: Department */}
          <div className="mp-form-section">
            <h3 className="mp-form-section-title">
              <DeptIcon /> Department Assignment
            </h3>
            <div className="mp-form-group mp-form-group-full">
              <label>Department <span className="mp-required">*</span></label>
              <select
                name="departmentId"
                className="mp-input mp-select"
                value={form.departmentId}
                onChange={handleChange}
                required
              >
                <option value="">— Select a department —</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
              {departments.length === 0 && (
                <p className="mp-field-hint">No departments found. <a href="/master-admin/dashboard/departments" className="mp-link">Create one first.</a></p>
              )}
            </div>
          </div>

          {/* Section: Personal Info */}
          <div className="mp-form-section">
            <h3 className="mp-form-section-title">
              <PersonIcon /> Personal Information
            </h3>
            <div className="mp-form-grid">
              <div className="mp-form-group">
                <label>First Name(s) <span className="mp-required">*</span></label>
                <input
                  name="firstNames"
                  className="mp-input"
                  placeholder="e.g. John"
                  value={form.firstNames}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mp-form-group">
                <label>Last Name <span className="mp-required">*</span></label>
                <input
                  name="lastName"
                  className="mp-input"
                  placeholder="e.g. Doe"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mp-form-group">
                <label>Username <span className="mp-required">*</span></label>
                <input
                  name="username"
                  className="mp-input"
                  placeholder="e.g. jdoe_admin"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mp-form-group">
                <label>Contact Number</label>
                <input
                  name="contactNumber"
                  className="mp-input"
                  placeholder="e.g. 0821234567"
                  value={form.contactNumber}
                  onChange={e => setForm(f => ({ ...f, contactNumber: e.target.value.replace(/\D/g, "") }))}
                  inputMode="numeric"
                  maxLength={15}
                />
              </div>
            </div>
          </div>

          {/* Section: Email */}
          <div className="mp-form-section">
            <h3 className="mp-form-section-title">
              <EmailIcon /> Email Address
            </h3>
            <div className="mp-form-grid">
              <div className="mp-form-group">
                <label>Email <span className="mp-required">*</span></label>
                <input
                  name="email"
                  type="email"
                  className={`mp-input ${emailError ? "mp-input-error" : form.confirmEmail && !emailError ? "mp-input-success" : ""}`}
                  placeholder="admin@university.ac.za"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mp-form-group">
                <label>Confirm Email <span className="mp-required">*</span></label>
                <input
                  name="confirmEmail"
                  type="email"
                  className={`mp-input ${emailError ? "mp-input-error" : form.confirmEmail && !emailError ? "mp-input-success" : ""}`}
                  placeholder="Repeat email"
                  value={form.confirmEmail}
                  onChange={handleChange}
                  required
                />
                {emailError && <span className="mp-field-error">{emailError}</span>}
              </div>
            </div>
          </div>

          {/* Section: Password */}
          <div className="mp-form-section">
            <h3 className="mp-form-section-title">
              <LockIcon /> Password
            </h3>
            <p className="mp-section-hint">A temporary password — the admin should change it after first login.</p>
            <div className="mp-form-grid">
              <div className="mp-form-group">
                <label>Password <span className="mp-required">*</span></label>
                <input
                  name="password"
                  type="password"
                  className={`mp-input ${pwError ? "mp-input-error" : form.confirmPassword && !pwError ? "mp-input-success" : ""}`}
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                />
              </div>
              <div className="mp-form-group">
                <label>Confirm Password <span className="mp-required">*</span></label>
                <input
                  name="confirmPassword"
                  type="password"
                  className={`mp-input ${pwError ? "mp-input-error" : form.confirmPassword && !pwError ? "mp-input-success" : ""}`}
                  placeholder="Repeat password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
                {pwError && <span className="mp-field-error">{pwError}</span>}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="mp-form-footer">
            <button
              type="button"
              className="mp-btn-secondary"
              onClick={() => setForm(EMPTY_FORM)}
              disabled={submitting}
            >
              Clear Form
            </button>
            <button type="submit" className="mp-btn-primary" disabled={submitting || !isValid}>
              {submitting ? <><SpinIcon /> Creating Admin…</> : "Create Admin Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Icons ──
const DeptIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="15" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;
const PersonIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const EmailIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
const LockIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const SpinIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:"spin 0.8s linear infinite",display:"inline-block",marginRight:"6px"}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>;