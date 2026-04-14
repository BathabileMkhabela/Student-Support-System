import React, { useState, useEffect, useCallback } from "react";
import { NavLink } from "react-router-dom";
import "./StudentOverview.css";
import { useTickets } from "../../hooks/useTickets";
import { useAccount } from "../../hooks/useAccount";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";
import PriorityBadge from "../../components/common/PriorityBadge";
import EmptyState from "../../components/common/EmptyState";

export default function StudentOverview() {
  const { loading: ticketsLoading, error: ticketsError, getMyTickets } = useTickets();
  const { profile, loading: profileLoading } = useAccount();
  const [recentTickets, setRecentTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, resolved: 0, urgent: 0 });

  const loadDashboardData = useCallback(async () => {
    const data = await getMyTickets();
    if (data && Array.isArray(data)) {
      // Show only the 5 most recent on the overview
      const sorted = [...data].sort((a, b) => 
        new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at)
      );
      setRecentTickets(sorted.slice(0, 5));
      setStats({
        total: data.length,
        open: data.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS").length,
        resolved: data.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length,
        urgent: data.filter(t => t.priority === "CRITICAL" || t.priority === "HIGH").length,
      });
    }
  }, [getMyTickets]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const getUserName = () => profile?.firstNames?.split(" ")[0] ?? "there";

  if (ticketsLoading || profileLoading) {
    return (
      <div className="overview-loading">
        <LoadingSpinner />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="student-overview">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="banner-content">
          <h1>{getGreeting()}, {getUserName()}! 👋</h1>
          <p>Here's what's happening with your support tickets today.</p>
        </div>
        <NavLink to="create-ticket" className="btn-create-ticket">
          <span>+</span> Create New Ticket
        </NavLink>
      </div>

      {ticketsError && (
        <div className="error-message">⚠️ {ticketsError}</div>
      )}

      {/* Stats */}
      <div className="summary-cards">
        {[
          { cls: "total", icon: "📊", label: "Total Tickets", val: stats.total },
          { cls: "open", icon: "📝", label: "Open Tickets", val: stats.open },
          { cls: "resolved", icon: "✅", label: "Resolved", val: stats.resolved },
          { cls: "urgent", icon: "⚠️", label: "Urgent", val: stats.urgent },
        ].map(({ cls, icon, label, val }) => (
          <div key={cls} className={`summary-card ${cls}`}>
            <div className="card-icon">{icon}</div>
            <div className="card-content">
              <h3>{label}</h3>
              <p className="card-value">{val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-grid">
          <NavLink to="create-ticket" className="action-card">
            <span className="action-icon">🎫</span>
            <span className="action-label">Create Ticket</span>
          </NavLink>
          <NavLink to="my-tickets" className="action-card">
            <span className="action-icon">📋</span>
            <span className="action-label">View Tickets</span>
          </NavLink>
          <NavLink to="knowledge-base" className="action-card">
            <span className="action-icon">📚</span>
            <span className="action-label">Help Center</span>
          </NavLink>
          <NavLink to="notifications" className="action-card">
            <span className="action-icon">🔔</span>
            <span className="action-label">Notifications</span>
          </NavLink>
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="recent-tickets">
        <div className="section-header">
          <h3>Recent Tickets</h3>
          <NavLink to="my-tickets" className="view-all-link">View All →</NavLink>
        </div>

        {recentTickets.length === 0 ? (
          <EmptyState
            icon="🎫"
            title="No tickets yet"
            message="Create your first support ticket to get help"
            actionText="Create Ticket"
            actionLink="create-ticket"
          />
        ) : (
          <div className="tickets-table-container">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="ticket-id">{ticket.ticketNumber ?? ticket.id}</td>
                    <td className="ticket-subject">{ticket.subject}</td>
                    <td>{ticket.category}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                    <td><PriorityBadge priority={ticket.priority} /></td>
                    <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                    <td>
                      <NavLink to={`/student/dashboard/my-tickets/${ticket.id}`} className="btn-view">
                        View
                      </NavLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Helpful Resources */}
      <div className="helpful-links">
        <h3>Helpful Resources</h3>
        <div className="links-grid">
          <NavLink to="/help" className="help-link"><span>❓</span> FAQ</NavLink>
          <NavLink to="/help" className="help-link"><span>📱</span> Contact Support</NavLink>
          <NavLink to="/help" className="help-link"><span>ℹ️</span> System Status</NavLink>
          <NavLink to="/help" className="help-link"><span>📞</span> Emergency Contacts</NavLink>
        </div>
      </div>
    </div>
  );
}