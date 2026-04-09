import React, { useState } from "react";
import { toast } from "react-toastify";
import {
  Bell, PlusCircle, Trash2, Edit3, X, Send,
  BookOpen, Clock, AlertTriangle,
} from "lucide-react";
import "./LecturerAnnouncements.css";

const MODULES = ["CS101", "CS102", "WD201", "All Students"];
const TYPES   = ["General", "Assignment", "Exam Notice", "Urgent"];

const INITIAL = [
  {
    id: 1, title: "Assignment 2 Deadline Extended",
    body: "Due to system outages, Assignment 2 deadline has been moved to Friday 18 April at 23:59.",
    module: "CS101", type: "Assignment", date: "Apr 8, 2026", pinned: true,
  },
  {
    id: 2, title: "Lab 4 Environment Fix",
    body: "Lab 4 VM has been patched by IT. Please restart and re-attempt Lab 4 tasks. Contact me if issues persist.",
    module: "CS102", type: "Urgent", date: "Apr 9, 2026", pinned: false,
  },
  {
    id: 3, title: "Office Hours Change – Week 3",
    body: "Office hours on Thursday will be held from 15:00–17:00 instead of the usual time. See you then!",
    module: "All Students", type: "General", date: "Apr 5, 2026", pinned: false,
  },
];

const EMPTY_FORM = { title: "", body: "", module: "CS101", type: "General", pinned: false };

const typeIcon = (type) => {
  const map = { General: <Bell size={14} />, Assignment: <BookOpen size={14} />, "Exam Notice": <Clock size={14} />, Urgent: <AlertTriangle size={14} /> };
  return map[type] || <Bell size={14} />;
};
const typeClass = (type) => {
  const map = { General: "la-type-general", Assignment: "la-type-assignment", "Exam Notice": "la-type-exam", Urgent: "la-type-urgent" };
  return map[type] || "la-type-general";
};

export default function LecturerAnnouncements() {
  const [announcements, setAnnouncements] = useState(INITIAL);
  const [modal, setModal]                 = useState(null);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget]   = useState(null);
  const [preview, setPreview]             = useState(false);

  const openNew = () => { setForm(EMPTY_FORM); setPreview(false); setModal("new"); };
  const openEdit = (a) => { setForm({ ...a }); setPreview(false); setModal("edit"); };

  const publish = () => {
    if (!form.title.trim() || !form.body.trim()) { toast.warn("Title and body are required."); return; }
    const entry = { ...form, id: Date.now(), date: new Date().toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) };
    if (modal === "new") {
      setAnnouncements((prev) => [entry, ...prev]);
      toast.success("Announcement published!");
    } else {
      setAnnouncements((prev) => prev.map((a) => (a.id === form.id ? entry : a)));
      toast.success("Announcement updated!");
    }
    setModal(null);
  };

  const togglePin = (id) => {
    setAnnouncements((prev) => prev.map((a) => a.id === id ? { ...a, pinned: !a.pinned } : a));
    toast.info(announcements.find((a) => a.id === id)?.pinned ? "Announcement unpinned" : "Announcement pinned");
  };

  const confirmDelete = () => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== deleteTarget));
    toast.success("Announcement deleted.");
    setDeleteTarget(null);
  };

  const sorted = [...announcements].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="la-container fade-in">
      <div className="la-header-row">
        <h2 className="la-heading">Announcements</h2>
        <button className="la-add-btn" onClick={openNew}>
          <PlusCircle size={15} className="me-2" /> New Announcement
        </button>
      </div>

      <div className="la-summary-row mb-3">
        {[
          { label: "Total",  val: announcements.length,                              color: "primary" },
          { label: "Pinned", val: announcements.filter((a) => a.pinned).length,     color: "warning" },
          { label: "Urgent", val: announcements.filter((a) => a.type === "Urgent").length, color: "danger" },
        ].map(({ label, val, color }) => (
          <div key={label} className={`la-summary la-sum-${color}`}>
            <span className="la-sum-val">{val}</span>
            <span className="la-sum-lbl">{label}</span>
          </div>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="la-empty">
          <Bell size={36} className="mb-2" />
          <p>No announcements yet. Post one!</p>
        </div>
      ) : (
        <div className="la-list">
          {sorted.map((a) => (
            <div key={a.id} className={`la-card ${a.pinned ? "la-pinned" : ""}`}>
              <div className="la-card-header">
                <span className={`la-type-badge ${typeClass(a.type)}`}>{typeIcon(a.type)}<span className="ms-1">{a.type}</span></span>
                <span className="la-module-badge">{a.module}</span>
                {a.pinned && <span className="la-pin-badge">📌 Pinned</span>}
                <span className="la-date ms-auto">{a.date}</span>
              </div>
              <h5 className="la-card-title">{a.title}</h5>
              <p className="la-card-body">{a.body}</p>
              <div className="la-card-actions">
                <button className="la-action-btn la-pin-btn" onClick={() => togglePin(a.id)}>
                  {a.pinned ? "Unpin" : "📌 Pin"}
                </button>
                <button className="la-action-btn la-edit-btn" onClick={() => openEdit(a)}><Edit3 size={13} className="me-1" />Edit</button>
                <button className="la-action-btn la-del-btn"  onClick={() => setDeleteTarget(a.id)}><Trash2 size={13} className="me-1" />Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="la-overlay" onClick={() => setModal(null)}>
          <div className="la-modal" onClick={(e) => e.stopPropagation()}>
            <div className="la-modal-header">
              <h5>{modal === "new" ? "New Announcement" : "Edit Announcement"}</h5>
              <button className="la-close" onClick={() => setModal(null)}><X size={18} /></button>
            </div>

            <div className="la-modal-tabs">
              <button className={`la-tab ${!preview ? "la-tab-active" : ""}`} onClick={() => setPreview(false)}>Compose</button>
              <button className={`la-tab ${preview ? "la-tab-active" : ""}`} onClick={() => setPreview(true)}>Preview</button>
            </div>

            {!preview ? (
              <div className="la-form">
                <div className="la-fg">
                  <label className="la-label">Title *</label>
                  <input className="la-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Announcement title…" />
                </div>
                <div className="la-fg">
                  <label className="la-label">Message *</label>
                  <textarea className="la-input" rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write your announcement…" />
                </div>
                <div className="la-form-row">
                  <div className="la-fg">
                    <label className="la-label">Module / Audience</label>
                    <select className="la-input" value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })}>
                      {MODULES.map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="la-fg">
                    <label className="la-label">Type</label>
                    <select className="la-input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                      {TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <label className="la-checkbox-row">
                  <input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} />
                  <span className="la-checkbox-label">Pin this announcement to the top</span>
                </label>
              </div>
            ) : (
              <div className="la-preview">
                <div className="la-preview-header">
                  <span className={`la-type-badge ${typeClass(form.type)}`}>{typeIcon(form.type)}<span className="ms-1">{form.type}</span></span>
                  <span className="la-module-badge">{form.module}</span>
                </div>
                <h4 className="la-preview-title">{form.title || <em className="text-muted">No title</em>}</h4>
                <p className="la-preview-body">{form.body || <em className="text-muted">No message</em>}</p>
              </div>
            )}

            <div className="la-modal-footer">
              <button className="la-cancel-btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="la-publish-btn" onClick={publish}>
                <Send size={13} className="me-1" />{modal === "new" ? "Publish" : "Update"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="la-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="la-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <Trash2 size={34} className="text-danger mb-3" />
            <h5 className="mb-2">Delete Announcement?</h5>
            <p>This announcement will be permanently removed for all students.</p>
            <div className="d-flex gap-3 justify-content-center">
              <button className="la-cancel-btn" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="la-delete-confirm-btn" onClick={confirmDelete}><Trash2 size={13} className="me-1" />Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
