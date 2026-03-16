import React, { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import useSessionCheck from "../../hooks/useSessionCheck";
import "./student-dashboard.css";

function StudentDashboard() {
  useSessionCheck();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [currentTime, setCurrentTime] = useState(new Date());
  const profileRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Close profile modal on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [profileOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const user = {
    name: "John Doe",
    role: "Student",
    faculty: "Faculty of Engineering",
    studentId: "STU-2024-0042",
    avatar: "👨‍🎓"
  };

  const navigationItems = [
    { path: "", label: "Dashboard", icon: "▣", end: true },
    { path: "create-ticket", label: "Create Ticket", icon: "＋" },
    { path: "my-tickets", label: "My Tickets", icon: "≡" },
    { path: "notifications", label: "Notifications", icon: "◎", badge: unreadCount },
    { path: "knowledge-base", label: "Knowledge Base", icon: "◈" },
  ];

  const accountItems = [
    { path: "profile", label: "Profile", icon: "○" },
    { path: "settings", label: "Settings", icon: "◎" },
  ];

  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="student-dashboard-wrapper">
      {/* ── TOP NAVBAR ── */}
      <nav className="student-topnav">
        <div className="nav-left">
          {/* Mobile burger */}
          <button
            className={`burger-btn ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Logo */}
          <NavLink to="/student/dashboard" className="nav-logo">
            <div className="nav-logo-icon">🎓</div>
            <span className="nav-logo-text">Smart<span>Desk</span></span>
          </NavLink>

          {/* Date */}
          <span className="nav-date">{formattedDate}</span>
        </div>

        <div className="nav-right">
          {/* Notification Bell */}
          <NavLink to="notifications" className="nav-notif-btn" title="Notifications">
            🔔
            {unreadCount > 0 && <span className="notif-dot" />}
          </NavLink>

          {/* Profile Button */}
          <div ref={profileRef} style={{ position: 'relative' }}>
            <button
              className={`nav-profile-btn ${profileOpen ? 'open' : ''}`}
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="Profile menu"
            >
              <div className="nav-avatar">{user.avatar}</div>
              <span className="nav-profile-name">{user.name.split(' ')[0]}</span>
              <span className="nav-chevron">▼</span>
            </button>

            {/* Profile Modal */}
            {profileOpen && (
              <>
                <div className="profile-modal-overlay" onClick={() => setProfileOpen(false)} />
                <div className="profile-modal">
                  {/* Modal Header */}
                  <div className="profile-modal-header">
                    <div className="profile-modal-avatar">{user.avatar}</div>
                    <div className="profile-modal-info">
                      <h4>{user.name}</h4>
                      <p>{user.faculty}</p>
                      <span className="profile-modal-badge">{user.studentId}</span>
                    </div>
                  </div>

                  {/* Modal Body */}
                  <div className="profile-modal-body">
                    <NavLink
                      to="profile"
                      className="profile-modal-link"
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className="pm-icon">👤</span>
                      View Profile
                    </NavLink>
                    <NavLink
                      to="settings"
                      className="profile-modal-link"
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className="pm-icon">⚙️</span>
                      Settings
                    </NavLink>
                    <NavLink
                      to="notifications"
                      className="profile-modal-link"
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className="pm-icon">🔔</span>
                      Notifications
                      {unreadCount > 0 && (
                        <span style={{
                          marginLeft: 'auto',
                          background: 'var(--tt-accent)',
                          color: 'var(--tt-dark)',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '0.1rem 0.45rem',
                          borderRadius: '20px'
                        }}>{unreadCount}</span>
                      )}
                    </NavLink>

                    <div className="profile-modal-divider" />

                    <button className="profile-modal-link logout" onClick={handleLogout}>
                      <span className="pm-icon">🚪</span>
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── LAYOUT ── */}
      <div className="student-dashboard-layout">
        {/* ── SIDEBAR ── */}
        <aside className={`student-sidebar ${menuOpen ? "open" : ""}`}>
          {/* User card */}
          <div className="sidebar-user-card">
            <div className="sidebar-user-avatar">{user.avatar}</div>
            <div className="sidebar-user-info">
              <h5>{user.name}</h5>
              <span>{user.role} · Engineering</span>
            </div>
          </div>

          {/* Main nav */}
          <nav className="sidebar-nav">
            <span className="sidebar-section-label">Main</span>
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                end={item.end || false}
                to={item.path}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `student-side-link ${isActive ? "active" : ""}`
                }
              >
                <span className="link-icon">{item.icon}</span>
                <span className="link-label">{item.label}</span>
                {item.badge > 0 && (
                  <span className="badge">{item.badge}</span>
                )}
              </NavLink>
            ))}

            <span className="sidebar-section-label" style={{ marginTop: '0.5rem' }}>Account</span>
            {accountItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `student-side-link ${isActive ? "active" : ""}`
                }
              >
                <span className="link-icon">{item.icon}</span>
                <span className="link-label">{item.label}</span>
              </NavLink>
            ))}

            <button onClick={handleLogout} className="student-side-link logout-btn">
              <span className="link-icon">🚪</span>
              <span className="link-label">Sign Out</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <p>SmartDesk v1.0 · Student Portal</p>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {menuOpen && (
          <div className="sidebar-overlay" onClick={closeMenu} />
        )}

        {/* ── CONTENT ── */}
        <main className="student-dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;