import React, { useEffect, useState } from "react";
import api from "../../utilities/axiosConfig";
import "./master-pages.css";

export default function ViewAdmins() {
  const [admins, setAdmins] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [success, setSuccess] = useState("");

  // Edit modal
  const [editAdmin, setEditAdmin] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState("");

  // Detail modal
  const [detailAdmin, setDetailAdmin] = useState(null);

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(""), 3500); };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [aRes, dRes] = await Promise.all([
        api.get("/api/master/admins"),
        api.get("/api/master/departments"),
      ]);
      setAdmins(aRes.data || []);
      setDepartments(dRes.data || []);
    } catch {
      setAdmins([]);
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // ── Filtering ──────────────────────────────────────────────────────────────
  const filtered = admins.filter(a => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      a.username?.toLowerCase().includes(q) ||
      a.firstNames?.toLowerCase().includes(q) ||
      a.lastName?.toLowerCase().includes(q) ||
      a.email?.toLowerCase().includes(q);
    const matchDept = !filterDept || String(a.departmentId) === filterDept;
    const matchStatus =
      !filterStatus ||
      (filterStatus === "active" && a.enabled) ||
      (filterStatus === "disabled" && !a.enabled);
    return matchSearch && matchDept && matchStatus;
  });

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleDelete = async (admin) => {
    if (!window.confirm(`Delete admin "${admin.username}"? This cannot be undone.`)) return;
    setDeletingId(admin.id);
    try {
      await api.delete(`/api/master/admins/${admin.id}`);
      setAdmins(prev => prev.filter(a => a.id !== admin.id));
      flash(`Admin "${admin.username}" deleted.`);
    } catch (err) {
      alert(err?.response?.data || "Failed to delete admin.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (admin) => {
    setTogglingId(admin.id);
    const action = admin.enabled ? "disable" : "enable";
    try {
      await api.patch(`/api/master/admins/${admin.id}/${action}`);
      setAdmins(prev => prev.map(a => a.id === admin.id ? { ...a, enabled: !a.enabled } : a));
      flash(`Admin "${admin.username}" ${action}d.`);
    } catch (err) {
      alert(err?.response?.data || `Failed to ${action} admin.`);
    } finally {
      setTogglingId(null);
    }
  };

  // ── Edit ──────────────────────────────────────────────────────────────────
  const openEdit = (admin) => {
    setEditAdmin(admin);
    setEditForm({
      firstNames: admin.firstNames || "",
      lastName: admin.lastName || "",
      email: admin.email || "",
      contactNumber: admin.contactNumber || "",
      departmentId: admin.departmentId || "",
    });
    setEditError("");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditSubmitting(true);
    setEditError("");
    try {
      const payload = {
        ...editForm,
        departmentId: editForm.departmentId !== "" && editForm.departmentId != null
          ? Number(editForm.departmentId)
          : null,
      };
      await api.put(`/api/master/admins/${editAdmin.id}`, payload);
      flash(`Admin "${editAdmin.username}" updated.`);
      setEditAdmin(null);
      fetchAll();
    } catch (err) {
      setEditError(err?.response?.data || "Update failed.");
    } finally {
      setEditSubmitting(false);
    }
  };

  // ── Dept name helper ───────────────────────────────────────────────────────
  const deptName = (id) => departments.find(d => d.id === id)?.name || "—";

  return (
    <div className="mp-page">
      {/* ── Header ── */}
      <div className="mp-page-header">
        <div>
          <h1 className="mp-page-title">All Admins</h1>
          <p className="mp-page-sub">View, manage and monitor all department administrators</p>
        </div>
        <a href="/master-admin/dashboard/add-admin" className="mp-btn-primary">
          <PlusIcon /> Add Admin
        </a>
      </div>

      {success && <div className="mp-alert mp-alert-success">{success}</div>}

      {/* ── Filters ── */}
      <div className="mp-filter-row">
        <div className="mp-search-wrap">
          <SearchIcon />
          <input
            className="mp-search-input"
            placeholder="Search name, username or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="mp-filter-select"
          value={filterDept}
          onChange={e => setFilterDept(e.target.value)}
        >
          <option value="">All Departments</option>
          {departments.map(d => (
            <option key={d.id} value={String(d.id)}>{d.name}</option>
          ))}
        </select>

        <select
          className="mp-filter-select"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>

        <div className="mp-count-badge">{filtered.length} admin{filtered.length !== 1 ? "s" : ""}</div>
      </div>

      {/* ── Table ── */}
      <div className="mp-table-wrap">
        {loading ? (
          <div className="mp-loading">
            {[1,2,3,4].map(i => <div key={i} className="mp-skeleton-row" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mp-empty">
            <EmptyIcon />
            <p>{search || filterDept || filterStatus ? "No admins match your filters." : "No admins created yet."}</p>
          </div>
        ) : (
          <table className="mp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Admin</th>
                <th>Username</th>
                <th>Department</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((admin, i) => (
                <tr key={admin.id}>
                  <td className="mp-td-muted">{i + 1}</td>
                  <td>
                    <div className="mp-user-cell">
                      <div className="mp-user-avatar">
                        {(admin.firstNames?.[0] || "A").toUpperCase()}
                      </div>
                      <div>
                        <div className="mp-user-name">{admin.firstNames} {admin.lastName}</div>
                        <div className="mp-user-email">{admin.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="mp-code-badge">@{admin.username}</span></td>
                  <td>
                    <span className="mp-dept-tag">{deptName(admin.departmentId)}</span>
                  </td>
                  <td className="mp-td-muted">{admin.contactNumber || "—"}</td>
                  <td>
                    <span className={`mp-status-pill ${admin.enabled ? "active" : "disabled"}`}>
                      {admin.enabled ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td>
                    <div className="mp-action-btns">
                      <button
                        className="mp-btn-icon mp-btn-info"
                        onClick={() => setDetailAdmin(admin)}
                        title="View details"
                      >
                        <EyeIcon />
                      </button>
                      <button
                        className="mp-btn-icon mp-btn-edit"
                        onClick={() => openEdit(admin)}
                        title="Edit"
                      >
                        <EditIcon />
                      </button>
                      <button
                        className={`mp-btn-icon ${admin.enabled ? "mp-btn-warn" : "mp-btn-success"}`}
                        onClick={() => handleToggle(admin)}
                        disabled={togglingId === admin.id}
                        title={admin.enabled ? "Disable" : "Enable"}
                      >
                        {togglingId === admin.id ? <SpinIcon /> : admin.enabled ? <BanIcon /> : <CheckIcon />}
                      </button>
                      <button
                        className="mp-btn-icon mp-btn-delete"
                        onClick={() => handleDelete(admin)}
                        disabled={deletingId === admin.id}
                        title="Delete"
                      >
                        {deletingId === admin.id ? <SpinIcon /> : <TrashIcon />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {editAdmin && (
        <div className="mp-modal-overlay" onClick={() => setEditAdmin(null)}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2>Edit Admin — @{editAdmin.username}</h2>
              <button className="mp-modal-close" onClick={() => setEditAdmin(null)}><CloseIcon /></button>
            </div>
            <form className="mp-form" onSubmit={handleEditSubmit}>
              {editError && <div className="mp-alert mp-alert-error">{editError}</div>}

              <div className="mp-form-grid">
                <div className="mp-form-group">
                  <label>First Name(s)</label>
                  <input className="mp-input" value={editForm.firstNames}
                    onChange={e => setEditForm(f => ({...f, firstNames: e.target.value}))} />
                </div>
                <div className="mp-form-group">
                  <label>Last Name</label>
                  <input className="mp-input" value={editForm.lastName}
                    onChange={e => setEditForm(f => ({...f, lastName: e.target.value}))} />
                </div>
                <div className="mp-form-group">
                  <label>Email</label>
                  <input className="mp-input" type="email" value={editForm.email}
                    onChange={e => setEditForm(f => ({...f, email: e.target.value}))} />
                </div>
                <div className="mp-form-group">
                  <label>Contact Number</label>
                  <input className="mp-input" value={editForm.contactNumber}
                    onChange={e => setEditForm(f => ({...f, contactNumber: e.target.value.replace(/\D/g,"")}))} />
                </div>
                <div className="mp-form-group mp-form-group-full">
                  <label>Department</label>
                  <select className="mp-input mp-select" value={editForm.departmentId}
                    onChange={e => setEditForm(f => ({...f, departmentId: e.target.value}))}>
                    <option value="">— Select —</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mp-modal-footer">
                <button type="button" className="mp-btn-secondary" onClick={() => setEditAdmin(null)}>Cancel</button>
                <button type="submit" className="mp-btn-primary" disabled={editSubmitting}>
                  {editSubmitting ? <><SpinIcon /> Saving…</> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {detailAdmin && (
        <div className="mp-modal-overlay" onClick={() => setDetailAdmin(null)}>
          <div className="mp-modal mp-detail-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h2>Admin Details</h2>
              <button className="mp-modal-close" onClick={() => setDetailAdmin(null)}><CloseIcon /></button>
            </div>
            <div className="mp-detail-body">
              <div className="mp-detail-avatar">
                {(detailAdmin.firstNames?.[0] || "A").toUpperCase()}
              </div>
              <div className="mp-detail-name">{detailAdmin.firstNames} {detailAdmin.lastName}</div>
              <div className="mp-detail-username">@{detailAdmin.username}</div>
              <span className={`mp-status-pill ${detailAdmin.enabled ? "active" : "disabled"}`}>
                {detailAdmin.enabled ? "Active" : "Disabled"}
              </span>

              <div className="mp-detail-grid">
                <div className="mp-detail-row"><span>Email</span><span>{detailAdmin.email}</span></div>
                <div className="mp-detail-row"><span>Contact</span><span>{detailAdmin.contactNumber || "—"}</span></div>
                <div className="mp-detail-row"><span>Department</span><span>{deptName(detailAdmin.departmentId)}</span></div>
                <div className="mp-detail-row"><span>Role</span><span>ADMIN</span></div>
                <div className="mp-detail-row"><span>Created</span><span>{detailAdmin.createdAt ? new Date(detailAdmin.createdAt).toLocaleDateString() : "—"}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Icons ──
const PlusIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const SearchIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const EyeIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const EditIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const BanIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;
const CheckIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>;
const TrashIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
const CloseIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const EmptyIcon = () => <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{opacity:0.25}}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const SpinIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{animation:"spin 0.8s linear infinite",display:"inline-block"}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>;