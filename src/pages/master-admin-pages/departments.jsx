import React, { useEffect, useState } from "react";
import api from "../../utilities/axiosConfig";
import "./master-pages.css";

const EMPTY_FORM = { name: "", code: "", description: "" };

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create, obj = edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDepts = async () => {
    try {
      const r = await api.get("/api/master/departments");
      setDepartments(r.data || []);
    } catch {
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDepts(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  const openEdit = (dept) => {
    setEditTarget(dept);
    setForm({ name: dept.name, code: dept.code, description: dept.description || "" });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setError("");
  };

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (editTarget) {
        await api.put(`/api/master/departments/${editTarget.id}`, form);
        setSuccess("Department updated.");
      } else {
        await api.post("/api/master/departments", form);
        setSuccess("Department created.");
      }
      closeModal();
      fetchDepts();
    } catch (err) {
      setError(err?.response?.data || "Operation failed. Please try again.");
    } finally {
      setSubmitting(false);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this department? All associated data may be affected.")) return;
    setDeletingId(id);
    try {
      await api.delete(`/api/master/departments/${id}`);
      setSuccess("Department deleted.");
      setDepartments(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      alert(err?.response?.data || "Failed to delete department.");
    } finally {
      setDeletingId(null);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const filtered = departments.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mp-page">
      {/* ── Header ── */}
      <div className="mp-page-header">
        <div>
          <h1 className="mp-page-title">Departments</h1>
          <p className="mp-page-sub">Create and manage university departments</p>
        </div>
        <button className="mp-btn-primary" onClick={openCreate}>
          <PlusIcon /> Add Department
        </button>
      </div>

      {success && <div className="mp-alert mp-alert-success">{success}</div>}

      {/* ── Search ── */}
      <div className="mp-search-row">
        <div className="mp-search-wrap">
          <SearchIcon />
          <input
            className="mp-search-input"
            placeholder="Search by name or code…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="mp-count-badge">{filtered.length} department{filtered.length !== 1 ? "s" : ""}</div>
      </div>

      {/* ── Table ── */}
      <div className="mp-table-wrap">
        {loading ? (
          <div className="mp-loading">
            {[1,2,3].map(i => <div key={i} className="mp-skeleton-row" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mp-empty">
            <EmptyIcon />
            <p>{search ? "No departments match your search." : "No departments yet. Add your first one!"}</p>
          </div>
        ) : (
          <table className="mp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Code</th>
                <th>Description</th>
                <th>Admins</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((dept, i) => (
                <tr key={dept.id}>
                  <td className="mp-td-muted">{i + 1}</td>
                  <td>
                    <div className="mp-dept-name">
                      <span className="mp-dept-dot" />
                      {dept.name}
                    </div>
                  </td>
                  <td><span className="mp-code-badge">{dept.code}</span></td>
                  <td className="mp-td-muted mp-desc">{dept.description || <em>—</em>}</td>
                  <td>
                    <span className="mp-count-pill">{dept.adminCount ?? 0}</span>
                  </td>
                  <td>
                    <div className="mp-action-btns">
                      <button className="mp-btn-icon mp-btn-edit" onClick={() => openEdit(dept)} title="Edit">
                        <EditIcon />
                      </button>
                      <button
                        className="mp-btn-icon mp-btn-delete"
                        onClick={() => handleDelete(dept.id)}
                        disabled={deletingId === dept.id}
                        title="Delete"
                      >
                        {deletingId === dept.id ? <SpinIcon /> : <TrashIcon />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className="mp-modal-overlay" onClick={closeModal}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2>{editTarget ? "Edit Department" : "Add Department"}</h2>
              <button className="mp-modal-close" onClick={closeModal}><CloseIcon /></button>
            </div>

            <form className="mp-form" onSubmit={handleSubmit}>
              {error && <div className="mp-alert mp-alert-error">{error}</div>}

              <div className="mp-form-group">
                <label>Department Name <span className="mp-required">*</span></label>
                <input
                  name="name"
                  className="mp-input"
                  placeholder="e.g. Computer Science"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mp-form-group">
                <label>Department Code <span className="mp-required">*</span></label>
                <input
                  name="code"
                  className="mp-input"
                  placeholder="e.g. CS"
                  value={form.code}
                  onChange={handleChange}
                  required
                  maxLength={10}
                  style={{ textTransform: "uppercase" }}
                  onInput={e => e.target.value = e.target.value.toUpperCase()}
                />
              </div>

              <div className="mp-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  className="mp-input mp-textarea"
                  placeholder="Brief description of this department…"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              <div className="mp-modal-footer">
                <button type="button" className="mp-btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="mp-btn-primary" disabled={submitting}>
                  {submitting ? <><SpinIcon /> Saving…</> : (editTarget ? "Update" : "Create Department")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Icons ───────────────────────────────────────────────────────────────────
const PlusIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const SearchIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const EditIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const TrashIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
const CloseIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const SpinIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:"spin 0.8s linear infinite"}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>;
const EmptyIcon = () => <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{opacity:0.25}}><rect x="2" y="7" width="20" height="15" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;