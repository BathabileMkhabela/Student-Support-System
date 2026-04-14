import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Ticket, BookOpen, Bell, Users, ChevronRight,
  Clock, AlertTriangle, CheckCircle, TrendingUp,
} from "lucide-react";
import ticketService from "../../services/ticketService";
import accountService from "../../services/accountService";
import "./LecturerOverview.css";
import "../../styles/skeleton.css";

const TODAY_SCHEDULE = [
  { code: "CS101", name: "Intro to Computer Science", time: "09:00 – 11:00", room: "Room A101", type: "Lecture" },
  { code: "CS102", name: "Data Structures",           time: "13:00 – 15:00", room: "Lab 3",     type: "Practical" },
];

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const PRIORITY_LABEL = { 4: "High", 3: "High", 2: "Medium", 1: "Low" };

export default function LecturerOverview() {
  const [profile, setProfile]         = useState(null);
  const [tickets, setTickets]         = useState([]);
  const [dismissed, setDismissed]     = useState([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    Promise.all([
      accountService.getCurrentUser(),
      ticketService.getAssignedTickets(),
    ])
      .then(([user, tix]) => {
        setProfile(user);
        setTickets(tix);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const openTickets   = tickets.filter((t) => t.status === "OPEN");
  const uniqueStudents = [...new Set(tickets.map((t) => t.createdBy).filter(Boolean))].length;

  const urgentTickets = tickets
    .filter((t) => t.status === "OPEN" && (t.priority >= 3))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .filter((t) => !dismissed.includes(t.id));

  const displayName = profile
    ? `${profile.firstNames ?? ""} ${profile.lastName ?? ""}`.trim() || profile.username
    : "…";

  const statCards = [
    { label: "Open Tickets",  value: loading ? "…" : openTickets.length,   icon: Ticket,   color: "danger",  link: "/lecturer/dashboard/tickets" },
    { label: "Classes Today", value: TODAY_SCHEDULE.length,                 icon: BookOpen, color: "primary", link: "/lecturer/dashboard/timetable" },
    { label: "Announcements", value: 0,                                     icon: Bell,     color: "warning", link: "/lecturer/dashboard/announcements" },
    { label: "My Students",   value: loading ? "…" : uniqueStudents,       icon: Users,    color: "success", link: "/lecturer/dashboard/students" },
  ];

  return (
    <div className="lo-wrapper fade-in">

      <div className="lo-greeting mb-4">
        <h3 className="lo-title">Welcome back, <span className="lo-accent">{displayName}</span> 👋</h3>
        <p className="lo-subtitle">Here's what's happening with your classes today.</p>
      </div>

      <div className="lo-stat-grid mb-4">
        {statCards.map(({ label, value, icon: Icon, color, link }) => (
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
          {loading ? (
            <div className="lo-empty"><p>Loading…</p></div>
          ) : urgentTickets.length === 0 ? (
            <div className="lo-empty">
              <CheckCircle size={28} className="text-success mb-2" />
              <p>All urgent tickets resolved!</p>
            </div>
          ) : (
            <ul className="lo-ticket-list">
              {urgentTickets.map((t) => (
                <li key={t.id} className="lo-ticket-item">
                  <div className="lo-ticket-avatar">{(t.createdBy ?? "?").charAt(0)}</div>
                  <div className="lo-ticket-body">
                    <span className="lo-ticket-subject">{t.subject}</span>
                    <span className="lo-ticket-meta">{t.createdBy} · {timeAgo(t.createdAt)}</span>
                  </div>
                  <span className={`lo-priority lo-priority-${(PRIORITY_LABEL[t.priority] ?? "medium").toLowerCase()}`}>
                    {PRIORITY_LABEL[t.priority] ?? "Medium"}
                  </span>
                  <button className="lo-dismiss-btn" onClick={() => setDismissed((prev) => [...prev, t.id])} title="Dismiss">✕</button>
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
