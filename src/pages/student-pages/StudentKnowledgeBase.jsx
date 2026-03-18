import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './StudentKnowledgeBase.css';

const StudentKnowledgeBase = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const categories = [
    { id: 'all', name: 'All Articles', icon: '📚', count: 42 },
    { id: 'academic', name: 'Academic Support', icon: '🎓', count: 12 },
    { id: 'technical', name: 'Technical Issues', icon: '💻', count: 8 },
    { id: 'registration', name: 'Registration', icon: '📝', count: 6 },
    { id: 'financial', name: 'Financial Aid', icon: '💰', count: 7 },
    { id: 'campus', name: 'Campus Services', icon: '🏛️', count: 5 },
    { id: 'library', name: 'Library', icon: '📖', count: 4 },
  ];

  const popularArticles = [
    {
      id: 1,
      title: 'How to Reset Your Student Portal Password',
      category: 'technical',
      views: 1250,
      likes: 89,
      excerpt: 'Step-by-step guide to reset your password and regain access to the student portal.',
      readTime: '3 min read',
    },
    {
      id: 2,
      title: 'Understanding Your Fee Statement',
      category: 'financial',
      views: 980,
      likes: 67,
      excerpt: 'Learn how to read your fee statement, understand charges, and payment deadlines.',
      readTime: '5 min read',
    },
    {
      id: 3,
      title: 'Course Registration Guide 2024',
      category: 'registration',
      views: 2100,
      likes: 156,
      excerpt: 'Complete guide to registering for courses, adding/dropping classes, and troubleshooting.',
      readTime: '8 min read',
    },
    {
      id: 4,
      title: 'Library E-Resources Access',
      category: 'library',
      views: 760,
      likes: 42,
      excerpt: 'How to access online journals, e-books, and research databases from anywhere.',
      readTime: '4 min read',
    },
  ];

  const faqs = [
    {
      id: 1,
      question: 'How do I apply for financial aid?',
      answer: 'You can apply for financial aid through the student portal under "Financial Services". Applications open twice a year: January and July. Required documents include your ID, proof of income, and academic records.',
    },
    {
      id: 2,
      question: 'What should I do if I can\'t log into my account?',
      answer: 'First, try the "Forgot Password" option. If that doesn\'t work, clear your browser cache and cookies. Still having issues? Contact the IT Help Desk at it-support@university.edu or visit the computer lab for assistance.',
    },
    {
      id: 3,
      question: 'How do I request an official transcript?',
      answer: 'Official transcripts can be requested through the Registrar\'s Office portal. There\'s a $10 fee per transcript, and processing takes 3-5 business days. Digital copies are sent via secure email.',
    },
    {
      id: 4,
      question: 'When is the deadline to drop a course?',
      answer: 'The add/drop deadline for the current semester is March 15th. After this date, you\'ll need to petition for a late withdrawal with academic consequences. Check the academic calendar for specific dates.',
    },
    {
      id: 5,
      question: 'How can I change my major?',
      answer: 'To change your major, schedule an appointment with an academic advisor in your new department. They\'ll review your credits and help you complete the Change of Major form.',
    },
  ];

  const guides = [
    {
      id: 1,
      title: 'Getting Started as a New Student',
      icon: '🚀',
      articles: 8,
      color: '#fca311',
    },
    {
      id: 2,
      title: 'Using the Student Portal',
      icon: '💻',
      articles: 12,
      color: '#42a5f5',
    },
    {
      id: 3,
      title: 'Academic Success Tips',
      icon: '⭐',
      articles: 15,
      color: '#66bb6a',
    },
    {
      id: 4,
      title: 'Campus Life Guide',
      icon: '🏛️',
      articles: 10,
      color: '#ba68c8',
    },
  ];

  const filteredArticles = popularArticles.filter(article => {
    if (selectedCategory !== 'all' && article.category !== selectedCategory) return false;
    if (searchQuery && !article.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const toggleFaq = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <div className="knowledge-base-container">
      {/* Header Section */}
      <div className="kb-header">
        <h1>Knowledge Base</h1>
        <p>Find answers, guides, and solutions to common questions</p>
      </div>

      {/* Search Section */}
      <div className="kb-search-section">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search for articles, guides, or FAQs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="kb-search-input"
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="kb-main-grid">
        {/* Sidebar Categories */}
        <aside className="kb-sidebar">
          <div className="kb-sidebar-section">
            <h3>Categories</h3>
            <ul className="category-list">
              {categories.map(category => (
                <li key={category.id}>
                  <button
                    className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <span className="category-icon">{category.icon}</span>
                    <span className="category-name">{category.name}</span>
                    <span className="category-count">{category.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="kb-sidebar-section">
            <h3>Popular Tags</h3>
            <div className="tags-cloud">
              <span className="tag">password</span>
              <span className="tag">registration</span>
              <span className="tag">fees</span>
              <span className="tag">library</span>
              <span className="tag">courses</span>
              <span className="tag">transcript</span>
              <span className="tag">financial aid</span>
              <span className="tag">technical</span>
            </div>
          </div>

          <div className="kb-sidebar-section help-card">
            <div className="help-card-content">
              <span className="help-icon">❓</span>
              <h4>Need more help?</h4>
              <p>Can't find what you're looking for?</p>
              <NavLink to="/student/dashboard/create-ticket" className="btn-create-ticket-small">
                Create a Ticket
              </NavLink>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="kb-main-content">
          {/* Quick Guides */}
          <section className="kb-section">
            <h2>Quick Guides</h2>
            <div className="guides-grid">
              {guides.map(guide => (
                <div key={guide.id} className="guide-card">
                  <div className="guide-icon" style={{ backgroundColor: `${guide.color}20` }}>
                    <span style={{ color: guide.color }}>{guide.icon}</span>
                  </div>
                  <h3>{guide.title}</h3>
                  <p className="guide-count">{guide.articles} articles</p>
                  <button className="guide-link">Browse →</button>
                </div>
              ))}
            </div>
          </section>

          {/* Popular Articles */}
          <section className="kb-section">
            <div className="section-header">
              <h2>Popular Articles</h2>
              <button className="view-all-link">View all →</button>
            </div>
            <div className="articles-grid">
              {filteredArticles.map(article => (
                <div key={article.id} className="article-card">
                  <div className="article-category" style={{
                    backgroundColor: article.category === 'technical' ? 'rgba(33, 150, 243, 0.12)' :
                                   article.category === 'financial' ? 'rgba(76, 175, 80, 0.12)' :
                                   article.category === 'registration' ? 'rgba(252, 163, 17, 0.12)' :
                                   'rgba(156, 39, 176, 0.12)',
                    color: article.category === 'technical' ? '#42a5f5' :
                           article.category === 'financial' ? '#66bb6a' :
                           article.category === 'registration' ? '#fca311' :
                           '#ba68c8'
                  }}>
                    {article.category}
                  </div>
                  <h3 className="article-title">{article.title}</h3>
                  <p className="article-excerpt">{article.excerpt}</p>
                  <div className="article-meta">
                    <span className="article-read-time">⏱️ {article.readTime}</span>
                    <span className="article-views">👁️ {article.views.toLocaleString()}</span>
                    <span className="article-likes">❤️ {article.likes}</span>
                  </div>
                  <button className="article-link">Read Article →</button>
                </div>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section className="kb-section">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-list">
              {faqs.map(faq => (
                <div key={faq.id} className="faq-item">
                  <button
                    className={`faq-question ${expandedFaq === faq.id ? 'expanded' : ''}`}
                    onClick={() => toggleFaq(faq.id)}
                  >
                    <span>{faq.question}</span>
                    <span className="faq-icon">{expandedFaq === faq.id ? '−' : '+'}</span>
                  </button>
                  {expandedFaq === faq.id && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Still Need Help */}
          <section className="kb-section need-help-section">
            <div className="need-help-card">
              <div className="need-help-content">
                <h3>Still need assistance?</h3>
                <p>Our support team is ready to help you with any questions or issues.</p>
                <div className="need-help-actions">
                  <NavLink to="/student/dashboard/create-ticket" className="btn-primary">
                    Create Ticket
                  </NavLink>
                  <NavLink to="/student/dashboard/notifications" className="btn-secondary">
                    Contact Support
                  </NavLink>
                </div>
              </div>
              <div className="need-help-image">
                <span>🎓</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default StudentKnowledgeBase;