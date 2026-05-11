import React, { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  CheckCircle, Clock, XCircle, Search, MessageSquare,
  Send, ChevronDown, Filter, X, AlertCircle, Loader, Sparkles,
} from "lucide-react";
import ticketService from "../../services/ticketService";
import accountService from "../../services/accountService";
import { useTicketSocket } from "../../hooks/useTicketSocket";
import "./LecturerTickets.css";

// Strip **bold** / *italic* markdown markers from a string
function stripMd(text) {
  return text.replace(/\*{1,3}([^*\n]+)\*{1,3}/g, "$1").trim();
}

// Extract only the reply text from the raw AI response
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

// Map backend status enum → UI label
const API_TO_STATUS = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  CLOSED: "Closed",
  RESOLVED: "Closed",
  ESCALATED: "Open",
  ON_HOLD: "In Progress",
};

// Map UI label → backend status enum
const STATUS_TO_API = {
  Open: "OPEN",
  "In Progress": "IN_PROGRESS",
  Closed: "CLOSED",
};

// Map priority integer → UI label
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

const getStatusBadge = (status) => {
  const map = {
    Open:          { icon: <XCircle size={13} className="me-1" />,      cls: "lt-badge-danger"  },
    "In Progress": { icon: <Clock size={13} className="me-1" />,        cls: "lt-badge-warning" },
    Closed:        { icon: <CheckCircle size={13} className="me-1" />,  cls: "lt-badge-success" },
  };
  const { icon, cls } = map[status] || { icon: null, cls: "lt-badge-muted" };
  return <span className={`lt-badge ${cls}`}>{icon}{status}</span>;
};

const getPriorityBadge = (priority) => {
  const map = { High: "lt-pri-high", Medium: "lt-pri-medium", Low: "lt-pri-low" };
  return <span className={`lt-priority ${map[priority] || ""}`}>{priority}</span>;
};

