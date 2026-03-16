import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ size = 'medium', color = '#fca311' }) => {
  const sizes = {
    small: '20px',
    medium: '40px',
    large: '60px'
  };

  return (
    <div className={`spinner-container ${size}`}>
      <div 
        className="spinner"
        style={{
          width: sizes[size],
          height: sizes[size],
          borderColor: `${color}20`,
          borderTopColor: color
        }}
      />
    </div>
  );
};

export default LoadingSpinner;