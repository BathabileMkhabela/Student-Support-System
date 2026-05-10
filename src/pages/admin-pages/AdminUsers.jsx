import { useEffect, useMemo, useState } from "react";
import api from "../../utilities/axiosConfig";
import "./AdminUsers.css";

export default function AdminUsers() {
  const [rows, setRows] = useState([]);

  // filters
  const [q, setQ] = useState("");
  const [from, setFrom] = useState(""); // yyyy-mm-dd
  const [to, setTo] = useState("");     // yyyy-mm-dd

  // pagination
  const [page, setPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.get("/api/users");
        if (mounted) setRows(res.data ?? []);
      } catch (e) {
        console.error("Load users failed:", e);
      }
    })();
    return () => (mounted = false);
  }, []);

  const clearFilters = () => {
    setQ("");
    setFrom("");
    setTo("");
  };

  // helpers
  const norm = (v) => (v ?? "").toString().toLowerCase();
  const dateOnly = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  };
  const parseYMD = (s) => {
    if (!s) return null;
    const [yy, mm, dd] = s.split("-").map(Number);
    if (!yy || !mm || !dd) return null;
    return new Date(Date.UTC(yy, mm - 1, dd));
  };

  const filtered = useMemo(() => {
    const needle = norm(q);
    const fromD = parseYMD(from);
    const toD = parseYMD(to);
    const toDPlus1 = toD ? new Date(toD.getTime() + 24 * 60 * 60 * 1000) : null;

    return rows.filter((u) => {
      const roles = (u.rolesName || u.roles || []);
      const hay =
        norm(u.username) +
        " " +
        norm(u.email) +
        " " +
        norm(u.contactNumber) +
        " " +
        norm(roles.join?.(", ") ?? "");
      if (needle && !hay.includes(needle)) return false;

      const created = dateOnly(u.createdAt);
      if (fromD && (!created || created < fromD)) return false;
      if (toDPlus1 && (!created || created >= toDPlus1)) return false;

      return true;
    });
  }, [rows, q, from, to]);

  // pagination slice (12 per page)
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  // 🔹 Reset to first page when filters/data change
  useEffect(() => {
    setPage(1);
  }, [q, from, to, rows.length]);

  // 🔹 Clamp page into valid range whenever totalPages changes
  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), totalPages));
  }, [totalPages]);

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        {/* Heading always at the top */}
        <h5 className="card-title mb-3">Users</h5>

        {/* Filters */}
        <form
          className="row g-2 mb-3"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="col-12 col-md-4">
            <label className="form-label small mb-1 d-block">Search</label>
            <input
              className="form-control"
              placeholder="Username, email, contact, roles"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small mb-1 d-block">Created from</label>
            <input
              type="date"
              className="form-control"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small mb-1 d-block">to</label>
            <input
              type="date"
              className="form-control"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-2 d-grid">
            <label className="form-label small mb-1 d-block">&nbsp;</label>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>
        </form>

        {/* Table */}
        <div className="table-responsive au-scroll">
          <table className="table table-striped align-middle au-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Roles</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-muted">No users found.</td></tr>
              ) : (
                paginated.map((u) => (
                  <tr key={u.id}>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>{u.contactNumber || "—"}</td>
                    <td>{(u.rolesName || u.roles || []).join?.(", ")}</td>
                    <td>{u.createdAt ? new Date(u.createdAt).toLocaleString() : "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {filtered.length > 0 && (
          <div className="d-flex justify-content-between align-items-center mt-3">
            <button className="btn btn-outline-secondary" disabled={page === 1} onClick={goPrev}>
              Previous
            </button>
            <span className="small text-muted">
              Page {page} of {totalPages}
            </span>
            <button className="btn btn-outline-secondary" disabled={page === totalPages} onClick={goNext}>
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
