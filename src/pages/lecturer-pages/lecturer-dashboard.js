import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import NavBar from "../../components/NavBar";
import {
  LayoutDashboard, Ticket, CalendarDays, Users, Bell, Settings, AlignJustify, X,
} from "lucide-react";
import "./lecturer-dashboard.css";

const NAV_LINKS = [
  { to: "",               label: "Overview",      icon: LayoutDashboard, end: true },
  { to: "tickets",        label: "Manage Tickets",icon: Ticket },
  { to: "timetable",      label: "My Timetable",  icon: CalendarDays },
  { to: "students",       label: "My Students",   icon: Users },
  { to: "announcements",  label: "Announcements", icon: Bell },
  { to: "settings",       label: "Settings",      icon: Settings },
];

function LecturerDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <NavBar />

      <div className="container-fluid mt-5 pt-4 tutor-dashboard-wrapper">
        <div className="dashboard-header">
          <h2 className="heading-accent dashboard-title">Lecturer Dashboard</h2>
          <button
            className="burger-btn candy-box"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} color="#fca311" /> : <AlignJustify size={22} color="#fca311" />}
          </button>
        </div>

        <div className="tutor-dashboard-layout">
          <aside className={`tutor-sidebar ${menuOpen ? "open" : ""}`}>
            {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={label}
                end={end}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `tutor-side-link ${isActive ? "active" : ""}`}
              >
                <Icon size={16} className="me-2 flex-shrink-0" />
                {label}
              </NavLink>
            ))}
          </aside>

          {menuOpen && (
            <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />
          )}

          <main className="tutor-dashboard-content">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export default LecturerDashboard;
