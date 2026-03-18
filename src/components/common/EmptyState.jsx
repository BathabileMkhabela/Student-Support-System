import React from 'react';
import { NavLink } from 'react-router-dom';
import './EmptyState.css';

const EmptyState = ({ icon, title, message, actionText, actionLink }) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-message">{message}</p>
      {actionText && actionLink && (
        <NavLink to={actionLink} className="empty-state-action">
          {actionText}
        </NavLink>
      )}
    </div>
  );
};

export default EmptyState;