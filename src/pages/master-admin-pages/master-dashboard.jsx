import React, { useState, useEffect, useRef } from "react";
import { NavLink, Outlet } from "react-router-dom";
import useSessionCheck from "../../hooks/useSessionCheck";
import MasterNavBar from "../../components/common/master-navbar";
import "./master-dashboard.css";

function MasterDashboard() {
  useSessionCheck();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { to: "", end: true, icon: "▣", label: "Dashboard" },
    { to: "departments", icon: "◈", label: "Departments" },
    { to: "add-admin", icon: "＋", label: "Add Admin" },
    { to: "admins", icon: "≡", label: "All Admins" },
  ];

  const formatDate = () => {
    return currentTime.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      <MasterNavBar />

      <div className="master-dashboard-wrapper">
        <div className="master-dashboard-layout">
          {/* ── Sidebar ── */}
          <aside className={`master-sidebar ${menuOpen ? "open" : ""}`}>
            {/* User card */}
            <div className="sidebar-user-card">
              <div className="sidebar-user-avatar">MA</div>
              <div className="sidebar-user-info">
                <h5>Master Admin</h5>
                <span>Master Administrator</span>
              </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
              <span className="sidebar-section-label">Main</span>
              {navLinks.map(({ to, end, icon, label }) => (
                <NavLink
                  key={to}
                  end={end}
                  to={to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `master-side-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="link-icon">{icon}</span>
                  <span className="link-label">{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Sidebar footer */}
            <div className="sidebar-footer">
              <p>SmartDesk v1.0 · Master Portal</p>
            </div>
          </aside>

          {/* Mobile Overlay */}
          {menuOpen && <div className="sidebar-overlay" onClick={closeMenu} />}

          {/* ── Burger Button (mobile) ── */}
          <button
            className={`burger-btn ${menuOpen ? "active" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* ── Content ── */}
          <main className="master-dashboard-content">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export default MasterDashboard;