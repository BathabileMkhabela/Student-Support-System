import React from 'react';
import './Badges.css';

const PriorityBadge = ({ priority }) => {
  const getPriorityConfig = (priority) => {
    const configs = {
      'CRITICAL': { class: 'priority-critical', label: 'Critical' },
      'HIGH': { class: 'priority-high', label: 'High' },
      'MEDIUM': { class: 'priority-medium', label: 'Medium' },
      'LOW': { class: 'priority-low', label: 'Low' }
    };
    return configs[priority] || { class: 'priority-default', label: priority };
  };

  const config = getPriorityConfig(priority);

  return (
    <span className={`priority-badge ${config.class}`}>
      {config.label}
    </span>
  );
};

export default PriorityBadge;