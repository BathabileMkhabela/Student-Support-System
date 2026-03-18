import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import './StudentTicketDetails.css';

const StudentTicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('conversation');

  // Mock data - replace with actual API call
  useEffect(() => {
    const fetchTicketDetails = async () => {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        setTicket(mockTicketDetails);
        setLoading(false);
      }, 1000);
    };

    fetchTicketDetails();
  }, [id]);

  const mockTicketDetails = {
    id: 'TKT-2024-1234',
    subject: 'Cannot access registration portal',
    description: 'I have been trying to access the registration portal since 9am this morning, but I keep getting error 504. The registration deadline is tomorrow, and I need to register for my courses urgently.',
    category: 'Technical',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    created_at: '2024-03-15T09:30:00Z',
    updated_at: '2024-03-15T14:20:00Z',
    assigned_to: {
      name: 'Jane Smith',
      role: 'Support Agent',
      avatar: '👩‍💼'
    },
    created_by: {
      name: 'John Doe',
      role: 'Student',
      avatar: '👨‍🎓'
    },
    attachments: [
      {
        id: 1,
        name: 'error_screenshot.png',
        size: '1.2 MB',
        url: '#'
      },
      {
        id: 2,
        name: 'error_log.txt',
        size: '256 KB',
        url: '#'
      }
    ],
    comments: [
      {
        id: 1,
        user: {
          name: 'Jane Smith',
          role: 'Support Agent',
          avatar: '👩‍💼'
        },
        text: 'Hi John, I\'m looking into this issue now. Can you confirm which browser you\'re using?',
        is_internal: false,
        created_at: '2024-03-15T10:15:00Z'
      },
      {
        id: 2,
        user: {
          name: 'John Doe',
          role: 'Student',
          avatar: '👨‍🎓'
        },
        text: 'I\'m using Chrome, version 122.0.6261.129',
        is_internal: false,
        created_at: '2024-03-15T10:20:00Z'
      },
      {
        id: 3,
        user: {
          name: 'Jane Smith',
          role: 'Support Agent',
          avatar: '👩‍💼'
        },
        text: 'Thanks! The IT team has identified an issue with the registration portal. They\'re working on a fix. I\'ll update you as soon as it\'s resolved.',
        is_internal: false,
        created_at: '2024-03-15T11:45:00Z'
      },
      {
        id: 4,
        user: {
          name: 'Mike Johnson',
          role: 'IT Support',
          avatar: '👨‍💻'
        },
        text: 'Internal note: Issue affects multiple students. Escalating to senior team.',
        is_internal: true,
        created_at: '2024-03-15T12:30:00Z'
      }
    ],
    timeline: [
      { action: 'Ticket created', user: 'John Doe', time: '2024-03-15T09:30:00Z' },
      { action: 'Assigned to Jane Smith', user: 'System', time: '2024-03-15T09:35:00Z' },
      { action: 'Status changed to In Progress', user: 'Jane Smith', time: '2024-03-15T10:15:00Z' },
      { action: 'Comment added', user: 'John Doe', time: '2024-03-15T10:20:00Z' },
      { action: 'Escalated to IT team', user: 'Jane Smith', time: '2024-03-15T12:30:00Z' }
    ],
    sla: {
      deadline: '2024-03-15T18:30:00Z',
      status: 'AT_RISK',
      time_remaining: '3 hours 45 minutes'
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      toast.success('Comment added successfully');
      setComment('');
      setSubmitting(false);
    }, 1000);
  };

  const handleCloseTicket = async () => {
    if (window.confirm('Are you sure you want to close this ticket?')) {
      toast.success('Ticket closed successfully');
      navigate('/student/dashboard/my-tickets');
    }
  };

  const handleDownloadAttachment = (attachment) => {
    toast.info(`Downloading ${attachment.name}...`);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Loading ticket details...</p>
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

  return (
    <div className="ticket-details-container">
      {/* Header */}
      <div className="ticket-header">
        <div className="ticket-title">
          <button onClick={() => navigate(-1)} className="btn-back-nav">
            ←
          </button>
          <div>
            <h1>{ticket.subject}</h1>
            <p className="ticket-id">Ticket #{ticket.id}</p>
          </div>
        </div>
        <div className="ticket-actions">
          <button onClick={handleCloseTicket} className="btn-close-ticket">
            Close Ticket
          </button>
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
            {ticket.assigned_to ? (
              <>
                <span className="assigned-avatar">{ticket.assigned_to.avatar}</span>
                <span>{ticket.assigned_to.name}</span>
              </>
            ) : (
              'Unassigned'
            )}
          </span>
        </div>
        <div className="status-item">
          <span className="status-label">SLA Deadline</span>
          <span className={`sla-status ${ticket.sla.status.toLowerCase()}`}>
            {new Date(ticket.sla.deadline).toLocaleString()} ({ticket.sla.time_remaining})
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="ticket-tabs">
        <button
          className={`tab-btn ${activeTab === 'conversation' ? 'active' : ''}`}
          onClick={() => setActiveTab('conversation')}
        >
          Conversation
        </button>
        <button
          className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Details
        </button>
        <button
          className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('timeline')}
        >
          Timeline
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'conversation' && (
          <div className="conversation-tab">
            {/* Comments */}
            <div className="comments-section">
              {ticket.comments.map(comment => (
                <div
                  key={comment.id}
                  className={`comment ${comment.is_internal ? 'internal' : ''}`}
                >
                  <div className="comment-avatar">{comment.user.avatar}</div>
                  <div className="comment-content">
                    <div className="comment-header">
                      <span className="comment-author">{comment.user.name}</span>
                      <span className="comment-role">{comment.user.role}</span>
                      {comment.is_internal && (
                        <span className="internal-badge">Internal Note</span>
                      )}
                      <span className="comment-time">
                        {new Date(comment.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="comment-form">
              <textarea
                placeholder="Type your reply here..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="4"
              />
              <div className="form-actions">
                <button
                  type="submit"
                  className="btn-submit-comment"
                  disabled={submitting || !comment.trim()}
                >
                  {submitting ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'details' && (
          <div className="details-tab">
            <div className="detail-section">
              <h3>Description</h3>
              <p className="ticket-description">{ticket.description}</p>
            </div>

            {ticket.attachments && ticket.attachments.length > 0 && (
              <div className="detail-section">
                <h3>Attachments</h3>
                <div className="attachments-list">
                  {ticket.attachments.map(att => (
                    <div key={att.id} className="attachment-item">
                      <span className="attachment-icon">📎</span>
                      <span className="attachment-name">{att.name}</span>
                      <span className="attachment-size">({att.size})</span>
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
                <div className="info-item">
                  <span className="info-label">Created By:</span>
                  <span className="info-value">
                    {ticket.created_by.name} ({ticket.created_by.role})
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Created On:</span>
                  <span className="info-value">
                    {new Date(ticket.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Updated:</span>
                  <span className="info-value">
                    {new Date(ticket.updated_at).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="timeline-tab">
            <div className="timeline">
              {ticket.timeline.map((event, index) => (
                <div key={index} className="timeline-item">
                  <div className="timeline-bullet"></div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className="timeline-action">{event.action}</span>
                      <span className="timeline-user">by {event.user}</span>
                    </div>
                    <div className="timeline-time">
                      {new Date(event.time).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentTicketDetails;