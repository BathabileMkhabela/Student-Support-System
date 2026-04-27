import React, { useEffect, useState } from "react";
import api from "../../utilities/axiosConfig";
import "./master-pages.css";

const EMPTY_FORM = { 
  name: "", 
  code: "", 
  description: "", 
  universityId: "", 
  facultyId: "", 
  hod: "", 
  contactEmail: "", 
  contactPhone: "" 
};

// Icons
const PlusIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const SearchIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const EditIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const TrashIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
const CloseIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const SpinIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:"spin 0.8s linear infinite",display:"inline-block",marginRight:"6px"}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>;
const EmptyIcon = () => <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{opacity:0.25}}><rect x="2" y="7" width="20" height="15" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;
const DeptIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="15" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;
const UniIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>;
const FacultyIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 12h8"/><path d="M12 6v12"/></svg>;

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [filterUni, setFilterUni] = useState("");
  const [filterFaculty, setFilterFaculty] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dRes, uRes, fRes] = await Promise.all([
        api.get("/api/master/departments"),
        api.get("/api/master/universities"),
        api.get("/api/master/faculties")
      ]);
      setDepartments(dRes.data || []);
      setUniversities(uRes.data || []);
      setFaculties(fRes.data || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setDepartments([]);
      setUniversities([]);
      setFaculties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Filter faculties based on selected university
  const filteredFaculties = faculties.filter(f => 
    !form.universityId || f.universityId === parseInt(form.universityId)
  );

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  const openEdit = (dept) => {
    setEditTarget(dept);
    setForm({
      name: dept.name || "",
      code: dept.code || "",
      description: dept.description || "",
      universityId: dept.universityId || "",
      facultyId: dept.facultyId || "",
      hod: dept.hod || "",
      contactEmail: dept.contactEmail || "",
      contactPhone: dept.contactPhone || ""
    });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    // Reset faculty when university changes
    if (name === "universityId") {
      setForm(f => ({ ...f, facultyId: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (editTarget) {
        await api.put(`/api/master/departments/${editTarget.id}`, form);
        setSuccess("Department updated successfully.");
      } else {
        await api.post("/api/master/departments", form);
        setSuccess("Department created successfully.");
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
    if (!window.confirm("Delete this department? All associated data will be affected.")) return;
    setDeletingId(id);
    try {
      await api.delete(`/api/master/departments/${id}`);
      setSuccess("Department deleted successfully.");
      setDepartments(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      alert(err?.response?.data || "Failed to delete department.");
    } finally {
      setDeletingId(null);
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  const getUniName = (id) => universities.find(u => u.id === id)?.name || "—";
  const getFacultyName = (id) => faculties.find(f => f.id === id)?.name || "—";

  const filtered = departments.filter(d => {
    const matchSearch = !search || 
      d.name?.toLowerCase().includes(search.toLowerCase()) || 
      d.code?.toLowerCase().includes(search.toLowerCase());
    const matchUni = !filterUni || d.universityId === parseInt(filterUni);
    const matchFaculty = !filterFaculty || d.facultyId === parseInt(filterFaculty);
    return matchSearch && matchUni && matchFaculty;
  });

  return (
    <div className="mp-page">
      <div className="mp-page-header">
        <div>
          <h1 className="mp-page-title">Departments</h1>
          <p className="mp-page-sub">Manage academic departments under faculties</p>
        </div>
        <button className="mp-btn-primary" onClick={openCreate}>
          <PlusIcon /> Add Department
        </button>
      </div>

      {success && <div className="mp-alert mp-alert-success">{success}</div>}

      <div className="mp-filter-row">
        <div className="mp-search-wrap">
          <SearchIcon />
          <input 
            className="mp-search-input" 
            placeholder="Search departments by name or code..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
          />
        </div>
        <select 
          className="mp-filter-select" 
          value={filterUni} 
          onChange={e => setFilterUni(e.target.value)}
        >
          <option value="">All Universities</option>
          {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select 
          className="mp-filter-select" 
          value={filterFaculty} 
          onChange={e => setFilterFaculty(e.target.value)}
          disabled={!filterUni}
        >
          <option value="">All Faculties</option>
          {faculties.filter(f => !filterUni || f.universityId === parseInt(filterUni)).map(f => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
        <div className="mp-count-badge">{filtered.length} department{filtered.length !== 1 ? "s" : ""}</div>
      </div>

      <div className="mp-table-wrap">
        {loading ? (
          <div className="mp-loading">
            {[1, 2, 3, 4].map(i => <div key={i} className="mp-skeleton-row" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mp-empty">
            <EmptyIcon />
            <p>{search || filterUni || filterFaculty ? "No departments match your filters." : "No departments yet. Add your first one!"}</p>
          </div>
        ) : (
          <table className="mp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Code</th>
                <th>University</th>
                <th>Faculty</th>
                <th>Head of Department</th>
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
                  <td><span className="mp-dept-tag">{getUniName(dept.universityId)}</span></td>
                  <td><span className="mp-dept-tag">{getFacultyName(dept.facultyId)}</span></td>
                  <td className="mp-td-muted">{dept.hod || "—"}</td>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="mp-modal-overlay" onClick={closeModal}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2>{editTarget ? "Edit Department" : "Add New Department"}</h2>
              <button className="mp-modal-close" onClick={closeModal}>
                <CloseIcon />
              </button>
            </div>
            <form className="mp-form" onSubmit={handleSubmit}>
              {error && <div className="mp-alert mp-alert-error">{error}</div>}

              <div className="mp-form-section">
                <h3 className="mp-form-section-title">
                  <DeptIcon /> Department Information
                </h3>
                <div className="mp-form-grid">
                  <div className="mp-form-group mp-form-group-full">
                    <label>Department Name <span className="mp-required">*</span></label>
                    <input 
                      name="name" 
                      className="mp-input" 
                      placeholder="e.g., Computer Science" 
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
                      placeholder="e.g., CS" 
                      value={form.code} 
                      onChange={handleChange} 
                      required 
                      maxLength={10} 
                      style={{ textTransform: "uppercase" }} 
                      onInput={e => e.target.value = e.target.value.toUpperCase()} 
                    />
                  </div>
                  <div className="mp-form-group">
                    <label>Head of Department</label>
                    <input 
                      name="hod" 
                      className="mp-input" 
                      placeholder="e.g., Prof. John Smith" 
                      value={form.hod} 
                      onChange={handleChange} 
                    />
                  </div>
                </div>
              </div>

              <div className="mp-form-section">
                <h3 className="mp-form-section-title">
                  <UniIcon /> Organization Hierarchy
                </h3>
                <div className="mp-form-grid">
                  <div className="mp-form-group">
                    <label>University <span className="mp-required">*</span></label>
                    <select 
                      name="universityId" 
                      className="mp-input mp-select" 
                      value={form.universityId} 
                      onChange={handleChange} 
                      required
                    >
                      <option value="">Select University</option>
                      {universities.map(u => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mp-form-group">
                    <label>Faculty <span className="mp-required">*</span></label>
                    <select 
                      name="facultyId" 
                      className="mp-input mp-select" 
                      value={form.facultyId} 
                      onChange={handleChange} 
                      required 
                      disabled={!form.universityId}
                    >
                      <option value="">Select Faculty</option>
                      {filteredFaculties.map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                    {!form.universityId && (
                      <p className="mp-field-hint">Please select a university first</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mp-form-section">
                <h3 className="mp-form-section-title">
                  <FacultyIcon /> Contact Information
                </h3>
                <div className="mp-form-grid">
                  <div className="mp-form-group">
                    <label>Contact Email</label>
                    <input 
                      name="contactEmail" 
                      type="email" 
                      className="mp-input" 
                      placeholder="dept@university.ac.za" 
                      value={form.contactEmail} 
                      onChange={handleChange} 
                    />
                  </div>
                  <div className="mp-form-group">
                    <label>Contact Phone</label>
                    <input 
                      name="contactPhone" 
                      className="mp-input" 
                      placeholder="+27 12 345 6789" 
                      value={form.contactPhone} 
                      onChange={handleChange} 
                    />
                  </div>
                  <div className="mp-form-group mp-form-group-full">
                    <label>Description</label>
                    <textarea 
                      name="description" 
                      className="mp-input mp-textarea" 
                      placeholder="Brief description of the department..." 
                      rows={3} 
                      value={form.description} 
                      onChange={handleChange} 
                    />
                  </div>
                </div>
              </div>

              <div className="mp-modal-footer">
                <button type="button" className="mp-btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="mp-btn-primary" disabled={submitting}>
                  {submitting ? <><SpinIcon /> Saving…</> : (editTarget ? "Update Department" : "Create Department")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}