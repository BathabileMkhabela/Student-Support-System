import React from 'react';
import './Badges.css';

const StatusBadge = ({ status }) => {
  const getStatusConfig = (status) => {
    const configs = {
      'OPEN': { class: 'status-open', label: 'Open' },
      'IN_PROGRESS': { class: 'status-progress', label: 'In Progress' },
      'RESOLVED': { class: 'status-resolved', label: 'Resolved' },
      'CLOSED': { class: 'status-closed', label: 'Closed' },
      'ESCALATED': { class: 'status-escalated', label: 'Escalated' },
      'ON_HOLD': { class: 'status-hold', label: 'On Hold' }
    };
    return configs[status] || { class: 'status-default', label: status };
  };

  const config = getStatusConfig(status);

  return (
    <span className={`status-badge ${config.class}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;