export default function LecturerTickets() {
  const [tickets, setTickets]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [searchTerm, setSearchTerm]     = useState("");
  const [activeFilter, setActiveFilter]     = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [selected, setSelected]             = useState(null);
  const [comments, setComments]         = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [replyText, setReplyText]       = useState("");
  const [sending, setSending]           = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [suggestion, setSuggestion]       = useState(null);
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const replyRef                        = useRef(null);

  // Push incoming WebSocket comments into the open modal (deduplicated by id)
  const handleIncomingComment = useCallback((incoming) => {
    setComments((prev) =>
      prev.some((c) => c.id === incoming.id) ? prev : [...prev, incoming]
    );
    setTimeout(() => {
      if (replyRef.current) replyRef.current.scrollTop = replyRef.current.scrollHeight;
    }, 50);
  }, []);

  useTicketSocket(selected?.id, handleIncomingComment);

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      const data = await ticketService.getAssignedTickets();
      const mapped = data.map((t) => ({
        ...t,
        uiStatus:   API_TO_STATUS[t.status] ?? "Open",
        uiPriority: PRIORITY_LABEL[t.priority] ?? "Medium",
        date:       formatDate(t.createdAt),
      }));
      setTickets(mapped);
    } catch (err) {
      toast.error("Failed to load tickets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
    accountService.getCurrentUser()
      .then((u) => setCurrentUserId(u.id))
      .catch(() => {});
  }, [loadTickets]);

  const fetchSuggestion = useCallback(async (ticket, conversationComments) => {
    setLoadingSuggestion(true);
    setSuggestion(null);
    try {
      const thread = conversationComments.length
        ? conversationComments
            .map((c) => `[${c.authorName ?? "User"}]: ${c.message}`)
            .join("\n")
        : "No messages yet.";

      const context = [
        `Subject: ${ticket.subject}`,
        `Description: ${ticket.description ?? ticket.subject}`,
        `Status: ${ticket.uiStatus}`,
        `Priority: ${ticket.uiPriority}`,
        "",
        "Conversation so far:",
        thread,
        "",
        "Based on the above, suggest a professional reply from the lecturer.",
      ].join("\n");

      const dto = await ticketService.getAiSuggestion(ticket.subject, context);
      const raw = dto?.suggestedReply ?? null;
      setSuggestion(parseReply(raw) ?? raw);
    } catch {
      setSuggestion(null);
    } finally {
      setLoadingSuggestion(false);
    }
  }, []);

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

  const updateStatus = async (ticketId, newUiStatus) => {
    const apiStatus = STATUS_TO_API[newUiStatus];
    try {
      await ticketService.updateStatus(ticketId, apiStatus);
      setTickets((prev) =>
        prev.map((t) => t.id === ticketId ? { ...t, uiStatus: newUiStatus, status: apiStatus } : t)
      );
      if (selected?.id === ticketId) {
        setSelected((prev) => ({ ...prev, uiStatus: newUiStatus, status: apiStatus }));
      }
      toast.success(`Ticket marked as "${newUiStatus}"`);
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const sendReply = async () => {
    if (!replyText.trim() || !selected) return;
    setSending(true);
    try {
      const comment = await ticketService.addComment(selected.id, replyText.trim());
      const updatedComments = [...comments, comment];
      setComments(updatedComments);
      setReplyText("");
      toast.success("Reply sent!");
      setTimeout(() => {
        if (replyRef.current) replyRef.current.scrollTop = replyRef.current.scrollHeight;
      }, 50);
      fetchSuggestion(selected, updatedComments);
    } catch {
      toast.error("Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const filtered = tickets.filter((t) => {
    const q = searchTerm.toLowerCase();
    const matchSearch =
      (t.subject ?? "").toLowerCase().includes(q) ||
      (t.createdBy ?? "").toLowerCase().includes(q) ||
      (t.ticketNumber ?? "").toLowerCase().includes(q);
    const matchStatus   = activeFilter    === "All" || t.uiStatus   === activeFilter;
    const matchPriority = filterPriority  === "All" || t.uiPriority === filterPriority;
    return matchSearch && matchStatus && matchPriority;
  });

  const counts = {
    Open:          tickets.filter((t) => t.uiStatus === "Open").length,
    "In Progress": tickets.filter((t) => t.uiStatus === "In Progress").length,
    Closed:        tickets.filter((t) => t.uiStatus === "Closed").length,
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
      </div>

      <div className="lt-filter-row mb-3">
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
                  <th>Priority</th><th>Status</th><th>Date</th><th className="text-end">Actions</th>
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
                          <li><button className="dropdown-item"                onClick={() => openModal(ticket)}                      ><MessageSquare size={13} className="me-2" />View / Reply</button></li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="7" className="lt-empty-row">
                      <AlertCircle size={28} className="mb-2 text-muted" /><br />
                      {tickets.length === 0 ? "No tickets assigned to you yet." : "No tickets match your filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="lt-modal-overlay" onClick={() => setSelected(null)}>
          <div className="lt-modal" onClick={(e) => e.stopPropagation()}>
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

            <div className="lt-status-bar">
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
                      <div className="lt-msg-avatar">
                        {(c.authorName ?? "?").charAt(0)}
                      </div>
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

            <div className="lt-reply-bar">
              {(loadingSuggestion || suggestion) && (
                <div className="lt-ai-suggestion">
                  <div className="lt-ai-suggestion-header">
                    <Sparkles size={12} /> AI Suggested Reply
                    <button className="lt-ai-dismiss" onClick={() => setSuggestion(null)} aria-label="Dismiss suggestion">
                      <X size={12} />
                    </button>
                  </div>
                  {loadingSuggestion ? (
                    <div className="lt-ai-loading">
                      <Loader size={12} className="spin me-1" />Generating suggestion…
                    </div>
                  ) : (
                    <>
                      <p className="lt-ai-text">{suggestion}</p>
                      <button
                        className="lt-ai-use-btn"
                        onClick={() => setReplyText(suggestion)}
                      >
                        Use this suggestion
                      </button>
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
