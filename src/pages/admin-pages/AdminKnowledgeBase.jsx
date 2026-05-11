import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import {
  Search, Filter, X, AlertCircle, Loader, Plus, Edit2, Trash2,
} from "lucide-react";
import knowledgeBaseService from "../../services/knowledgeBaseService";
import "../lecturer-pages/LecturerTickets.css";
import "./AdminKnowledgeBase.css";

const CATEGORIES = ["academic", "technical", "registration", "financial", "facility", "library", "other"];
const CATEGORY_OPTIONS = ["All", ...CATEGORIES.map((c) => c.charAt(0).toUpperCase() + c.slice(1))];

const CAT_COLORS = {
  technical:    { bg: "rgba(33,150,243,.12)",  fg: "#42a5f5" },
  financial:    { bg: "rgba(76,175,80,.12)",   fg: "#66bb6a" },
  registration: { bg: "rgba(252,163,17,.12)",  fg: "#fca311" },
  academic:     { bg: "rgba(156,39,176,.12)",  fg: "#ba68c8" },
  library:      { bg: "rgba(0,188,212,.12)",   fg: "#26c6da" },
  facility:     { bg: "rgba(255,152,0,.12)",   fg: "#ffa726" },
  other:        { bg: "rgba(255,255,255,.06)", fg: "#c8d6e5" },
};

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
}

const EMPTY_FORM = { title: "", category: "academic", content: "" };

