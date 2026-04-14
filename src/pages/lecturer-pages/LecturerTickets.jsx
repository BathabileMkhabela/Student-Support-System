import React, { useState, useRef } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle, Clock, XCircle, Search, MessageSquare,
  Send, ChevronDown, Filter, X, AlertCircle,
} from "lucide-react";
import "./LecturerTickets.css";

const INITIAL_TICKETS = [
  {
    id: "TKT-1001", student: "Alice Smith", studentEmail: "alice@uni.edu",
    module: "CS101", subject: "Help with Assignment 2",
    status: "Open", date: "Apr 9, 2026", priority: "High",
    messages: [
      { from: "student", name: "Alice Smith", time: "09:14 AM", text: "Hi, I'm struggling with question 3 of Assignment 2. The recursion isn't making sense to me." },
      { from: "lecturer", name: "Dr. Doe",    time: "10:32 AM", text: "Hi Alice, can you share what you've tried so far? Paste or describe your approach." },
      { from: "student", name: "Alice Smith", time: "10:55 AM", text: "I tried using a base case of n==0 but my stack keeps overflowing on larger inputs." },
    ],
  },
  {
    id: "TKT-1002", student: "Bob Johnson", studentEmail: "bob@uni.edu",
    module: "CS102", subject: "Unable to access course materials",
    status: "In Progress", date: "Apr 8, 2026", priority: "Medium",
    messages: [
      { from: "student", name: "Bob Johnson", time: "08:00 AM", text: "I can't see the Week 5 lecture notes on the portal. Access denied." },
      { from: "lecturer", name: "Dr. Doe",    time: "08:45 AM", text: "Checking your enrollment status now, give me a few minutes." },
    ],
  },
  {
    id: "TKT-1003", student: "Charlie Davis", studentEmail: "charlie@uni.edu",
    module: "CS101", subject: "Clarification on final project",
    status: "Closed", date: "Apr 5, 2026", priority: "Low",
    messages: [
      { from: "student", name: "Charlie Davis", time: "02:00 PM", text: "Is the final project a group or individual submission?" },
      { from: "lecturer", name: "Dr. Doe",      time: "03:00 PM", text: "It's individual. Max 5 pages. See the rubric on the portal." },
    ],
  },
  {
    id: "TKT-1008", student: "David Lee", studentEmail: "david@uni.edu",
    module: "WD201", subject: "Cannot submit final project",
    status: "Open", date: "Apr 9, 2026", priority: "High",
    messages: [
      { from: "student", name: "David Lee", time: "11:30 AM", text: "The submission portal shows an error every time I try to upload my ZIP file." },
    ],
  },
  {
    id: "TKT-1012", student: "Sara Nkosi", studentEmail: "sara@uni.edu",
    module: "CS102", subject: "Lab 4 environment broken",
    status: "In Progress", date: "Apr 9, 2026", priority: "Medium",
    messages: [
      { from: "student", name: "Sara Nkosi", time: "07:50 AM", text: "Lab 4 virtual machine won't boot. Tried restarting three times." },
      { from: "lecturer", name: "Dr. Doe",   time: "08:30 AM", text: "I've escalated this to IT. They'll have a fix by end of day." },
    ],
  },
];

const STATUS_OPTIONS = ["All", "Open", "In Progress", "Closed"];

const getStatusBadge = (status) => {
  const map = {
    Open:        { icon: <XCircle size={13} className="me-1" />,        cls: "lt-badge-danger" },
    "In Progress":{ icon: <Clock size={13} className="me-1" />,     cls: "lt-badge-warning" },
    Closed:      { icon: <CheckCircle size={13} className="me-1" />,    cls: "lt-badge-success" },
  };
  const { icon, cls } = map[status] || { icon: null, cls: "lt-badge-muted" };
  return <span className={`lt-badge ${cls}`}>{icon}{status}</span>;
};

const getPriorityBadge = (priority) => {
  const map = { High: "lt-pri-high", Medium: "lt-pri-medium", Low: "lt-pri-low" };
  return <span className={`lt-priority ${map[priority] || ""}`}>{priority}</span>;
};

