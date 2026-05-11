import React, { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle, Clock, XCircle, Search, MessageSquare,
  Send, ChevronDown, Filter, X, AlertCircle, Loader,
  Sparkles, UserPlus, User,
} from "lucide-react";
import ticketService from "../../services/ticketService";
import accountService from "../../services/accountService";
import api from "../../utilities/axiosConfig";
import { useTicketSocket } from "../../hooks/useTicketSocket";
import "../lecturer-pages/LecturerTickets.css";
import "./AdminTickets.css";

/* ── helpers ── */
function stripMd(text) {
  return text.replace(/\*{1,3}([^*\n]+)\*{1,3}/g, "$1").trim();
}

function parseReply(raw) {
  if (!raw) return null;

  // Numbered format: "3. Suggested Reply: ..."
  let m = raw.match(/3\.\s*\*{0,2}[Ss]uggested\s+[Rr]eply\*{0,2}[:\s]*([\s\S]+?)(?=\n\s*4\.|$)/i);
  if (m) return m[1].trim();

  // Bold-header format: "**Suggested Reply:**\n<content>\n\n**Next Section:**"
  m = raw.match(/\*{1,2}Suggested\s+Reply\*{0,2}:?\*{0,2}\s*\n([\s\S]+?)(?=\n\n?\*{1,2}\w[^*\n]*\*{0,2}:|\s*$)/i);
  if (m) return m[1].trim();

  // Last resort: strip all **bold** markers from the whole response
  return stripMd(raw);
}

const API_TO_STATUS = {
  OPEN: "Open", IN_PROGRESS: "In Progress",
  CLOSED: "Closed", RESOLVED: "Closed",
  ESCALATED: "Open", ON_HOLD: "In Progress",
};
const STATUS_TO_API = { Open: "OPEN", "In Progress": "IN_PROGRESS", Closed: "CLOSED" };
const PRIORITY_LABEL = { 4: "High", 3: "High", 2: "Medium", 1: "Low" };
const STATUS_OPTIONS   = ["All", "Open", "In Progress", "Closed"];
const PRIORITY_OPTIONS = ["All", "High", "Medium", "Low"];

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
}
function formatTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function assignedLabel(t) {
  const a = t.assignedTo;
  if (!a) return "—";
  if (typeof a === "object") return a.name ?? a.username ?? "Staff";
  return a;
}

const getStatusBadge = (status) => {
  const map = {
    Open:          { icon: <XCircle size={13} className="me-1" />,     cls: "lt-badge-danger"  },
    "In Progress": { icon: <Clock size={13} className="me-1" />,       cls: "lt-badge-warning" },
    Closed:        { icon: <CheckCircle size={13} className="me-1" />, cls: "lt-badge-success" },
  };
  const { icon, cls } = map[status] || { icon: null, cls: "lt-badge-muted" };
  return <span className={`lt-badge ${cls}`}>{icon}{status}</span>;
};
const getPriorityBadge = (priority) => {
  const map = { High: "lt-pri-high", Medium: "lt-pri-medium", Low: "lt-pri-low" };
  return <span className={`lt-priority ${map[priority] || ""}`}>{priority}</span>;
};