export default function AdminKnowledgeBase() {
  const [articles,    setArticles]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [searchTerm,  setSearchTerm]  = useState("");
  const [filterCat,   setFilterCat]   = useState("All");
  const [modal,       setModal]       = useState(null); // null | "create" | "edit" | "delete"
  const [editingId,   setEditingId]   = useState(null);
  const [deleteId,    setDeleteId]    = useState(null);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [saving,      setSaving]      = useState(false);
  const [deleting,    setDeleting]    = useState(false);

  const loadArticles = useCallback(async () => {
    try {
      setLoading(true);
      const data = await knowledgeBaseService.searchArticles();
      setArticles(data);
    } catch {
      toast.error("Failed to load articles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadArticles(); }, [loadArticles]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setModal("create");
  };

  const openEdit = (article) => {
    setForm({
      title:    article.title    ?? "",
      category: article.category ?? "academic",
      content:  article.content  ?? "",
    });
    setEditingId(article.id);
    setModal("edit");
  };

  const openDelete = (id) => {
    setDeleteId(id);
    setModal("delete");
  };

  const closeModal = () => {
    setModal(null);
    setEditingId(null);
    setDeleteId(null);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast.error("Title and content are required.");
      return;
    }
    setSaving(true);
    try {
      if (modal === "create") {
        const created = await knowledgeBaseService.createArticle(form);
        setArticles((prev) => [created, ...prev]);
        toast.success("Article created.");
      } else {
        const updated = await knowledgeBaseService.updateArticle(editingId, form);
        setArticles((prev) => prev.map((a) => (a.id === editingId ? updated : a)));
        toast.success("Article updated.");
      }
      closeModal();
    } catch {
      toast.error("Failed to save article.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await knowledgeBaseService.deleteArticle(deleteId);
      setArticles((prev) => prev.filter((a) => a.id !== deleteId));
      toast.success("Article deleted.");
      closeModal();
    } catch {
      toast.error("Failed to delete article.");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = articles.filter((a) => {
    const q   = searchTerm.toLowerCase();
    const cat = (a.category ?? "other").toLowerCase();
    const matchSearch = (a.title ?? "").toLowerCase().includes(q) || (a.content ?? "").toLowerCase().includes(q);
    const matchCat    = filterCat === "All" || cat === filterCat.toLowerCase();
    return matchSearch && matchCat;
  });

  const catCount = (cat) =>
    articles.filter((a) => (a.category ?? "other").toLowerCase() === cat).length;

  return (
    <div className="lt-container fade-in">

      {/* ── Header ── */}
      <div className="lt-heading-row">
        <h2 className="lt-heading">Knowledge Base</h2>
        <div className="akb-header-actions">
          <div className="lt-search-box">
            <Search size={16} className="lt-search-icon" />
            <input
              className="lt-search-input"
              placeholder="Search articles…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="lt-clear-search" onClick={() => setSearchTerm("")}><X size={14} /></button>
            )}
          </div>
          <button className="akb-new-btn" onClick={openCreate}>
            <Plus size={15} className="me-1" />New Article
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="lt-stat-row mb-3">
        <div className="lt-stat lt-stat-success">
          <span className="lt-stat-val">{articles.length}</span>
          <span className="lt-stat-lbl">Total</span>
        </div>
        <div className="lt-stat lt-stat-warning">
          <span className="lt-stat-val">{catCount("academic")}</span>
          <span className="lt-stat-lbl">Academic</span>
        </div>
        <div className="lt-stat lt-stat-danger">
          <span className="lt-stat-val">{catCount("technical")}</span>
          <span className="lt-stat-lbl">Technical</span>
        </div>
        <div className="lt-stat lt-stat-warning">
          <span className="lt-stat-val">{catCount("registration")}</span>
          <span className="lt-stat-lbl">Registration</span>
        </div>
      </div>

      {/* ── Category filter ── */}
      <div className="lt-filter-row mb-3">
        <Filter size={14} className="me-2 text-muted" />
        {CATEGORY_OPTIONS.map((c) => (
          <button
            key={c}
            className={`lt-filter-chip ${filterCat === c ? "lt-chip-active" : ""}`}
            onClick={() => setFilterCat(c)}
          >
            {c}
          </button>
        ))}
        {(filterCat !== "All" || searchTerm) && (
          <button className="at-clear-btn" onClick={() => { setFilterCat("All"); setSearchTerm(""); }}>
            <X size={11} className="me-1" />Clear
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div className="lt-table-card">
        {loading ? (
          <div className="lt-empty-row">
            <Loader size={28} className="mb-2 text-muted spin" /><br />Loading articles…
          </div>
        ) : (
          <div className="table-responsive">
            <table className="lt-table akb-table">
              <thead>
                <tr>
                  <th>Title</th><th>Category</th><th>Excerpt</th>
                  <th>Date</th><th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map((article) => {
                  const cat    = (article.category ?? "other").toLowerCase();
                  const colors = CAT_COLORS[cat] ?? CAT_COLORS.other;
                  const excerpt = (article.content?.length ?? 0) > 90
                    ? article.content.slice(0, 90) + "…"
                    : (article.content ?? "");
                  return (
                    <tr key={article.id} className="lt-row akb-row">
                      <td className="lt-subject akb-title">{article.title}</td>
                      <td>
                        <span className="akb-cat-badge" style={{ background: colors.bg, color: colors.fg }}>
                          {article.category ?? "other"}
                        </span>
                      </td>
                      <td className="akb-excerpt">{excerpt}</td>
                      <td className="lt-date">{formatDate(article.createdAt)}</td>
                      <td className="text-end">
                        <div className="akb-row-actions">
                          <button className="akb-action-edit" onClick={() => openEdit(article)}>
                            <Edit2 size={13} className="me-1" />Edit
                          </button>
                          <button className="akb-action-del" onClick={() => openDelete(article.id)}>
                            <Trash2 size={13} className="me-1" />Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan="5" className="lt-empty-row">
                      <AlertCircle size={28} className="mb-2 text-muted" /><br />
                      {articles.length === 0 ? "No articles yet. Create one!" : "No articles match your filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Create / Edit modal ── */}
      {(modal === "create" || modal === "edit") && (
        <div className="lt-modal-overlay" onClick={closeModal}>
          <div className="lt-modal akb-auto-modal" onClick={(e) => e.stopPropagation()}>

            <div className="lt-modal-header">
              <h5 className="lt-modal-title">
                {modal === "create" ? "New Article" : "Edit Article"}
              </h5>
              <button className="lt-close-btn" onClick={closeModal}><X size={18} /></button>
            </div>

            <div className="akb-form-body">
              <label className="akb-label">Title</label>
              <input
                className="akb-input"
                placeholder="Article title…"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />

              <label className="akb-label">Category</label>
              <select
                className="akb-select"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>

              <label className="akb-label">Content</label>
              <textarea
                className="akb-textarea"
                rows={8}
                placeholder="Write the article content…"
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              />
            </div>

            <div className="akb-form-footer">
              <button className="akb-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="akb-save-btn" onClick={handleSave} disabled={saving}>
                {saving
                  ? <><Loader size={13} className="spin me-1" />Saving…</>
                  : modal === "create" ? "Create Article" : "Save Changes"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── Delete confirmation ── */}
      {modal === "delete" && (
        <div className="lt-modal-overlay" onClick={closeModal}>
          <div className="lt-modal akb-auto-modal akb-confirm-modal" onClick={(e) => e.stopPropagation()}>

            <div className="lt-modal-header">
              <h5 className="lt-modal-title">Delete Article</h5>
              <button className="lt-close-btn" onClick={closeModal}><X size={18} /></button>
            </div>

            <div className="akb-confirm-body">
              <AlertCircle size={36} className="akb-confirm-icon" />
              <p>Are you sure you want to delete this article?<br />This action cannot be undone.</p>
            </div>

            <div className="akb-form-footer">
              <button className="akb-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="akb-del-btn" onClick={handleDelete} disabled={deleting}>
                {deleting ? <><Loader size={13} className="spin me-1" />Deleting…</> : "Delete"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