export default function LecturerTickets() {
  const [tickets, setTickets]         = useState(INITIAL_TICKETS);
  const [searchTerm, setSearchTerm]   = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selected, setSelected]       = useState(null);
  const [replyText, setReplyText]     = useState("");
  const [sending, setSending]         = useState(false);
  const replyRef                      = useRef(null);

  const filtered = tickets.filter((t) => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      t.subject.toLowerCase().includes(q) ||
      t.student.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      t.module.toLowerCase().includes(q);
    const matchFilter = activeFilter === "All" || t.status === activeFilter;
    return matchSearch && matchFilter;
  });

  const updateStatus = (id, newStatus) => {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, status: newStatus } : t));
    if (selected?.id === id) setSelected((prev) => ({ ...prev, status: newStatus }));
    toast.success(`Ticket ${id} marked as "${newStatus}"`);
  };

  const sendReply = () => {
    if (!replyText.trim() || !selected) return;
    setSending(true);
    setTimeout(() => {
      const newMsg = {
        from: "lecturer", name: "Dr. Doe",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: replyText.trim(),
      };
      const updatedTickets = tickets.map((t) =>
        t.id === selected.id ? { ...t, messages: [...t.messages, newMsg] } : t
      );
      setTickets(updatedTickets);
      setSelected(updatedTickets.find((t) => t.id === selected.id));
      setReplyText("");
      setSending(false);
      toast.success("Reply sent successfully!");
      setTimeout(() => {
        if (replyRef.current) replyRef.current.scrollTop = replyRef.current.scrollHeight;
      }, 50);
    }, 600);
  };

  const counts = {
    Open: tickets.filter((t) => t.status === "Open").length,
    "In Progress": tickets.filter((t) => t.status === "In Progress").length,
    Closed: tickets.filter((t) => t.status === "Closed").length,
  };

  return (
    <div className="lt-container fade-in">

      <div className="lt-heading-row">
        <h2 className="lt-heading">Manage Student Tickets</h2>
        <div className="lt-search-box">
          <Search size={16} className="lt-search-icon" />
          <input
            className="lt-search-input"
            placeholder="Search tickets…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="lt-clear-search" onClick={() => setSearchTerm("")}><X size={14} /></button>
          )}
        </div>
      </div>

      <div className="lt-stat-row mb-3">
        {[
          { label: "Open",        value: counts.Open,          color: "danger"  },
          { label: "In Progress", value: counts["In Progress"], color: "warning" },
          { label: "Resolved",    value: counts.Closed,        color: "success" },
        ].map(({ label, value, color }) => (
          <div key={label} className={`lt-stat lt-stat-${color}`}>
            <span className="lt-stat-val">{value}</span>
            <span className="lt-stat-lbl">{label}</span>
          </div>
        ))}
      </div>

      <div className="lt-filter-row mb-3">
        <Filter size={14} className="me-2 text-muted" />
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            className={`lt-filter-chip ${activeFilter === s ? "lt-chip-active" : ""}`}
            onClick={() => setActiveFilter(s)}
          >
            {s}
            {s !== "All" && counts[s] !== undefined ? ` (${counts[s]})` : ""}
          </button>
        ))}
      </div>

      <div className="lt-table-card">
        <div className="table-responsive">
          <table className="lt-table">
            <thead>
              <tr>
                <th>ID</th><th>Student</th><th>Module</th><th>Subject</th>
                <th>Priority</th><th>Status</th><th>Date</th><th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map((ticket) => (
                <tr key={ticket.id} className="lt-row" onClick={() => setSelected(ticket)}>
                  <td className="lt-id">{ticket.id}</td>
                  <td>
                    <div className="lt-student-cell">
                      <div className="lt-avatar">{ticket.student.charAt(0)}</div>
                      <span>{ticket.student}</span>
                    </div>
                  </td>
                  <td><span className="lt-module-badge">{ticket.module}</span></td>
                  <td className="lt-subject">{ticket.subject}</td>
                  <td>{getPriorityBadge(ticket.priority)}</td>
                  <td>{getStatusBadge(ticket.status)}</td>
                  <td className="lt-date">{ticket.date}</td>
                  <td className="text-end" onClick={(e) => e.stopPropagation()}>
                    <div className="dropdown">
                      <button className="lt-action-btn dropdown-toggle" data-bs-toggle="dropdown">
                        Update <ChevronDown size={12} />
                      </button>
                      <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
                        <li><button className="dropdown-item lt-dd-open"     onClick={() => updateStatus(ticket.id, "Open")}       ><XCircle size={13} className="me-2" />Mark Open</button></li>
                        <li><button className="dropdown-item lt-dd-progress" onClick={() => updateStatus(ticket.id, "In Progress")} ><Clock size={13} className="me-2" />In Progress</button></li>
                        <li><button className="dropdown-item lt-dd-close"    onClick={() => updateStatus(ticket.id, "Closed")}     ><CheckCircle size={13} className="me-2" />Mark Closed</button></li>
                        <li><hr className="dropdown-divider" /></li>
                        <li><button className="dropdown-item"                onClick={() => setSelected(ticket)}                    ><MessageSquare size={13} className="me-2" />View / Reply</button></li>
                      </ul>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="8" className="lt-empty-row">
                    <AlertCircle size={28} className="mb-2 text-muted" /><br />
                    No tickets found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="lt-modal-overlay" onClick={() => setSelected(null)}>
          <div className="lt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lt-modal-header">
              <div>
                <span className="lt-modal-id">{selected.id}</span>
                <h5 className="lt-modal-title">{selected.subject}</h5>
                <span className="lt-modal-meta">
                  {selected.student} · {selected.module} · {selected.date}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                {getStatusBadge(selected.status)}
                {getPriorityBadge(selected.priority)}
                <button className="lt-close-btn" onClick={() => setSelected(null)}><X size={18} /></button>
              </div>
            </div>

            <div className="lt-status-bar">
              {["Open", "In Progress", "Closed"].map((s) => (
                <button
                  key={s}
                  className={`lt-status-btn lt-s-${s.replace(" ", "").toLowerCase()} ${selected.status === s ? "lt-s-active" : ""}`}
                  onClick={() => updateStatus(selected.id, s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="lt-messages" ref={replyRef}>
              {selected.messages.map((msg, i) => (
                <div key={i} className={`lt-msg lt-msg-${msg.from}`}>
                  <div className="lt-msg-avatar">
                    {msg.from === "lecturer" ? "Dr" : msg.name.charAt(0)}
                  </div>
                  <div className="lt-msg-body">
                    <span className="lt-msg-name">{msg.name}</span>
                    <span className="lt-msg-time">{msg.time}</span>
                    <p className="lt-msg-text">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lt-reply-bar">
              <textarea
                className="lt-reply-input"
                rows={3}
                placeholder="Type your reply…"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) sendReply(); }}
              />
              <div className="lt-reply-actions">
                <span className="lt-reply-hint">Ctrl+Enter to send</span>
                <button className="lt-reply-btn" onClick={sendReply} disabled={sending || !replyText.trim()}>
                  {sending ? "Sending…" : <><Send size={14} className="me-1" />Send Reply</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
