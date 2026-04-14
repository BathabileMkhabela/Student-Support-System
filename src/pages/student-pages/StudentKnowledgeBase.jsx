import React, { useState, useEffect, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { useKnowledgeBase } from '../../hooks/useKnowledgeBase';
import './StudentKnowledgeBase.css';

const StudentKnowledgeBase = () => {
  const [searchQuery, setSearchQuery]           = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFaq, setExpandedFaq]           = useState(null);
  const [selectedArticle, setSelectedArticle]   = useState(null);

  const {
    articles,
    loading,
    error,
    rated,
    searchArticles,
    getArticleById,
    rateArticle,
  } = useKnowledgeBase();

  // ── Initial load ──────────────────────────────────────────────────────
  useEffect(() => { searchArticles(); }, [searchArticles]);

  // ── Debounced search ──────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => searchArticles(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery, searchArticles]);

  // ── Open article detail ───────────────────────────────────────────────
  const openArticle = useCallback(async (id) => {
    const article = await getArticleById(id);
    if (article) setSelectedArticle(article);
  }, [getArticleById]);

  // ── Categories derived from real data ─────────────────────────────────
  const categoryIcons = { academic:'🎓', technical:'💻', registration:'📝', financial:'💰', facility:'🏛️', library:'📖', other:'❓' };
  const uniqueCats = ['all', ...new Set(articles.map(a => (a.category ?? 'other').toLowerCase()))];
  const categoryList = uniqueCats.map(id => ({
    id,
    name: id === 'all' ? 'All Articles' : id.charAt(0).toUpperCase() + id.slice(1),
    icon: id === 'all' ? '📚' : (categoryIcons[id] ?? '📄'),
    count: id === 'all' ? articles.length : articles.filter(a => (a.category ?? 'other').toLowerCase() === id).length,
  }));

  const filteredArticles = articles.filter(a =>
    selectedCategory === 'all' || (a.category ?? 'other').toLowerCase() === selectedCategory
  );

  const toggleFaq = (id) => setExpandedFaq(expandedFaq === id ? null : id);

  const catColors = {
    technical:    { bg:'rgba(33,150,243,.12)', fg:'#42a5f5' },
    financial:    { bg:'rgba(76,175,80,.12)',  fg:'#66bb6a' },
    registration: { bg:'rgba(252,163,17,.12)', fg:'#fca311' },
    academic:     { bg:'rgba(156,39,176,.12)', fg:'#ba68c8' },
    library:      { bg:'rgba(0,188,212,.12)',  fg:'#26c6da' },
    facility:     { bg:'rgba(255,152,0,.12)',  fg:'#ffa726' },
  };

  const faqs = [
    { id:1, question:"How do I apply for financial aid?",
      answer:"Apply through the student portal under 'Financial Services'. Applications open twice a year: January and July. Required documents include your ID, proof of income, and academic records." },
    { id:2, question:"What should I do if I can't log into my account?",
      answer:"First try 'Forgot Password'. If that doesn't work, clear your browser cache. Still having issues? Submit a Technical support ticket and our IT team will assist you." },
    { id:3, question:"How do I request an official transcript?",
      answer:"Official transcripts can be requested through the Registrar's Office portal. Processing takes 3–5 business days. Digital copies are sent via secure email." },
    { id:4, question:"When is the deadline to drop a course?",
      answer:"Check the academic calendar in the student portal for the current semester's add/drop deadline. After this date, you'll need to petition for a late withdrawal." },
    { id:5, question:"How can I change my major?",
      answer:"Schedule an appointment with an academic advisor in your new department. They'll review your credits and help you complete the Change of Major form." },
  ];

  return (
    <div className="knowledge-base-container">
      <div className="kb-header">
        <h1>Knowledge Base</h1>
        <p>Find answers, guides, and solutions to common questions</p>
      </div>

      <div className="kb-search-section">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search for articles, guides, or FAQs..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="kb-search-input" />
          {searchQuery && <button className="search-clear" onClick={() => setSearchQuery('')}>✕</button>}
        </div>
      </div>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div style={{ position:'fixed', inset:0, zIndex:1000, background:'rgba(0,0,0,.7)',
          backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}
          onClick={() => setSelectedArticle(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            background:'#0d1b2a', border:'1px solid rgba(255,255,255,.1)',
            borderRadius:18, padding:'2rem', maxWidth:680, width:'100%',
            maxHeight:'80vh', overflowY:'auto' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'1rem' }}>
              <span style={{ fontSize:'.72rem', fontWeight:700, textTransform:'uppercase', color:'#fca311', letterSpacing:'.08em' }}>
                {selectedArticle.category ?? 'General'}
              </span>
              <button onClick={() => setSelectedArticle(null)}
                style={{ background:'none', border:'none', color:'#6b7c93', cursor:'pointer', fontSize:'1.2rem' }}>✕</button>
            </div>
            <h2 style={{ color:'#fff', fontFamily:"'Sora',sans-serif", marginBottom:'1rem', fontSize:'1.3rem' }}>
              {selectedArticle.title}
            </h2>
            <p style={{ color:'#c8d6e5', lineHeight:1.75, fontSize:'.9rem', marginBottom:'1.5rem' }}>
              {selectedArticle.content}
            </p>
            <div style={{ display:'flex', gap:'.75rem', alignItems:'center', flexWrap:'wrap' }}>
              <span style={{ color:'#6b7c93', fontSize:'.8rem' }}>Was this helpful?</span>
              {[{ val:true, label:'👍 Yes', activeColor:'rgba(76,175,80,.2)', border:'rgba(76,175,80,.4)', fg:'#66bb6a' },
                { val:false, label:'👎 No', activeColor:'rgba(244,67,54,.15)', border:'rgba(244,67,54,.3)', fg:'#f44336' }]
                .map(({ val, label, activeColor, border, fg }) => (
                <button key={String(val)}
                  onClick={() => rateArticle(selectedArticle.id, val)}
                  disabled={rated[selectedArticle.id] !== undefined}
                  style={{ padding:'.4rem 1rem', borderRadius:30, fontSize:'.82rem', fontWeight:600,
                    cursor: rated[selectedArticle.id] !== undefined ? 'default' : 'pointer',
                    background: rated[selectedArticle.id] === val ? activeColor : 'rgba(255,255,255,.05)',
                    border:`1px solid ${border}`, color:fg }}>
                  {label}
                </button>
              ))}
              {rated[selectedArticle.id] !== undefined && (
                <span style={{ color:'#fca311', fontSize:'.8rem' }}>Thanks for your feedback!</span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="kb-main-grid">
        {/* Sidebar */}
        <aside className="kb-sidebar">
          <div className="kb-sidebar-section">
            <h3>Categories</h3>
            <ul className="category-list">
              {categoryList.map(cat => (
                <li key={cat.id}>
                  <button className={`category-item ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.id)}>
                    <span className="category-icon">{cat.icon}</span>
                    <span className="category-name">{cat.name}</span>
                    <span className="category-count">{cat.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="kb-sidebar-section">
            <h3>Popular Tags</h3>
            <div className="tags-cloud">
              {['password','registration','fees','library','courses','transcript','financial aid','technical']
                .map(tag => <span key={tag} className="tag" onClick={() => setSearchQuery(tag)}>{tag}</span>)}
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

        {/* Main Content */}
        <div className="kb-main-content">

          <section className="kb-section">
            <div className="section-header">
              <h2>{searchQuery ? `Results for "${searchQuery}"` : 'Articles'}</h2>
            </div>

            {loading && (
              <div style={{ textAlign:'center', padding:'2rem', color:'#6b7c93' }}>
                <div style={{ fontSize:'1.5rem', marginBottom:'.5rem' }}>⏳</div>
                <p>Loading articles...</p>
              </div>
            )}

            {error && !loading && (
              <div style={{ background:'rgba(244,67,54,.08)', border:'1px solid rgba(244,67,54,.25)',
                borderRadius:10, padding:'1rem', color:'#f44336', fontSize:'.875rem' }}>
                ⚠️ {error}
              </div>
            )}

            {!loading && !error && filteredArticles.length === 0 && (
              <div style={{ textAlign:'center', padding:'2.5rem', color:'#6b7c93' }}>
                <div style={{ fontSize:'2rem', marginBottom:'.75rem' }}>📭</div>
                <p style={{ fontSize:'.9rem' }}>
                  {searchQuery ? 'No articles matched your search.' : 'No articles available yet.'}
                </p>
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')}
                    style={{ marginTop:'.75rem', background:'none', border:'none', color:'#fca311', cursor:'pointer', fontWeight:600 }}>
                    Clear search
                  </button>
                )}
              </div>
            )}

            {!loading && filteredArticles.length > 0 && (
              <div className="articles-grid">
                {filteredArticles.map(article => {
                  const cat    = (article.category ?? 'other').toLowerCase();
                  const colors = catColors[cat] ?? { bg:'rgba(255,255,255,.06)', fg:'#c8d6e5' };
                  const excerpt = (article.content?.length ?? 0) > 120
                    ? article.content.slice(0, 120) + '…' : article.content;
                  const date = article.createdAt
                    ? new Date(article.createdAt).toLocaleDateString() : '';
                  return (
                    <div key={article.id} className="article-card">
                      <div className="article-category" style={{ backgroundColor:colors.bg, color:colors.fg }}>
                        {article.category ?? 'General'}
                      </div>
                      <h3 className="article-title">{article.title}</h3>
                      <p className="article-excerpt">{excerpt}</p>
                      <div className="article-meta">
                        {date && <span className="article-read-time">📅 {date}</span>}
                      </div>
                      <button className="article-link" onClick={() => openArticle(article.id)}>
                        Read Article →
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="kb-section">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-list">
              {faqs.map(faq => (
                <div key={faq.id} className="faq-item">
                  <button className={`faq-question ${expandedFaq === faq.id ? 'expanded' : ''}`}
                    onClick={() => toggleFaq(faq.id)}>
                    <span>{faq.question}</span>
                    <span className="faq-icon">{expandedFaq === faq.id ? '−' : '+'}</span>
                  </button>
                  {expandedFaq === faq.id && (
                    <div className="faq-answer"><p>{faq.answer}</p></div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="kb-section need-help-section">
            <div className="need-help-card">
              <div className="need-help-content">
                <h3>Still need assistance?</h3>
                <p>Our support team is ready to help you with any questions or issues.</p>
                <div className="need-help-actions">
                  <NavLink to="/student/dashboard/create-ticket" className="btn-primary">Create Ticket</NavLink>
                  <NavLink to="/student/dashboard/notifications" className="btn-secondary">Contact Support</NavLink>
                </div>
              </div>
              <div className="need-help-image"><span>🎓</span></div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default StudentKnowledgeBase;