/* ══════════════════════════════════════════════════════════ */
export default function AdminTickets() {
  const [tickets,         setTickets]         = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [searchTerm,      setSearchTerm]      = useState("");
  const [activeFilter,    setActiveFilter]    = useState("All");
  const [filterPriority,  setFilterPriority]  = useState("All");
  const [filterStudent,   setFilterStudent]   = useState("all");
  const [filterAssigned,  setFilterAssigned]  = useState("all");
  const [selected,        setSelected]        = useState(null);
  const [comments,        setComments]        = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [replyText,       setReplyText]       = useState("");
  const [sending,         setSending]         = useState(false);
  const [currentUserId,   setCurrentUserId]   = useState(null);
  const [currentUser,     setCurrentUser]     = useState(null);
  const [suggestion,      setSuggestion]      = useState(null);
  const [loadingSugg,     setLoadingSugg]     = useState(false);
  const [staff,           setStaff]           = useState([]);
  const [assigning,       setAssigning]       = useState(false);
  const replyRef = useRef(null);

  /* load tickets + staff list */
  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      const [data, usersRes] = await Promise.all([
        ticketService.getTickets(),
        api.get("/api/users"),
      ]);
      const mapped = data.map((t) => ({
        ...t,
        uiStatus:   API_TO_STATUS[t.status] ?? "Open",
        uiPriority: PRIORITY_LABEL[t.priority] ?? "Medium",
        date:       formatDate(t.createdAt),
      }));
      setTickets(mapped);
      const allUsers = usersRes.data ?? [];
      const assignable = allUsers.filter((u) => {
        const roles = u.rolesName ?? u.roles ?? [];
        return roles.includes("LECTURER") || roles.includes("ADMIN");
      });
      setStaff(assignable);
    } catch {
      toast.error("Failed to load tickets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
    accountService.getCurrentUser()
      .then((u) => { setCurrentUserId(u.id); setCurrentUser(u); })
      .catch(() => {});
  }, [loadTickets]);

  /* AI suggestion */
  const fetchSuggestion = useCallback(async (ticket, conversationComments) => {
    setLoadingSugg(true);
    setSuggestion(null);
    try {
      const thread = conversationComments.length
        ? conversationComments.map((c) => `[${c.authorName ?? "User"}]: ${c.message}`).join("\n")
        : "No messages yet.";
      const context = [
        `Subject: ${ticket.subject}`,
        `Description: ${ticket.description ?? ticket.subject}`,
        `Status: ${ticket.uiStatus}`,
        `Priority: ${ticket.uiPriority}`,
        "", "Conversation so far:", thread, "",
        "Based on the above, suggest a professional reply from the admin.",
      ].join("\n");
      const dto = await ticketService.getAiSuggestion(ticket.subject, context);
      const raw = dto?.suggestedReply ?? null;
      setSuggestion(parseReply(raw) ?? raw);
    } catch {
      setSuggestion(null);
    } finally {
      setLoadingSugg(false);
    }
  }, []);

  /* open modal */
  const openModal = async (ticket) => {
    setSelected(ticket);
    setComments([]);
    setReplyText("");
    setSuggestion(null);
    setCommentsLoading(true);
    let loadedComments = [];
    try {
      loadedComments = await ticketService.getComments(ticket.id);
      setComments(loadedComments);
    } catch {
      toast.error("Could not load comments.");
    } finally {
      setCommentsLoading(false);
      setTimeout(() => {
        if (replyRef.current) replyRef.current.scrollTop = replyRef.current.scrollHeight;
      }, 50);
    }
    fetchSuggestion(ticket, loadedComments);
  };

  /* status update */
  const updateStatus = async (ticketId, newUiStatus) => {
    const apiStatus = STATUS_TO_API[newUiStatus];
    try {
      await ticketService.updateStatus(ticketId, apiStatus);
      setTickets((prev) =>
        prev.map((t) => t.id === ticketId ? { ...t, uiStatus: newUiStatus, status: apiStatus } : t)
      );
      if (selected?.id === ticketId)
        setSelected((prev) => ({ ...prev, uiStatus: newUiStatus, status: apiStatus }));
      toast.success(`Ticket marked as "${newUiStatus}"`);
    } catch {
      toast.error("Failed to update status.");
    }
  };

  /* assign to staff */
  const assignTicket = async (ticketId, staffId) => {
    if (!staffId) return;
    setAssigning(true);
    try {
      await ticketService.assignTicket(ticketId, staffId);
      const member = staff.find((s) => s.id === staffId);
      const name = member
        ? `${member.firstNames ?? ""} ${member.lastName ?? ""}`.trim() || member.username
        : "Staff";
      setTickets((prev) =>
        prev.map((t) => t.id === ticketId ? { ...t, assignedTo: name } : t)
      );
      if (selected?.id === ticketId)
        setSelected((prev) => ({ ...prev, assignedTo: name }));
      toast.success(`Ticket assigned to ${name}`);
    } catch {
      toast.error("Failed to assign ticket.");
    } finally {
      setAssigning(false);
    }
  };

  /* send reply */
  const sendReply = async () => {
    if (!replyText.trim() || !selected) return;
    setSending(true);
    try {
      const comment = await ticketService.addComment(selected.id, replyText.trim());
      const updated = [...comments, comment];
      setComments(updated);
      setReplyText("");
      toast.success("Reply sent!");
      setTimeout(() => {
        if (replyRef.current) replyRef.current.scrollTop = replyRef.current.scrollHeight;
      }, 50);
      fetchSuggestion(selected, updated);
    } catch {
      toast.error("Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  /* real-time incoming comments */
  const handleIncomingComment = useCallback((incoming) => {
    setComments((prev) =>
      prev.some((c) => c.id === incoming.id) ? prev : [...prev, incoming]
    );
    setTimeout(() => {
      if (replyRef.current) replyRef.current.scrollTop = replyRef.current.scrollHeight;
    }, 50);
  }, []);
  useTicketSocket(selected?.id, handleIncomingComment);

  /* derived filter options */
  const studentOptions = [...new Set(tickets.map((t) => t.createdBy).filter(Boolean))].sort();
  const assignedOptions = [...new Set(tickets.map((t) => assignedLabel(t)).filter((n) => n !== "—"))].sort();

  const myName = currentUser
    ? `${currentUser.firstNames ?? ""} ${currentUser.lastName ?? ""}`.trim()
    : "";

  /* filter & counts */
  const filtered = tickets.filter((t) => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      (t.subject      ?? "").toLowerCase().includes(q) ||
      (t.createdBy    ?? "").toLowerCase().includes(q) ||
      (t.ticketNumber ?? "").toLowerCase().includes(q);

    const matchStatus = activeFilter === "All" || t.uiStatus === activeFilter;

    const matchStudent = filterStudent === "all" || (t.createdBy ?? "") === filterStudent;

    const aLabel = assignedLabel(t);
    let matchAssigned = true;
    if (filterAssigned === "me") {
      matchAssigned =
        t.assignedTo?.id === currentUserId ||
        t.assignedToId   === currentUserId ||
        (myName && aLabel.toLowerCase() === myName.toLowerCase());
    } else if (filterAssigned !== "all") {
      matchAssigned = aLabel === filterAssigned;
    }

    const matchPriority = filterPriority === "All" || t.uiPriority === filterPriority;

    return matchSearch && matchStatus && matchStudent && matchAssigned && matchPriority;
  });

  const counts = {
    Open:          tickets.filter((t) => t.uiStatus === "Open").length,
    "In Progress": tickets.filter((t) => t.uiStatus === "In Progress").length,
    Closed:        tickets.filter((t) => t.uiStatus === "Closed").length,
  };

  const clearFilters = () => {
    setActiveFilter("All");
    setFilterPriority("All");
    setFilterStudent("all");
    setFilterAssigned("all");
    setSearchTerm("");
  };
  const hasActiveFilters = activeFilter !== "All" || filterPriority !== "All" || filterStudent !== "all" || filterAssigned !== "all" || searchTerm;

  /* ── render ── */
  return (
    <div className="lt-container fade-in">

      <div className="lt-heading-row">
        <h2 className="lt-heading">All Support Tickets</h2>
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

      {/* ── Filter row 1: Status ── */}
      <div className="lt-filter-row mb-2">
        <Filter size={14} className="me-2 text-muted" />
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            className={`lt-filter-chip ${activeFilter === s ? "lt-chip-active" : ""}`}
            onClick={() => setActiveFilter(s)}
          >
            {s}{s !== "All" && counts[s] !== undefined ? ` (${counts[s]})` : ""}
          </button>
        ))}
        {hasActiveFilters && (
          <button className="at-clear-btn" onClick={clearFilters}>
            <X size={11} className="me-1" />Clear all
          </button>
        )}
      </div>

      {/* ── Filter row 2: Priority ── */}
      <div className="lt-filter-row mb-2">
        <AlertCircle size={14} className="me-2 text-muted" />
        {PRIORITY_OPTIONS.map((p) => (
          <button
            key={p}
            className={`lt-filter-chip ${filterPriority === p ? "lt-chip-active" : ""}`}
            onClick={() => setFilterPriority(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {/* ── Filter row 3: Person filters ── */}
      <div className="at-person-filter-row mb-3">
        <div className="at-filter-group">
          <User size={13} className="at-filter-icon" />
          <select
            className="at-filter-select"
            value={filterStudent}
            onChange={(e) => setFilterStudent(e.target.value)}
          >
            <option value="all">All Students</option>
            {studentOptions.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="at-filter-group">
          <UserPlus size={13} className="at-filter-icon" />
          <select
            className="at-filter-select"
            value={filterAssigned === "me" ? "me" : filterAssigned}
            onChange={(e) => setFilterAssigned(e.target.value)}
          >
            <option value="all">All Assigned</option>
            <option value="me">Assigned to Me</option>
            <option value="—">Unassigned</option>
            {assignedOptions.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <button
          className={`at-me-chip ${filterAssigned === "me" ? "at-me-chip-active" : ""}`}
          onClick={() => setFilterAssigned(filterAssigned === "me" ? "all" : "me")}
        >
          <User size={12} className="me-1" />My Tickets
        </button>
      </div>

      <div className="lt-table-card">
        {loading ? (
          <div className="lt-empty-row">
            <Loader size={28} className="mb-2 text-muted spin" /><br />Loading tickets…
          </div>
        ) : (
          <div className="table-responsive">
            <table className="lt-table">
              <thead>
                <tr>
                  <th>Ticket #</th><th>Student</th><th>Subject</th>
                  <th>Priority</th><th>Status</th><th>Assigned To</th>
                  <th>Date</th><th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map((ticket) => (
                  <tr key={ticket.id} className="lt-row" onClick={() => openModal(ticket)}>
                    <td className="lt-id">{ticket.ticketNumber}</td>
                    <td>
                      <div className="lt-student-cell">
                        <div className="lt-avatar">{(ticket.createdBy ?? "?").charAt(0)}</div>
                        <span>{ticket.createdBy ?? "Unknown"}</span>
                      </div>
                    </td>
                    <td className="lt-subject">{ticket.subject}</td>
                    <td>{getPriorityBadge(ticket.uiPriority)}</td>
                    <td>{getStatusBadge(ticket.uiStatus)}</td>
                    <td className="at-assigned-cell">{assignedLabel(ticket)}</td>
                    <td className="lt-date">{ticket.date}</td>
                    <td className="text-end" onClick={(e) => e.stopPropagation()}>
                      <div className="dropdown">
                        <button className="lt-action-btn dropdown-toggle" data-bs-toggle="dropdown">
                          Actions <ChevronDown size={12} />
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
                          <li><button className="dropdown-item lt-dd-open"     onClick={() => updateStatus(ticket.id, "Open")}       ><XCircle size={13} className="me-2" />Mark Open</button></li>
                          <li><button className="dropdown-item lt-dd-progress" onClick={() => updateStatus(ticket.id, "In Progress")} ><Clock size={13} className="me-2" />In Progress</button></li>
                          <li><button className="dropdown-item lt-dd-close"    onClick={() => updateStatus(ticket.id, "Closed")}     ><CheckCircle size={13} className="me-2" />Mark Closed</button></li>
                          <li><hr className="dropdown-divider" /></li>
                          <li><button className="dropdown-item"                onClick={() => openModal(ticket)}                      ><MessageSquare size={13} className="me-2" />View / Reply</button></li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="8" className="lt-empty-row">
                      <AlertCircle size={28} className="mb-2 text-muted" /><br />
                      {tickets.length === 0 ? "No tickets yet." : "No tickets match your filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {selected && (
        <div className="lt-modal-overlay" onClick={() => setSelected(null)}>
          <div className="lt-modal" onClick={(e) => e.stopPropagation()}>

            {/* Header */}
            <div className="lt-modal-header">
              <div>
                <span className="lt-modal-id">{selected.ticketNumber}</span>
                <h5 className="lt-modal-title">{selected.subject}</h5>
                <span className="lt-modal-meta">
                  {selected.createdBy} · {selected.date}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                {getStatusBadge(selected.uiStatus)}
                {getPriorityBadge(selected.uiPriority)}
                <button className="lt-close-btn" onClick={() => setSelected(null)}><X size={18} /></button>
              </div>
            </div>

            {/* Status + Assign bar */}
            <div className="lt-status-bar at-admin-bar">
              <div className="at-status-group">
                {["Open", "In Progress", "Closed"].map((s) => (
                  <button
                    key={s}
                    className={`lt-status-btn lt-s-${s.replace(" ", "").toLowerCase()} ${selected.uiStatus === s ? "lt-s-active" : ""}`}
                    onClick={() => updateStatus(selected.id, s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="at-assign-group">
                <UserPlus size={14} className="at-assign-icon" />
                <select
                  className="at-assign-select"
                  defaultValue=""
                  onChange={(e) => assignTicket(selected.id, e.target.value)}
                  disabled={assigning}
                >
                  <option value="" disabled>Assign to…</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {`${s.firstNames ?? ""} ${s.lastName ?? ""}`.trim() || s.username}
                    </option>
                  ))}
                </select>
                {assigning && <Loader size={13} className="spin ms-1" />}
              </div>
            </div>

            {/* Messages */}
            <div className="lt-messages" ref={replyRef}>
              {commentsLoading ? (
                <div className="lt-empty-row"><Loader size={20} className="spin" /></div>
              ) : comments.length === 0 ? (
                <div className="lt-empty-row text-muted">No messages yet.</div>
              ) : (
                comments.map((c) => {
                  const isMe = c.authorId === currentUserId;
                  return (
                    <div key={c.id} className={`lt-msg lt-msg-${isMe ? "lecturer" : "student"}`}>
                      <div className="lt-msg-avatar">{(c.authorName ?? "?").charAt(0)}</div>
                      <div className="lt-msg-body">
                        <span className="lt-msg-name">{c.authorName ?? "Unknown"}</span>
                        <span className="lt-msg-time">{formatTime(c.createdAt)}</span>
                        <p className="lt-msg-text">{c.message}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Reply bar */}
            <div className="lt-reply-bar">
              {(loadingSugg || suggestion) && (
                <div className="lt-ai-suggestion">
                  <div className="lt-ai-suggestion-header">
                    <Sparkles size={12} /> AI Suggested Reply
                    <button className="lt-ai-dismiss" onClick={() => setSuggestion(null)}><X size={12} /></button>
                  </div>
                  {loadingSugg ? (
                    <div className="lt-ai-loading"><Loader size={12} className="spin me-1" />Generating suggestion…</div>
                  ) : (
                    <>
                      <p className="lt-ai-text">{suggestion}</p>
                      <button className="lt-ai-use-btn" onClick={() => setReplyText(suggestion)}>Use this suggestion</button>
                    </>
                  )}
                </div>
              )}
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
