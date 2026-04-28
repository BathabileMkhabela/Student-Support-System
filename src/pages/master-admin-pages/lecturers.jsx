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
  departmentIds: [], // Can be assigned to multiple departments
};

export default function Lecturers() {
  const [lecturers, setLecturers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterUni, setFilterUni] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailError, setEmailError] = useState("");
  const [pwError, setPwError] = useState("");

  const fetchData = async () => {
    try {
      const [lRes, dRes, uRes, fRes] = await Promise.all([
        api.get("/api/master/lecturers"),
        api.get("/api/master/departments"),
        api.get("/api/master/universities"),
        api.get("/api/master/faculties"),
      ]);
      setLecturers(lRes.data || []);
      setDepartments(dRes.data || []);
      setUniversities(uRes.data || []);
      setFaculties(fRes.data || []);
    } catch {
      setLecturers([]);
      setDepartments([]);
      setUniversities([]);
      setFaculties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Live validation
  useEffect(() => {
    if (!form.confirmEmail) {
      setEmailError("");
      return;
    }
    setEmailError(
      form.email !== form.confirmEmail ? "Emails do not match." : "",
    );
  }, [form.email, form.confirmEmail]);

  useEffect(() => {
    if (!form.confirmPassword) {
      setPwError("");
      return;
    }
    setPwError(
      form.password !== form.confirmPassword ? "Passwords do not match." : "",
    );
  }, [form.password, form.confirmPassword]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setError("");
    setEmailError("");
    setPwError("");
    setShowModal(true);
  };

  const openEdit = (lecturer) => {
    setEditTarget(lecturer);
    setForm({
      username: lecturer.username,
      firstNames: lecturer.firstNames,
      lastName: lecturer.lastName,
      email: lecturer.email,
      confirmEmail: lecturer.email,
      contactNumber: lecturer.contactNumber || "",
      password: "",
      confirmPassword: "",
      departmentIds: lecturer.departmentIds || [],
    });
    setError("");
    setEmailError("");
    setPwError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setError("");
  };

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleDepartmentChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(parseInt(options[i].value));
      }
    }
    setForm((f) => ({ ...f, departmentIds: selected }));
  };

  const isValid =
    !emailError &&
    !pwError &&
    form.email === form.confirmEmail &&
    (editTarget || (form.password === form.confirmPassword && form.password)) &&
    form.email &&
    form.firstNames &&
    form.lastName &&
    form.username;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        username: form.username,
        firstNames: form.firstNames,
        lastName: form.lastName,
        email: form.email,
        contactNumber: form.contactNumber,
        departmentIds: form.departmentIds,
        role: "LECTURER",
      };
      if (!editTarget) {
        payload.password = form.password;
      }

      if (editTarget) {
        await api.put(`/api/master/lecturers/${editTarget.id}`, payload);
        setSuccess("Lecturer updated.");
      } else {
        await api.post("/api/master/lecturers", payload);
        setSuccess("Lecturer created. A verification email has been sent.");
      }
      closeModal();
      fetchData();
    } catch (err) {
      setError(err?.response?.data || "Operation failed. Please try again.");
    } finally {
      setSubmitting(false);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lecturer?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/api/master/lecturers/${id}`);
      setSuccess("Lecturer deleted.");
      setLecturers((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      alert(err?.response?.data || "Failed to delete lecturer.");
    } finally {
      setDeletingId(null);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const getDepartmentNames = (ids) => {
    if (!ids || ids.length === 0) return "—";
    return departments
      .filter((d) => ids.includes(d.id))
      .map((d) => d.name)
      .join(", ");
  };

  const filtered = lecturers.filter((l) => {
    const matchSearch =
      !search ||
      l.username?.toLowerCase().includes(search.toLowerCase()) ||
      l.firstNames?.toLowerCase().includes(search.toLowerCase()) ||
      l.lastName?.toLowerCase().includes(search.toLowerCase()) ||
      l.email?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="mp-page">
      <div className="mp-page-header">
        <div>
          <h1 className="mp-page-title">Lecturers</h1>
          <p className="mp-page-sub">
            Manage teaching staff and assign them to departments
          </p>
        </div>
        <button className="mp-btn-primary" onClick={openCreate}>
          <PlusIcon /> Add Lecturer
        </button>
      </div>

      {success && <div className="mp-alert mp-alert-success">{success}</div>}

      <div className="mp-search-row">
        <div className="mp-search-wrap">
          <SearchIcon />
          <input
            className="mp-search-input"
            placeholder="Search by name, username or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="mp-count-badge">
          {filtered.length} lecturer{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      <div className="mp-table-wrap">
        {loading ? (
          <div className="mp-loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="mp-skeleton-row" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mp-empty">
            <EmptyIcon />
            <p>
              {search
                ? "No lecturers match your search."
                : "No lecturers yet. Add your first one!"}
            </p>
          </div>
        ) : (
          <table className="mp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Lecturer</th>
                <th>Username</th>
                <th>Email</th>
                <th>Departments</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lecturer, i) => (
                <tr key={lecturer.id}>
                  <td className="mp-td-muted">{i + 1}</td>
                  <td>
                    <div className="mp-user-cell">
                      <div className="mp-user-avatar">
                        {(lecturer.firstNames?.[0] || "L").toUpperCase()}
                      </div>
                      <div>
                        <div className="mp-user-name">
                          {lecturer.firstNames} {lecturer.lastName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="mp-code-badge">@{lecturer.username}</span>
                  </td>
                  <td>
                    <span className="mp-dept-tag">{lecturer.email}</span>
                  </td>
                  <td className="mp-desc">
                    {getDepartmentNames(lecturer.departmentIds)}
                  </td>
                  <td>
                    <div className="mp-action-btns">
                      <button
                        className="mp-btn-icon mp-btn-edit"
                        onClick={() => openEdit(lecturer)}
                      >
                        <EditIcon />
                      </button>
                      <button
                        className="mp-btn-icon mp-btn-delete"
                        onClick={() => handleDelete(lecturer.id)}
                        disabled={deletingId === lecturer.id}
                      >
                        {deletingId === lecturer.id ? (
                          <SpinIcon />
                        ) : (
                          <TrashIcon />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="mp-modal-overlay" onClick={closeModal}>
          <div className="mp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2>{editTarget ? "Edit Lecturer" : "Add Lecturer"}</h2>
              <button className="mp-modal-close" onClick={closeModal}>
                <CloseIcon />
              </button>
            </div>
            <form className="mp-form" onSubmit={handleSubmit}>
              {error && <div className="mp-alert mp-alert-error">{error}</div>}

              {/* Personal Info */}
              <div className="mp-form-section">
                <h3 className="mp-form-section-title">
                  <PersonIcon /> Personal Information
                </h3>
                <div className="mp-form-grid">
                  <div className="mp-form-group">
                    <label>
                      First Name(s) <span className="mp-required">*</span>
                    </label>
                    <input
                      name="firstNames"
                      className="mp-input"
                      value={form.firstNames}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mp-form-group">
                    <label>
                      Last Name <span className="mp-required">*</span>
                    </label>
                    <input
                      name="lastName"
                      className="mp-input"
                      value={form.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mp-form-group">
                    <label>
                      Username <span className="mp-required">*</span>
                    </label>
                    <input
                      name="username"
                      className="mp-input"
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
                      value={form.contactNumber}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="mp-form-section">
                <h3 className="mp-form-section-title">
                  <EmailIcon /> Email Address
                </h3>
                <div className="mp-form-grid">
                  <div className="mp-form-group">
                    <label>
                      Email <span className="mp-required">*</span>
                    </label>
                    <input
                      name="email"
                      type="email"
                      className={`mp-input ${emailError ? "mp-input-error" : ""}`}
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="mp-form-group">
                    <label>
                      Confirm Email <span className="mp-required">*</span>
                    </label>
                    <input
                      name="confirmEmail"
                      type="email"
                      className={`mp-input ${emailError ? "mp-input-error" : ""}`}
                      value={form.confirmEmail}
                      onChange={handleChange}
                      required
                    />
                    {emailError && (
                      <span className="mp-field-error">{emailError}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Password (only for new lecturers) */}
              {!editTarget && (
                <div className="mp-form-section">
                  <h3 className="mp-form-section-title">
                    <LockIcon /> Temporary Password
                  </h3>
                  <div className="mp-form-grid">
                    <div className="mp-form-group">
                      <label>
                        Password <span className="mp-required">*</span>
                      </label>
                      <input
                        name="password"
                        type="password"
                        className={`mp-input ${pwError ? "mp-input-error" : ""}`}
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                      />
                    </div>
                    <div className="mp-form-group">
                      <label>
                        Confirm Password <span className="mp-required">*</span>
                      </label>
                      <input
                        name="confirmPassword"
                        type="password"
                        className={`mp-input ${pwError ? "mp-input-error" : ""}`}
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                      {pwError && (
                        <span className="mp-field-error">{pwError}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Department Assignment */}
              <div className="mp-form-section">
                <h3 className="mp-form-section-title">
                  <DeptIcon /> Department Assignment
                </h3>
                <div className="mp-form-group mp-form-group-full">
                  <label>Assign to Departments</label>
                  <select
                    multiple
                    className="mp-input mp-select"
                    value={form.departmentIds.map(String)}
                    onChange={handleDepartmentChange}
                    style={{ minHeight: "100px" }}
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={String(d.id)}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                  <p className="mp-field-hint">
                    Hold Ctrl/Cmd to select multiple departments
                  </p>
                </div>
              </div>

              <div className="mp-modal-footer">
                <button
                  type="button"
                  className="mp-btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mp-btn-primary"
                  disabled={submitting || !isValid}
                >
                  {submitting ? (
                    <>
                      <SpinIcon /> Saving…
                    </>
                  ) : editTarget ? (
                    "Update Lecturer"
                  ) : (
                    "Create Lecturer"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Icons
const PlusIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const SearchIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const EditIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const TrashIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);
const CloseIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const SpinIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    style={{
      animation: "spin 0.8s linear infinite",
      display: "inline-block",
      marginRight: "6px",
    }}
  >
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);
const EmptyIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    style={{ opacity: 0.25 }}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const PersonIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const EmailIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);
const LockIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const DeptIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect x="2" y="7" width="20" height="15" rx="2" />
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
  </svg>
);
