import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  Search, User, Mail, X, Filter, MessageSquare, Loader,
} from "lucide-react";
import ticketService from "../../services/ticketService";
import "./LecturerStudents.css";

const STATUS_MAP = {
  OPEN: "Open", IN_PROGRESS: "In Progress", CLOSED: "Closed",
  RESOLVED: "Closed", ESCALATED: "Open", ON_HOLD: "In Progress",
};

function deriveStudents(tickets) {
  const map = new Map();
  for (const t of tickets) {
    const name = t.createdBy ?? "Unknown";
    if (!map.has(name)) {
      map.set(name, { name, tickets: [], openCount: 0 });
    }
    const s = map.get(name);
    s.tickets.push(t);
    if (t.status === "OPEN" || t.status === "ESCALATED") s.openCount++;
  }
  return [...map.values()];
}

export default function LecturerStudents() {
  const [students, setStudents]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected]         = useState(null);
  const [message, setMessage]           = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const tickets = await ticketService.getAssignedTickets();
      setStudents(deriveStudents(tickets));
    } catch {
      toast.error("Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch = s.name.toLowerCase().includes(q);
    const matchStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && s.openCount > 0) ||
      (statusFilter === "Inactive" && s.openCount === 0);
    return matchSearch && matchStatus;
  });

  const sendMessage = () => {
    if (!message.trim()) return;
    toast.success(`Message sent to ${selected.name}!`);
    setMessage("");
  };

  return (
    <div className="lsn-container fade-in">
      <div className="lsn-header-row">
        <h2 className="lsn-heading">My Students</h2>
        <span className="lsn-count">{filtered.length} student{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="lsn-toolbar">
        <div className="lsn-search-wrap">
          <Search size={15} className="lsn-search-icon" />
          <input
            className="lsn-search"
            placeholder="Search by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="lsn-clear" onClick={() => setSearch("")}><X size={13} /></button>}
        </div>

        <div className="lsn-filters">
          <Filter size={13} className="text-muted me-1" />
          {["All", "Active", "Inactive"].map((s) => (
            <button
              key={s}
              className={`lsn-chip ${statusFilter === s ? "lsn-chip-active" : ""}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="lsn-empty">
          <Loader size={36} className="mb-2 text-muted spin" />
          <p>Loading…</p>
        </div>
      ) : (
        <div className="lsn-grid">
          {filtered.length === 0 ? (
            <div className="lsn-empty">
              <User size={36} className="mb-2 text-muted" />
              <p>{students.length === 0 ? "No students on your assigned tickets yet." : "No students match your search."}</p>
            </div>
          ) : filtered.map((student, i) => (
            <div key={i} className="lsn-card" onClick={() => setSelected(student)}>
              <div className="lsn-card-avatar">{student.name.charAt(0)}</div>
              <div className="lsn-card-body">
                <span className="lsn-name">{student.name}</span>
                <div className="lsn-card-meta">
                  <span className={`lsn-status lsn-status-${student.openCount > 0 ? "active" : "inactive"}`}>
                    {student.openCount > 0 ? "Active" : "No open tickets"}
                  </span>
                </div>
              </div>
              <div className="lsn-card-right">
                {student.tickets.length > 0 && (
                  <span className="lsn-ticket-count">
                    {student.tickets.length} ticket{student.tickets.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="lsn-overlay" onClick={() => setSelected(null)}>
          <div className="lsn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lsn-modal-header">
              <div className="lsn-modal-avatar">{selected.name.charAt(0)}</div>
              <div className="lsn-modal-info">
                <h5 className="lsn-modal-name">{selected.name}</h5>
                <span className={`lsn-status lsn-status-${selected.openCount > 0 ? "active" : "inactive"}`}>
                  {selected.openCount > 0 ? "Has open tickets" : "No open tickets"}
                </span>
              </div>
              <button className="lsn-close-btn" onClick={() => setSelected(null)}><X size={18} /></button>
            </div>

            <div className="lsn-modal-stats">
              <div className="lsn-ms">
                <span className="lsn-ms-val">{selected.tickets.length}</span>
                <span className="lsn-ms-lbl">Total Tickets</span>
              </div>
              <div className="lsn-ms">
                <span className="lsn-ms-val">{selected.openCount}</span>
                <span className="lsn-ms-lbl">Open</span>
              </div>
              <div className="lsn-ms">
                <span className="lsn-ms-val">{selected.tickets.length - selected.openCount}</span>
                <span className="lsn-ms-lbl">Resolved</span>
              </div>
            </div>

            <div className="lsn-modal-details">
              {selected.tickets.slice(0, 3).map((t) => (
                <div key={t.id} className="lsn-detail-row">
                  <Mail size={14} className="me-2 text-muted" />
                  <span className="me-2">{t.ticketNumber}</span>
                  <span className="lsn-ticket-subject">{t.subject}</span>
                  <span className={`lsn-status ms-auto lsn-status-${STATUS_MAP[t.status]?.toLowerCase().replace(" ", "-") ?? "open"}`}>
                    {STATUS_MAP[t.status] ?? t.status}
                  </span>
                </div>
              ))}
              {selected.tickets.length > 3 && (
                <div className="lsn-detail-row text-muted" style={{ fontSize: "0.8rem" }}>
                  +{selected.tickets.length - 3} more ticket{selected.tickets.length - 3 !== 1 ? "s" : ""}
                </div>
              )}
            </div>

            <div className="lsn-msg-section">
              <label className="lsn-msg-label"><MessageSquare size={14} className="me-1" />Send Direct Message</label>
              <textarea
                className="lsn-msg-input"
                rows={3}
                placeholder={`Write a message to ${selected.name}…`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="lsn-msg-actions">
                <button className="lsn-cancel-btn" onClick={() => setSelected(null)}>Close</button>
                <button className="lsn-send-btn" onClick={sendMessage} disabled={!message.trim()}>
                  <Mail size={13} className="me-1" />Send Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
