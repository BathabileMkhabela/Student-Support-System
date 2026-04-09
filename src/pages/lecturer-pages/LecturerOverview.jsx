import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Ticket, BookOpen, Bell, Users, ChevronRight,
  Clock, AlertTriangle, CheckCircle, TrendingUp,
} from "lucide-react";
import "./LecturerOverview.css";
import "../../styles/skeleton.css";

const MOCK_URGENT = [
  { id: "TKT-1001", student: "Alice Smith", module: "CS101", subject: "Help with Assignment 2", priority: "High", time: "2h ago" },
  { id: "TKT-1008", student: "David Lee",   module: "WD201",  subject: "Cannot submit final project", priority: "High",   time: "4h ago" },
  { id: "TKT-1012", student: "Sara Nkosi",  module: "CS102",  subject: "Lab 4 environment broken",  priority: "Medium", time: "5h ago" },
];

const TODAY_SCHEDULE = [
  { code: "CS101", name: "Intro to Computer Science", time: "09:00 – 11:00", room: "Room A101", type: "Lecture" },
  { code: "CS102", name: "Data Structures",           time: "13:00 – 15:00", room: "Lab 3",     type: "Practical" },
];

const STAT_CARDS = [
  { label: "Open Tickets",    value: 5,  icon: Ticket,     color: "danger",  link: "/lecturer/dashboard/tickets" },
  { label: "Classes Today",   value: 2,  icon: BookOpen,   color: "primary", link: "/lecturer/dashboard/timetable" },
  { label: "Announcements",   value: 3,  icon: Bell,       color: "warning", link: "/lecturer/dashboard/announcements" },
  { label: "My Students",     value: 87, icon: Users,      color: "success", link: "/lecturer/dashboard/students" },
];

export default function LecturerOverview() {
  const [dismissed, setDismissed] = useState([]);

  const dismiss = (id) => setDismissed((prev) => [...prev, id]);
  const visibleUrgent = MOCK_URGENT.filter((t) => !dismissed.includes(t.id));

  return (
    <div className="lo-wrapper fade-in">

      <div className="lo-greeting mb-4">
        <h3 className="lo-title">Welcome back, <span className="lo-accent">Dr. Doe</span> 👋</h3>
        <p className="lo-subtitle">Here's what's happening with your classes today.</p>
      </div>

      <div className="lo-stat-grid mb-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, link }) => (
          <NavLink key={label} to={link} className="lo-stat-card lo-no-underline">
            <div className={`lo-stat-icon lo-icon-${color}`}>
              <Icon size={22} />
            </div>
            <div className="lo-stat-info">
              <span className="lo-stat-value">{value}</span>
              <span className="lo-stat-label">{label}</span>
            </div>
            <ChevronRight size={16} className="lo-stat-arrow" />
          </NavLink>
        ))}
      </div>

      <div className="lo-two-col">
        <div className="lo-panel">
          <div className="lo-panel-header">
            <AlertTriangle size={18} className="text-warning me-2" />
            <span>Urgent Tickets</span>
            <NavLink to="/lecturer/dashboard/tickets" className="lo-view-all ms-auto">View All</NavLink>
          </div>
          {visibleUrgent.length === 0 ? (
            <div className="lo-empty">
              <CheckCircle size={28} className="text-success mb-2" />
              <p>All urgent tickets resolved!</p>
            </div>
          ) : (
            <ul className="lo-ticket-list">
              {visibleUrgent.map((t) => (
                <li key={t.id} className="lo-ticket-item">
                  <div className="lo-ticket-avatar">{t.student.charAt(0)}</div>
                  <div className="lo-ticket-body">
                    <span className="lo-ticket-subject">{t.subject}</span>
                    <span className="lo-ticket-meta">{t.student} · {t.module} · {t.time}</span>
                  </div>
                  <span className={`lo-priority lo-priority-${t.priority.toLowerCase()}`}>{t.priority}</span>
                  <button className="lo-dismiss-btn" onClick={() => dismiss(t.id)} title="Dismiss">✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lo-panel">
          <div className="lo-panel-header">
            <Clock size={18} className="text-accent me-2" />
            <span>Today's Schedule</span>
            <NavLink to="/lecturer/dashboard/timetable" className="lo-view-all ms-auto">View Timetable</NavLink>
          </div>
          {TODAY_SCHEDULE.length === 0 ? (
            <div className="lo-empty"><p>No classes scheduled today.</p></div>
          ) : (
            <ul className="lo-schedule-list">
              {TODAY_SCHEDULE.map((cls) => (
                <li key={cls.code} className={`lo-schedule-item lo-type-${cls.type.toLowerCase()}`}>
                  <div className="lo-schedule-time">{cls.time}</div>
                  <div className="lo-schedule-body">
                    <span className="lo-schedule-name">{cls.name}</span>
                    <span className="lo-schedule-meta">{cls.code} · {cls.room}</span>
                  </div>
                  <span className="lo-schedule-badge">{cls.type}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lo-panel mt-4">
        <div className="lo-panel-header">
          <TrendingUp size={18} className="text-success me-2" />
          <span>Quick Actions</span>
        </div>
        <div className="lo-quick-actions">
          <NavLink to="/lecturer/dashboard/tickets" className="lo-quick-btn lo-btn-danger">
            <Ticket size={16} className="me-2" /> Manage Tickets
          </NavLink>
          <NavLink to="/lecturer/dashboard/timetable" className="lo-quick-btn lo-btn-primary">
            <BookOpen size={16} className="me-2" /> My Timetable
          </NavLink>
          <NavLink to="/lecturer/dashboard/announcements" className="lo-quick-btn lo-btn-warning">
            <Bell size={16} className="me-2" /> Post Announcement
          </NavLink>
          <NavLink to="/lecturer/dashboard/students" className="lo-quick-btn lo-btn-success">
            <Users size={16} className="me-2" /> My Students
          </NavLink>
        </div>
      </div>

    </div>
  );
}
