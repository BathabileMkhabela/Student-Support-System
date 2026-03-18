import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import "./StudentOverview.css";
import { useTickets } from "../../hooks/useTickets";
import { useAccount } from "../../hooks/useAccount";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";
import PriorityBadge from "../../components/common/PriorityBadge";
import EmptyState from "../../components/common/EmptyState";

export default function StudentOverview() {
  const { tickets, loading: ticketsLoading, getTickets } = useTickets();
  const { profile, loading: profileLoading } = useAccount();
  const [recentTickets, setRecentTickets] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    resolved: 0,
    urgent: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const data = await getTickets({ limit: 5 });
    if (data) {
      setRecentTickets(data.slice(0, 5));
      
      // Calculate stats
      const newStats = {
        total: data.length,
        open: data.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
        resolved: data.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
        urgent: data.filter(t => t.priority === 'CRITICAL' || t.priority === 'HIGH').length
      };
      setStats(newStats);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getUserName = () => {
    if (!profile) return "there";
    return profile.firstNames?.split(' ')[0] || 'there';
  };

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

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card total">
          <div className="card-icon">📊</div>
          <div className="card-content">
            <h3>Total Tickets</h3>
            <p className="card-value">{stats.total}</p>
          </div>
        </div>

        <div className="summary-card open">
          <div className="card-icon">📝</div>
          <div className="card-content">
            <h3>Open Tickets</h3>
            <p className="card-value">{stats.open}</p>
          </div>
        </div>

        <div className="summary-card resolved">
          <div className="card-icon">✅</div>
          <div className="card-content">
            <h3>Resolved</h3>
            <p className="card-value">{stats.resolved}</p>
          </div>
        </div>

        <div className="summary-card urgent">
          <div className="card-icon">⚠️</div>
          <div className="card-content">
            <h3>Urgent</h3>
            <p className="card-value">{stats.urgent}</p>
          </div>
        </div>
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
          <NavLink to="my-tickets" className="view-all-link">
            View All →
          </NavLink>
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
                    <td className="ticket-id">{ticket.ticket_number}</td>
                    <td className="ticket-subject">{ticket.subject}</td>
                    <td>{ticket.category}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                    <td><PriorityBadge priority={ticket.priority} /></td>
                    <td>{new Date(ticket.created_at).toLocaleDateString()}</td>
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

      {/* Helpful Links */}
      <div className="helpful-links">
        <h3>Helpful Resources</h3>
        <div className="links-grid">
          <NavLink to="/help" className="help-link">
            <span>❓</span> FAQ
          </NavLink>
          <NavLink to="/help" className="help-link">
            <span>📱</span> Contact Support
          </NavLink>
          <NavLink to="/help" className="help-link">
            <span>ℹ️</span> System Status
          </NavLink>
          <NavLink to="/help" className="help-link">
            <span>📞</span> Emergency Contacts
          </NavLink>
        </div>
      </div>
    </div>
  );
}
