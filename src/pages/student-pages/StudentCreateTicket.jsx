import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import './StudentCreateTicket.css';

const StudentCreateTicket = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    subject: '',
    category: '',
    priority: 'MEDIUM',
    description: '',
    attachments: []
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = [
    { id: 'ACADEMIC', label: 'Academic', icon: '📚', description: 'Course registration, grades, curriculum' },
    { id: 'TECHNICAL', label: 'Technical', icon: '💻', description: 'Login issues, system access, software' },
    { id: 'ADMINISTRATIVE', label: 'Administrative', icon: '📋', description: 'Document requests, verifications' },
    { id: 'FINANCIAL', label: 'Financial', icon: '💰', description: 'Fees, payments, funding' },
    { id: 'FACILITY', label: 'Facility', icon: '🏛️', description: 'Classrooms, labs, equipment' },
    { id: 'OTHER', label: 'Other', icon: '❓', description: 'General inquiries' }
  ];

  const priorities = [
    { value: 'LOW', label: 'Low', color: '#4caf50' },
    { value: 'MEDIUM', label: 'Medium', color: '#2196f3' },
    { value: 'HIGH', label: 'High', color: '#ff9800' },
    { value: 'CRITICAL', label: 'Critical', color: '#f44336' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + formData.attachments.length > 5) {
      toast.error('Maximum 5 files allowed');
      return;
    }
    
    files.forEach(file => {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error(`${file.name} exceeds 10MB limit`);
        return;
      }
    });

    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    } else if (formData.subject.length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 20) {
      newErrors.description = 'Please provide more detail (minimum 20 characters)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      toast.success('Ticket created successfully!');
      navigate('/student/dashboard/my-tickets');
    }, 1500);
  };

  return (
    <div className="create-ticket-container">
      <div className="create-ticket-header">
        <h1>Create New Support Ticket</h1>
        <p>Describe your issue and we'll help you resolve it quickly</p>
      </div>

      <form onSubmit={handleSubmit} className="create-ticket-form">
        {/* Subject */}
        <div className="form-group">
          <label htmlFor="subject">
            Subject <span className="required">*</span>
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
            placeholder="Brief summary of your issue"
            className={errors.subject ? 'error' : ''}
          />
          {errors.subject && <span className="error-message">{errors.subject}</span>}
        </div>

        {/* Category Selection */}
        <div className="form-group">
          <label>
            Category <span className="required">*</span>
          </label>
          <div className="category-grid">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                className={`category-card ${formData.category === cat.id ? 'selected' : ''}`}
                onClick={() => setFormData(prev => ({ ...prev, category: cat.id }))}
              >
                <span className="category-icon">{cat.icon}</span>
                <span className="category-label">{cat.label}</span>
                <span className="category-description">{cat.description}</span>
              </button>
            ))}
          </div>
          {errors.category && <span className="error-message">{errors.category}</span>}
        </div>

        {/* Priority */}
        <div className="form-group">
          <label>Priority Level</label>
          <div className="priority-options">
            {priorities.map(p => (
              <label key={p.value} className="priority-option">
                <input
                  type="radio"
                  name="priority"
                  value={p.value}
                  checked={formData.priority === p.value}
                  onChange={handleInputChange}
                />
                <span className="priority-label" style={{ backgroundColor: `${p.color}20`, color: p.color }}>
                  {p.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="description">
            Description <span className="required">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="6"
            placeholder="Please provide detailed information about your issue..."
            className={errors.description ? 'error' : ''}
          />
          <div className="textarea-hint">
            <span>{formData.description.length}/500 characters</span>
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>
        </div>

        {/* Attachments */}
        <div className="form-group">
          <label>Attachments (Optional)</label>
          <div className="file-upload-area">
            <input
              type="file"
              id="file-upload"
              multiple
              onChange={handleFileUpload}
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="file-upload-btn"
              onClick={() => document.getElementById('file-upload').click()}
            >
              <span className="upload-icon">📎</span>
              Choose Files
            </button>
            <span className="file-limit">Max 5 files, 10MB each</span>
          </div>

          {formData.attachments.length > 0 && (
            <div className="file-list">
              {formData.attachments.map((file, index) => (
                <div key={index} className="file-item">
                  <span className="file-icon">📄</span>
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                  <button
                    type="button"
                    className="file-remove"
                    onClick={() => removeAttachment(index)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Similar tickets suggestion */}
        {formData.subject.length > 5 && (
          <div className="similar-tickets">
            <h4>Similar existing tickets:</h4>
            <div className="similar-list">
              <div className="similar-item">
                <span className="similar-icon">🔍</span>
                <div className="similar-content">
                  <strong>Registration portal access issue</strong>
                  <p>Resolved - Try clearing your cache</p>
                </div>
              </div>
              <div className="similar-item">
                <span className="similar-icon">🔍</span>
                <div className="similar-content">
                  <strong>Can't log into student portal</strong>
                  <p>Solution: Reset your password</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate('/student/dashboard')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                Creating...
              </>
            ) : (
              'Create Ticket'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentCreateTicket;