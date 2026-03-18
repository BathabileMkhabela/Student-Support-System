import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import './StudentMyTickets.css';

const StudentMyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      setTimeout(() => {
        setTickets(mockTickets);
        setLoading(false);
      }, 1000);
    };

    fetchTickets();
  }, []);

  const mockTickets = [
    {
      id: 'TKT-2024-1234',
      subject: 'Cannot access registration portal',
      category: 'Technical',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      created_at: '2024-03-15T09:30:00Z',
      last_updated: '2024-03-15T14:20:00Z',
      assigned_to: 'Jane Smith'
    },
    {
      id: 'TKT-2024-1235',
      subject: 'Fee payment not reflecting',
      category: 'Financial',
      status: 'OPEN',
      priority: 'CRITICAL',
      created_at: '2024-03-14T15:45:00Z',
      last_updated: '2024-03-14T15:45:00Z',
      assigned_to: null
    },
    {
      id: 'TKT-2024-1236',
      subject: 'Need transcript for application',
      category: 'Administrative',
      status: 'RESOLVED',
      priority: 'MEDIUM',
      created_at: '2024-03-10T10:15:00Z',
      last_updated: '2024-03-12T11:30:00Z',
      assigned_to: 'Mike Johnson'
    },
    {
      id: 'TKT-2024-1237',
      subject: 'Library access issue',
      category: 'Facility',
      status: 'CLOSED',
      priority: 'LOW',
      created_at: '2024-03-05T08:20:00Z',
      last_updated: '2024-03-08T16:40:00Z',
      assigned_to: 'Sarah Wilson'
    },
    {
      id: 'TKT-2024-1238',
      subject: 'Course registration error',
      category: 'Academic',
      status: 'ESCALATED',
      priority: 'HIGH',
      created_at: '2024-03-13T11:00:00Z',
      last_updated: '2024-03-14T09:15:00Z',
      assigned_to: 'Admin Team'
    }
  ];

  const filteredTickets = tickets.filter(ticket => {
    if (filters.status !== 'all' && ticket.status !== filters.status) return false;
    if (filters.priority !== 'all' && ticket.priority !== filters.priority) return false;
    if (filters.search && !ticket.subject.toLowerCase().includes(filters.search.toLowerCase()) && 
        !ticket.id.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      status: 'all',
      priority: 'all',
      search: ''
    });
    setCurrentPage(1);
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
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

      {/* Filters */}
      <div className="tickets-filters">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search tickets..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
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
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>

          {(filters.status !== 'all' || filters.priority !== 'all' || filters.search) && (
            <button onClick={clearFilters} className="btn-clear-filters">
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Tickets Table */}
      {filteredTickets.length === 0 ? (
        <EmptyState
          icon="🎫"
          title="No tickets found"
          message={filters.search || filters.status !== 'all' || filters.priority !== 'all' 
            ? "No tickets match your filters. Try adjusting your search criteria."
            : "You haven't created any tickets yet."}
          actionText={!filters.search && filters.status === 'all' && filters.priority === 'all' 
            ? "Create Your First Ticket" 
            : undefined}
          actionLink={!filters.search && filters.status === 'all' && filters.priority === 'all' 
            ? "/student/dashboard/create-ticket" 
            : undefined}
        />
      ) : (
        <>
          <div className="tickets-table-wrapper">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th style={{ width: '120px' }}>Ticket #</th>
                  <th>Subject</th>
                  <th style={{ width: '100px' }}>Category</th>
                  <th style={{ width: '100px' }}>Status</th>
                  <th style={{ width: '90px' }}>Priority</th>
                  <th style={{ width: '120px' }}>Created</th>
                  <th style={{ width: '120px' }}>Last Updated</th>
                  <th style={{ width: '120px' }}>Assigned To</th>
                  <th style={{ width: '80px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTickets.map(ticket => (
                  <tr key={ticket.id}>
                    <td className="ticket-id">{ticket.id}</td>
                    <td className="ticket-subject">
                      <div className="subject-cell">
                        <span className="subject-text">{ticket.subject}</span>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">{ticket.category}</span>
                    </td>
                    <td>
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td>
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    <td>
                      <div className="date-cell">
                        <div>{new Date(ticket.created_at).toLocaleDateString()}</div>
                        <small>{getTimeAgo(ticket.created_at)}</small>
                      </div>
                    </td>
                    <td>
                      <div className="date-cell">
                        <div>{new Date(ticket.last_updated).toLocaleDateString()}</div>
                        <small>{getTimeAgo(ticket.last_updated)}</small>
                      </div>
                    </td>
                    <td>
                      {ticket.assigned_to ? (
                        <span className="assigned-badge">{ticket.assigned_to}</span>
                      ) : (
                        <span className="unassigned">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <NavLink 
                        to={`/student/dashboard/my-tickets/${ticket.id}`}
                        className="btn-view"
                      >
                        View
                      </NavLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="page-btn"
              >
                ←
              </button>
              
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="page-btn"
              >
                →
              </button>
            </div>
          )}

          {/* Summary */}
          <div className="tickets-summary">
            <span>Showing {paginatedTickets.length} of {filteredTickets.length} tickets</span>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentMyTickets;