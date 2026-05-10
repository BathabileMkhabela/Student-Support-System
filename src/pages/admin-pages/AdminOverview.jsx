import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Ticket, Users, CheckCircle, Clock, AlertTriangle,
  ChevronRight, TrendingUp, UserCheck,
} from "lucide-react";
import ticketService from "../../services/ticketService";
import accountService from "../../services/accountService";
import api from "../../utilities/axiosConfig";
import "./AdminOverview.css";

const PRIORITY_LABEL = { 4: "High", 3: "High", 2: "Medium", 1: "Low" };

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)    return `${diff}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function assignedName(t) {
  const a = t.assignedTo;
  if (!a) return "Unassigned";
  if (typeof a === "object") return a.name ?? a.username ?? "Staff";
  return a;
}

export default function AdminOverview() {
  const [profile,  setProfile]  = useState(null);
  const [tickets,  setTickets]  = useState([]);
  const [userCount, setUserCount] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [dismissed, setDismissed] = useState([]);

  useEffect(() => {
    Promise.all([
      accountService.getCurrentUser(),
      ticketService.getTickets(),
      api.get("/api/users"),
    ])
      .then(([user, tix, usersRes]) => {
        setProfile(user);
        setTickets(tix);
        setUserCount((usersRes.data ?? []).length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const open       = tickets.filter((t) => t.status === "OPEN").length;
  const inProgress = tickets.filter((t) => t.status === "IN_PROGRESS").length;
  const closed     = tickets.filter((t) => ["CLOSED", "RESOLVED"].includes(t.status)).length;
  const unassigned = tickets.filter((t) => !t.assignedTo).length;

  const urgentTickets = tickets
    .filter((t) => t.status === "OPEN" && t.priority >= 3 && !dismissed.includes(t.id))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentTickets = [...tickets]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const displayName = profile
    ? `${profile.firstNames ?? ""} ${profile.lastName ?? ""}`.trim() || profile.username
    : "…";

  const statCards = [
    { label: "Total Tickets",  value: loading ? "…" : tickets.length,  icon: Ticket,     color: "primary", link: "tickets" },
    { label: "Open",           value: loading ? "…" : open,            icon: AlertTriangle, color: "danger",  link: "tickets" },
    { label: "In Progress",    value: loading ? "…" : inProgress,      icon: Clock,      color: "warning", link: "tickets" },
    { label: "Resolved",       value: loading ? "…" : closed,          icon: CheckCircle,color: "success", link: "tickets" },
    { label: "Total Users",    value: loading ? "…" : (userCount ?? "…"), icon: Users,   color: "info",    link: "users"   },
    { label: "Unassigned",     value: loading ? "…" : unassigned,      icon: UserCheck,  color: "muted",   link: "tickets" },
  ];

  return (
    <div className="ao-wrapper fade-in">
      <div className="ao-greeting mb-4">
        <h3 className="ao-title">Welcome back, <span className="ao-accent">{displayName}</span></h3>
        <p className="ao-subtitle">Here's an overview of all support tickets across the system.</p>
      </div>

      <div className="ao-stat-grid mb-4">
        {statCards.map(({ label, value, icon: Icon, color, link }) => (
          <NavLink key={label} to={link} className="ao-stat-card ao-no-underline">
            <div className={`ao-stat-icon ao-icon-${color}`}><Icon size={22} /></div>
            <div className="ao-stat-info">
              <span className="ao-stat-value">{value}</span>
              <span className="ao-stat-label">{label}</span>
            </div>
            <ChevronRight size={16} className="ao-stat-arrow" />
          </NavLink>
        ))}
      </div>

      <div className="ao-two-col">
        {/* Urgent tickets panel */}
        <div className="ao-panel">
          <div className="ao-panel-header">
            <AlertTriangle size={18} className="text-warning me-2" />
            <span>Urgent Open Tickets</span>
            <NavLink to="tickets" className="ao-view-all ms-auto">View All</NavLink>
          </div>
          {loading ? (
            <div className="ao-empty"><p>Loading…</p></div>
          ) : urgentTickets.length === 0 ? (
            <div className="ao-empty">
              <CheckCircle size={28} className="text-success mb-2" />
              <p>No urgent tickets — all clear!</p>
            </div>
          ) : (
            <ul className="ao-ticket-list">
              {urgentTickets.map((t) => (
                <li key={t.id} className="ao-ticket-item">
                  <div className="ao-ticket-avatar">{(t.createdBy ?? "?").charAt(0)}</div>
                  <div className="ao-ticket-body">
                    <span className="ao-ticket-subject">{t.subject}</span>
                    <span className="ao-ticket-meta">{t.createdBy} · {timeAgo(t.createdAt)}</span>
                  </div>
                  <span className={`ao-priority ao-priority-${(PRIORITY_LABEL[t.priority] ?? "medium").toLowerCase()}`}>
                    {PRIORITY_LABEL[t.priority] ?? "Medium"}
                  </span>
                  <button className="ao-dismiss-btn" onClick={() => setDismissed((p) => [...p, t.id])} title="Dismiss">✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent tickets panel */}
        <div className="ao-panel">
          <div className="ao-panel-header">
            <Clock size={18} className="ao-accent me-2" />
            <span>Recent Tickets</span>
            <NavLink to="tickets" className="ao-view-all ms-auto">View All</NavLink>
          </div>
          {loading ? (
            <div className="ao-empty"><p>Loading…</p></div>
          ) : recentTickets.length === 0 ? (
            <div className="ao-empty"><p>No tickets yet.</p></div>
          ) : (
            <ul className="ao-ticket-list">
              {recentTickets.map((t) => (
                <li key={t.id} className="ao-ticket-item">
                  <div className="ao-ticket-avatar">{(t.createdBy ?? "?").charAt(0)}</div>
                  <div className="ao-ticket-body">
                    <span className="ao-ticket-subject">{t.subject}</span>
                    <span className="ao-ticket-meta">{assignedName(t)} · {timeAgo(t.createdAt)}</span>
                  </div>
                  <span className={`ao-status-pill ao-s-${(t.status ?? "").toLowerCase()}`}>
                    {t.status === "IN_PROGRESS" ? "In Progress" : t.status === "OPEN" ? "Open" : "Closed"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="ao-panel mt-3">
        <div className="ao-panel-header">
          <TrendingUp size={18} className="text-success me-2" />
          <span>Quick Actions</span>
        </div>
        <div className="ao-quick-actions">
          <NavLink to="tickets" className="ao-quick-btn ao-btn-danger">
            <Ticket size={16} className="me-2" /> All Tickets
          </NavLink>
          <NavLink to="users" className="ao-quick-btn ao-btn-primary">
            <Users size={16} className="me-2" /> Manage Users
          </NavLink>
          <NavLink to="settings" className="ao-quick-btn ao-btn-warning">
            <UserCheck size={16} className="me-2" /> Settings
          </NavLink>
        </div>
      </div>
    </div>
  );
}
