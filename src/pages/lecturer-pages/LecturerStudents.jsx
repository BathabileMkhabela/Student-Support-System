import React, { useState } from "react";
import { toast } from "react-toastify";
import {
  Search, User, BookOpen, Mail, Phone, X,
  Filter, MessageSquare,
} from "lucide-react";
import "./LecturerStudents.css";

const MODULES = ["All Modules", "CS101", "CS102", "WD201"];

const STUDENTS = [
  { id: 1, name: "Alice Smith",    email: "alice@uni.edu",   phone: "+27 71 111 1111", module: "CS101", year: 2, status: "Active",   avg: 74, tickets: 3 },
  { id: 2, name: "Bob Johnson",    email: "bob@uni.edu",     phone: "+27 72 222 2222", module: "CS102", year: 1, status: "Active",   avg: 61, tickets: 1 },
  { id: 3, name: "Charlie Davis",  email: "charlie@uni.edu", phone: "+27 73 333 3333", module: "CS101", year: 2, status: "Inactive", avg: 55, tickets: 2 },
  { id: 4, name: "David Lee",      email: "david@uni.edu",   phone: "+27 74 444 4444", module: "WD201", year: 3, status: "Active",   avg: 81, tickets: 2 },
  { id: 5, name: "Sara Nkosi",     email: "sara@uni.edu",    phone: "+27 75 555 5555", module: "CS102", year: 2, status: "Active",   avg: 68, tickets: 1 },
  { id: 6, name: "Lena Mokoena",   email: "lena@uni.edu",    phone: "+27 76 666 6666", module: "CS101", year: 1, status: "Active",   avg: 90, tickets: 0 },
  { id: 7, name: "James Pretorius",email: "james@uni.edu",   phone: "+27 77 777 7777", module: "WD201", year: 3, status: "Inactive", avg: 42, tickets: 4 },
  { id: 8, name: "Fatima Ahmed",   email: "fatima@uni.edu",  phone: "+27 78 888 8888", module: "CS102", year: 1, status: "Active",   avg: 88, tickets: 0 },
];

const avgColor = (avg) => {
  if (avg >= 75) return "#38d39f";
  if (avg >= 50) return "#fca311";
  return "#f85149";
};

export default function LecturerStudents() {
  const [search, setSearch]           = useState("");
  const [moduleFilter, setModuleFilter] = useState("All Modules");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected]       = useState(null);
  const [message, setMessage]         = useState("");

  const filtered = STUDENTS.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch = s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    const matchModule = moduleFilter === "All Modules" || s.module === moduleFilter;
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchSearch && matchModule && matchStatus;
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
        <span className="lsn-count">{filtered.length} students</span>
      </div>

      <div className="lsn-toolbar">
        <div className="lsn-search-wrap">
          <Search size={15} className="lsn-search-icon" />
          <input
            className="lsn-search"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="lsn-clear" onClick={() => setSearch("")}><X size={13} /></button>}
        </div>

        <div className="lsn-filters">
          <Filter size={13} className="text-muted me-1" />
          <select className="lsn-select" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
            {MODULES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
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

      <div className="lsn-grid">
        {filtered.length === 0 ? (
          <div className="lsn-empty">
            <User size={36} className="mb-2 text-muted" />
            <p>No students match your search.</p>
          </div>
        ) : filtered.map((student) => (
          <div key={student.id} className="lsn-card" onClick={() => setSelected(student)}>
            <div className="lsn-card-avatar">{student.name.charAt(0)}</div>
            <div className="lsn-card-body">
              <span className="lsn-name">{student.name}</span>
              <span className="lsn-email">{student.email}</span>
              <div className="lsn-card-meta">
                <span className="lsn-module-badge">{student.module}</span>
                <span className="lsn-year">Year {student.year}</span>
                <span className={`lsn-status lsn-status-${student.status.toLowerCase()}`}>{student.status}</span>
              </div>
            </div>
            <div className="lsn-card-right">
              <div className="lsn-avg-ring" style={{ "--avg-color": avgColor(student.avg) }}>
                <span>{student.avg}%</span>
              </div>
              {student.tickets > 0 && (
                <span className="lsn-ticket-count">{student.tickets} ticket{student.tickets > 1 ? "s" : ""}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="lsn-overlay" onClick={() => setSelected(null)}>
          <div className="lsn-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lsn-modal-header">
              <div className="lsn-modal-avatar">{selected.name.charAt(0)}</div>
              <div className="lsn-modal-info">
                <h5 className="lsn-modal-name">{selected.name}</h5>
                <span className="lsn-modal-meta">{selected.module} · Year {selected.year}</span>
                <span className={`lsn-status lsn-status-${selected.status.toLowerCase()}`}>{selected.status}</span>
              </div>
              <button className="lsn-close-btn" onClick={() => setSelected(null)}><X size={18} /></button>
            </div>

            <div className="lsn-modal-stats">
              <div className="lsn-ms">
                <span className="lsn-ms-val" style={{ color: avgColor(selected.avg) }}>{selected.avg}%</span>
                <span className="lsn-ms-lbl">Average</span>
              </div>
              <div className="lsn-ms">
                <span className="lsn-ms-val">{selected.tickets}</span>
                <span className="lsn-ms-lbl">Tickets</span>
              </div>
              <div className="lsn-ms">
                <span className="lsn-ms-val">{selected.year}</span>
                <span className="lsn-ms-lbl">Year</span>
              </div>
            </div>

            <div className="lsn-modal-details">
              <div className="lsn-detail-row"><Mail size={15} className="me-2" />{selected.email}</div>
              <div className="lsn-detail-row"><Phone size={15} className="me-2" />{selected.phone}</div>
              <div className="lsn-detail-row"><BookOpen size={15} className="me-2" />{selected.module}</div>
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
