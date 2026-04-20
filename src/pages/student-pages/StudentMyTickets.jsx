import React, { useState, useEffect, useCallback } from "react";
import { NavLink } from "react-router-dom";
import StatusBadge from "../../components/common/StatusBadge";
import PriorityBadge from "../../components/common/PriorityBadge";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import { useTickets } from "../../hooks/useTickets";
import "./StudentMyTickets.css";

const StudentMyTickets = () => {
  const { loading, error, getMyTickets } = useTickets();
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: "all", priority: "all", search: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadTickets = useCallback(async () => {
    const data = await getMyTickets();
    if (data) setTickets(data);
  }, [getMyTickets]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Filter & paginate locally
  const filteredTickets = tickets
    .filter((ticket) => {
      if (filters.status !== "all" && ticket.status !== filters.status) return false;
      if (filters.priority !== "all" && ticket.priority !== filters.priority) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const subject = (ticket.subject ?? "").toLowerCase();
        const id = (ticket.ticketNumber ?? ticket.id ?? "").toString().toLowerCase();
        if (!subject.includes(q) && !id.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt ?? a.created_at ?? 0);
      const dateB = new Date(b.createdAt ?? b.created_at ?? 0);
      return dateB - dateA;
    });

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({ status: "all", priority: "all", search: "" });
    setCurrentPage(1);
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return "";
    const diffInSeconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Loading your tickets...</p>
      </div>
    );
  }

  return (
    <div className="my-tickets-container">
      <div className="my-tickets-header">
        <div>
          <h1>My Tickets</h1>
          <p>Track and manage your support requests</p>
        </div>
        <NavLink to="/student/dashboard/create-ticket" className="btn-new-ticket">
          <span>+</span> New Ticket
        </NavLink>
      </div>

      {/* Error */}
      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {/* Filters */}
      <div className="tickets-filters">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search tickets..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
            <option value="ESCALATED">Escalated</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange("priority", e.target.value)}
            className="filter-select"
          >
            <option value="all">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>

          {(filters.status !== "all" || filters.priority !== "all" || filters.search) && (
            <button onClick={clearFilters} className="btn-clear-filters">
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {filteredTickets.length === 0 ? (
        <EmptyState
          icon="🎫"
          title="No tickets found"
          message={
            filters.search || filters.status !== "all" || filters.priority !== "all"
              ? "No tickets match your filters. Try adjusting your search criteria."
              : "You haven't created any tickets yet."
          }
          actionText={
            !filters.search && filters.status === "all" && filters.priority === "all"
              ? "Create Your First Ticket"
              : undefined
          }
          actionLink={
            !filters.search && filters.status === "all" && filters.priority === "all"
              ? "/student/dashboard/create-ticket"
              : undefined
          }
        />
      ) : (
        <>
          <div className="tickets-table-wrapper">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th style={{ width: 120 }}>Ticket #</th>
                  <th>Subject</th>
                  <th style={{ width: 100 }}>Category</th>
                  <th style={{ width: 100 }}>Status</th>
                  <th style={{ width: 90 }}>Priority</th>
                  <th style={{ width: 120 }}>Created</th>
                  <th style={{ width: 120 }}>Last Updated</th>
                  <th style={{ width: 120 }}>Assigned To</th>
                  <th style={{ width: 80 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTickets.map((ticket) => {
                  const ticketId = ticket.id;
                  const ticketNumber = ticket.ticketNumber ?? ticket.ticket_number ?? ticketId;
                  const createdAt = ticket.createdAt ?? ticket.created_at;
                  const updatedAt = ticket.updatedAt ?? ticket.updated_at ?? createdAt;
                  const assignedTo = ticket.assignedTo ?? ticket.assigned_to;

                  return (
                    <tr key={ticketId}>
                      <td className="ticket-id">{ticketNumber}</td>
                      <td className="ticket-subject">
                        <div className="subject-cell">
                          <span className="subject-text">{ticket.subject}</span>
                        </div>
                      </td>
                      <td>
                        <span className="category-badge">{ticket.category}</span>
                      </td>
                      <td><StatusBadge status={ticket.status} /></td>
                      <td><PriorityBadge priority={ticket.priority} /></td>
                      <td>
                        <div className="date-cell">
                          <div>{new Date(createdAt).toLocaleDateString()}</div>
                          <small>{getTimeAgo(createdAt)}</small>
                        </div>
                      </td>
                      <td>
                        <div className="date-cell">
                          <div>{new Date(updatedAt).toLocaleDateString()}</div>
                          <small>{getTimeAgo(updatedAt)}</small>
                        </div>
                      </td>
                      <td>
                        {assignedTo ? (
                          <span className="assigned-badge">
                            {typeof assignedTo === "object"
                              ? (assignedTo.name ?? assignedTo.username)
                              : assignedTo}
                          </span>
                        ) : (
                          <span className="unassigned">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <NavLink
                          to={`/student/dashboard/my-tickets/${ticketId}`}
                          className="btn-view"
                        >
                          View
                        </NavLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="page-btn"
              >←</button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`page-btn ${currentPage === i + 1 ? "active" : ""}`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="page-btn"
              >→</button>
            </div>
          )}

          <div className="tickets-summary">
            <span>Showing {paginatedTickets.length} of {filteredTickets.length} tickets</span>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentMyTickets;