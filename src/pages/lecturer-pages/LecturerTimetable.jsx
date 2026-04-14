import React, { useState } from "react";
import { toast } from "react-toastify";
import {
  Clock, MapPin, Users, PlusCircle, Edit3,
  Trash2, X, AlertTriangle, CheckCircle,
} from "lucide-react";
import "./LecturerTimetable.css";

const TYPE_COLORS = { Lecture: "primary", Practical: "warning", Consultation: "success" };

const INITIAL_CLASSES = [
  { id: 1, name: "Introduction to Computer Science", code: "CS101", day: "Monday",    time: "09:00", endTime: "11:00", location: "Room A101", students: 45, type: "Lecture" },
  { id: 2, name: "Data Structures",                  code: "CS102", day: "Monday",    time: "13:00", endTime: "15:00", location: "Lab 3",     students: 30, type: "Practical" },
  { id: 3, name: "Web Development",                  code: "WD201", day: "Tuesday",   time: "10:00", endTime: "12:00", location: "Room B204", students: 25, type: "Lecture" },
  { id: 4, name: "Introduction to Computer Science", code: "CS101", day: "Wednesday", time: "09:00", endTime: "11:00", location: "Room A101", students: 45, type: "Lecture" },
  { id: 5, name: "Office Hours",                     code: "All",   day: "Thursday",  time: "14:00", endTime: "16:00", location: "Office 402",students: 0,  type: "Consultation" },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const MODULES = ["CS101", "CS102", "WD201", "CS301", "ALL"];
const TYPES = ["Lecture", "Practical", "Consultation"];

const EMPTY_FORM = { name: "", code: "CS101", day: "Monday", time: "09:00", endTime: "10:00", location: "", students: "", type: "Lecture" };

function hasConflict(classes, form, editId = null) {
  return classes.some((c) => {
    if (c.id === editId || c.day !== form.day) return false;
    const start  = form.time;
    const end    = form.endTime;
    const cStart = c.time;
    const cEnd   = c.endTime;
    return start < cEnd && end > cStart;
  });
}

export default function LecturerTimetable() {
  const [classes, setClasses]     = useState(INITIAL_CLASSES);
  const [activeDay, setActiveDay] = useState("All");
  const [modal, setModal]         = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [conflict, setConflict]   = useState(false);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setConflict(false);
    setModal("add");
  };

  const openEdit = (cls) => {
    setForm({ ...cls });
    setConflict(false);
    setModal("edit");
  };

  const handleFormChange = (field, value) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    setConflict(hasConflict(classes, updated, modal === "edit" ? updated.id : null));
  };

  const saveNew = () => {
    if (conflict) { toast.error("Scheduling conflict detected!"); return; }
    if (!form.name || !form.location) { toast.warn("Please fill in all required fields."); return; }
    const newClass = { ...form, id: Date.now(), students: Number(form.students) || 0 };
    setClasses((prev) => [...prev, newClass]);
    toast.success("Session added successfully!");
    setModal(null);
  };

  const saveEdit = () => {
    if (conflict) { toast.error("Scheduling conflict detected!"); return; }
    if (!form.name || !form.location) { toast.warn("Please fill in all required fields."); return; }
    setClasses((prev) =>
      prev.map((c) => (c.id === form.id ? { ...form, students: Number(form.students) || 0 } : c))
    );
    toast.success("Session updated!");
    setModal(null);
  };

  const confirmDelete = () => {
    setClasses((prev) => prev.filter((c) => c.id !== deleteTarget));
    toast.success("Session removed.");
    setDeleteTarget(null);
  };

  const displayedDays = activeDay === "All" ? DAYS : [activeDay];

  return (
    <div className="ltt-container fade-in">

      <div className="ltt-header-row">
        <h2 className="ltt-heading">My Timetable</h2>
        <button className="ltt-add-btn" onClick={openAdd}>
          <PlusCircle size={16} className="me-2" /> Add Session
        </button>
      </div>

      <div className="ltt-day-tabs mb-4">
        {["All", ...DAYS].map((d) => (
          <button
            key={d}
            className={`ltt-day-tab ${activeDay === d ? "ltt-day-active" : ""}`}
            onClick={() => setActiveDay(d)}
          >
            {d}
          </button>
        ))}
      </div>

      {displayedDays.map((day) => {
        const dayCls = classes.filter((c) => c.day === day).sort((a, b) => a.time.localeCompare(b.time));
        return (
          <div key={day} className="ltt-day-section mb-4">
            <h4 className="ltt-day-label">{day}</h4>
            {dayCls.length === 0 ? (
              <p className="ltt-empty-day">No sessions scheduled for {day}.</p>
            ) : (
              <div className="ltt-cards-grid">
                {dayCls.map((cls) => (
                  <div key={cls.id} className={`ltt-card ltt-card-${TYPE_COLORS[cls.type] || "muted"}`}>
                    <div className="ltt-card-top">
                      <span className="ltt-code-badge">{cls.code}</span>
                      <span className="ltt-type-badge">{cls.type}</span>
                    </div>
                    <h5 className="ltt-card-name">{cls.name}</h5>
                    <div className="ltt-card-meta">
                      <span><Clock size={13} className="me-1" />{cls.time} – {cls.endTime}</span>
                      <span><MapPin size={13} className="me-1" />{cls.location}</span>
                      {cls.students > 0 && <span><Users size={13} className="me-1" />{cls.students} Students</span>}
                    </div>
                    <div className="ltt-card-actions">
                      <button className="ltt-edit-btn" onClick={() => openEdit(cls)}><Edit3 size={14} /> Edit</button>
                      <button className="ltt-del-btn" onClick={() => setDeleteTarget(cls.id)}><Trash2 size={14} /> Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {(modal === "add" || modal === "edit") && (
        <div className="ltt-overlay" onClick={() => setModal(null)}>
          <div className="ltt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ltt-modal-header">
              <h5>{modal === "add" ? "Add New Session" : "Edit Session"}</h5>
              <button className="ltt-close-btn" onClick={() => setModal(null)}><X size={18} /></button>
            </div>

            {conflict && (
              <div className="ltt-conflict-alert">
                <AlertTriangle size={15} className="me-2" />
                Conflict: another session overlaps on {form.day} between {form.time}–{form.endTime}.
              </div>
            )}

            <div className="ltt-form-grid">
              {[
                { label: "Session Name *", field: "name", type: "text", placeholder: "e.g. Data Structures" },
                { label: "Location *",     field: "location", type: "text", placeholder: "e.g. Room B204" },
              ].map(({ label, field, type, placeholder }) => (
                <div key={field} className="ltt-form-group ltt-full-col">
                  <label className="ltt-label">{label}</label>
                  <input
                    type={type}
                    className="ltt-input"
                    placeholder={placeholder}
                    value={form[field]}
                    onChange={(e) => handleFormChange(field, e.target.value)}
                  />
                </div>
              ))}

              <div className="ltt-form-group">
                <label className="ltt-label">Module</label>
                <select className="ltt-input" value={form.code} onChange={(e) => handleFormChange("code", e.target.value)}>
                  {MODULES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              <div className="ltt-form-group">
                <label className="ltt-label">Type</label>
                <select className="ltt-input" value={form.type} onChange={(e) => handleFormChange("type", e.target.value)}>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="ltt-form-group">
                <label className="ltt-label">Day</label>
                <select className="ltt-input" value={form.day} onChange={(e) => handleFormChange("day", e.target.value)}>
                  {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="ltt-form-group">
                <label className="ltt-label">Students</label>
                <input type="number" className="ltt-input" min={0} value={form.students} onChange={(e) => handleFormChange("students", e.target.value)} />
              </div>

              <div className="ltt-form-group">
                <label className="ltt-label">Start Time</label>
                <input type="time" className="ltt-input" value={form.time} onChange={(e) => handleFormChange("time", e.target.value)} />
              </div>

              <div className="ltt-form-group">
                <label className="ltt-label">End Time</label>
                <input type="time" className="ltt-input" value={form.endTime} onChange={(e) => handleFormChange("endTime", e.target.value)} />
              </div>
            </div>

            <div className="ltt-modal-footer">
              <button className="ltt-cancel-btn" onClick={() => setModal(null)}>Cancel</button>
              <button className="ltt-save-btn" onClick={modal === "add" ? saveNew : saveEdit} disabled={conflict}>
                <CheckCircle size={15} className="me-1" />{modal === "add" ? "Add Session" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="ltt-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="ltt-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <Trash2 size={36} className="text-danger mb-3" />
            <h5 className="mb-2">Remove Session?</h5>
            <p className="text-muted mb-4">This session will be permanently removed from your timetable.</p>
            <div className="d-flex gap-3 justify-content-center">
              <button className="ltt-cancel-btn" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="ltt-delete-confirm-btn" onClick={confirmDelete}><Trash2 size={14} className="me-1" />Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
