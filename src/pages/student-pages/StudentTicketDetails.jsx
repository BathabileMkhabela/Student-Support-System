import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import StatusBadge from "../../components/common/StatusBadge";
import PriorityBadge from "../../components/common/PriorityBadge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useTickets } from "../../hooks/useTickets";
import { useTicketSocket } from "../../hooks/useTicketSocket";
import "./StudentTicketDetails.css";

const StudentTicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading, error, getTicketById, closeTicket, addComment, getComments, getAttachments } = useTickets();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("conversation");

  // Push incoming WebSocket comments into state (deduplicated by id)
  const handleIncomingComment = useCallback((incoming) => {
    setComments((prev) =>
      prev.some((c) => c.id === incoming.id) ? prev : [...prev, incoming]
    );
  }, []);

  useTicketSocket(id, handleIncomingComment);

  // Fetch ticket, comments, and attachments on mount
  const loadTicketData = useCallback(async () => {
    const ticketData = await getTicketById(id);
    if (ticketData) {
      setTicket(ticketData);
      
      // Load comments separately
      const commentsData = await getComments(id);
      if (commentsData) setComments(commentsData);
      
      // Load attachments separately
      const attachmentsData = await getAttachments(id);
      if (attachmentsData) setAttachments(attachmentsData);
    }
  }, [id, getTicketById, getComments, getAttachments]);

  useEffect(() => {
    loadTicketData();
  }, [loadTicketData]);

  // Add comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    const result = await addComment(id, comment, false);
    if (result) {
      toast.success("Comment added successfully");
      setComment("");
      // Refresh comments
      const commentsData = await getComments(id);
      if (commentsData) setComments(commentsData);
    } else {
      toast.error("Failed to add comment. Please try again.");
    }
    setSubmitting(false);
  };

  // Close ticket
  const handleCloseTicket = async () => {
    if (!window.confirm("Are you sure you want to close this ticket?")) return;
    const result = await closeTicket(id);
    if (result) {
      toast.success("Ticket closed successfully");
      // Refresh ticket data
      await loadTicketData();
      navigate("/student/dashboard/my-tickets");
    } else {
      toast.error("Failed to close ticket.");
    }
  };

  const handleDownloadAttachment = (attachment) => {
    if (attachment.url && attachment.url !== "#") {
      window.open(attachment.url, "_blank");
    } else if (attachment.id) {
      // Download from backend
      window.open(`/api/tickets/${id}/attachments/${attachment.id}`, "_blank");
    } else {
      toast.info(`Downloading ${attachment.fileName || attachment.name}...`);
    }
  };

  // Helper to get field values
  const field = (obj, camel, snake) => obj?.[camel] ?? obj?.[snake];

  if (loading && !ticket) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="error-container">
        <h2>Failed to load ticket</h2>
        <p>{error}</p>
        <NavLink to="/student/dashboard/my-tickets" className="btn-back">
          Back to My Tickets
        </NavLink>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="error-container">
        <h2>Ticket not found</h2>
        <p>The ticket you're looking for doesn't exist or you don't have access to it.</p>
        <NavLink to="/student/dashboard/my-tickets" className="btn-back">
          Back to My Tickets
        </NavLink>
      </div>
    );
  }

  // Normalise fields
  const ticketNumber = field(ticket, "ticketNumber", "id");
  const createdAt = field(ticket, "createdAt", "created_at");
  const updatedAt = field(ticket, "updatedAt", "updated_at");
  const assignedTo = field(ticket, "assignedTo", "assigned_to");
  const createdBy = field(ticket, "createdBy", "created_by");

  return (
    <div className="ticket-details-container">
      {/* Header */}
      <div className="ticket-header">
        <div className="ticket-title">
          <button onClick={() => navigate(-1)} className="btn-back-nav">←</button>
          <div>
            <h1>{ticket.subject}</h1>
            <p className="ticket-id">Ticket #{ticketNumber}</p>
          </div>
        </div>
        <div className="ticket-actions">
          {ticket.status !== "CLOSED" && ticket.status !== "RESOLVED" && (
            <button onClick={handleCloseTicket} className="btn-close-ticket">
              Close Ticket
            </button>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="status-bar">
        <div className="status-item">
          <span className="status-label">Status</span>
          <StatusBadge status={ticket.status} />
        </div>
        <div className="status-item">
          <span className="status-label">Priority</span>
          <PriorityBadge priority={ticket.priority} />
        </div>
        <div className="status-item">
          <span className="status-label">Category</span>
          <span className="category-tag">{ticket.category}</span>
        </div>
        <div className="status-item">
          <span className="status-label">Assigned To</span>
          <span className="assigned-info">
            {assignedTo ? (
              <>
                <span className="assigned-avatar">👩‍💼</span>
                <span>
                  {typeof assignedTo === "object"
                    ? (assignedTo.name ?? assignedTo.username ?? "Agent")
                    : assignedTo}
                </span>
              </>
            ) : (
              "Unassigned"
            )}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="ticket-tabs">
        {["conversation", "details"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Conversation Tab */}
        {activeTab === "conversation" && (
          <div className="conversation-tab">
            {/* Add Comment — pinned at top */}
            {ticket.status !== "CLOSED" && (
              <form onSubmit={handleAddComment} className="comment-form">
                <textarea
                  placeholder="Type your reply here..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows="3"
                />
                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn-submit-comment"
                    disabled={submitting || !comment.trim()}
                  >
                    {submitting ? "Sending..." : "Send Reply"}
                  </button>
                </div>
              </form>
            )}

            {/* Messages — newest first, scrollable */}
            <div className="comments-section">
              {comments.length === 0 && (
                <p style={{ color: "var(--tt-muted)", fontSize: "0.875rem", padding: "1rem 0" }}>
                  No messages yet. Be the first to add a comment.
                </p>
              )}
              {[...comments].reverse().map((c, i) => {
                const authorName = c.authorName ?? c.author?.name ?? c.author?.username ?? "User";
                const isInternal = c.internalOnly || c.internal_only || false;
                const createdAtDate = c.createdAt || c.created_at;
                const initials = authorName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((n) => n.charAt(0).toUpperCase())
                  .join("");
                return (
                  <div key={c.id ?? i} className={`comment ${isInternal ? "internal" : ""}`}>
                    <div className="comment-avatar">{initials || "?"}</div>
                    <div className="comment-content">
                      <div className="comment-header">
                        <span className="comment-author">{authorName}</span>
                        {isInternal && <span className="internal-badge">Internal Note</span>}
                        <span className="comment-time">
                          {createdAtDate ? new Date(createdAtDate).toLocaleString() : ""}
                        </span>
                      </div>
                      <p className="comment-text">{c.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Details Tab */}
        {activeTab === "details" && (
          <div className="details-tab">
            <div className="detail-section">
              <h3>Description</h3>
              <p className="ticket-description">{ticket.description}</p>
            </div>

            {attachments.length > 0 && (
              <div className="detail-section">
                <h3>Attachments</h3>
                <div className="attachments-list">
                  {attachments.map((att) => (
                    <div key={att.id} className="attachment-item">
                      <span className="attachment-icon">📎</span>
                      <span className="attachment-name">{att.fileName || att.name}</span>
                      <span className="attachment-type">{att.fileType}</span>
                      <button
                        onClick={() => handleDownloadAttachment(att)}
                        className="btn-download"
                      >
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="detail-section">
              <h3>Additional Information</h3>
              <div className="info-grid">
                {createdBy && (
                  <div className="info-item">
                    <span className="info-label">Created By</span>
                    <span className="info-value">
                      {typeof createdBy === "object"
                        ? `${createdBy.name ?? createdBy.username}`
                        : createdBy}
                    </span>
                  </div>
                )}
                <div className="info-item">
                  <span className="info-label">Created On</span>
                  <span className="info-value">
                    {createdAt ? new Date(createdAt).toLocaleString() : "—"}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Updated</span>
                  <span className="info-value">
                    {updatedAt ? new Date(updatedAt).toLocaleString() : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentTicketDetails;