import React, { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import useSessionCheck from "../../hooks/useSessionCheck";
import { useAccount } from "../../hooks/useAccount";
import { useNotifications } from "../../hooks/useNotifications";
import accountService from "../../services/accountService";
import { authService } from "../../utilities/authService"; // Import authService
import "./student-dashboard.css";

function StudentDashboard() {
  useSessionCheck();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const profileRef = useRef(null);

  // Use our custom hooks
  const { profile, loading: profileLoading } = useAccount();
  const { unreadCount, refresh: refreshNotifications } = useNotifications();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // NOTE: refreshNotifications() is intentionally NOT called here.
  // useNotifications already fetches on its own mount via its internal useEffect.
  // Calling it again here was causing a double-fetch and contributing to
  // the "Maximum update depth exceeded" loop in older versions of the hook.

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

  const handleLogout = async () => {
    try {
      // Use the existing authService logout method
      await authService.logout();
      // The authService.logout already does window.location.assign("/login")
      // So we don't need navigate here
    } catch (error) {
      console.error("Logout failed:", error);
      // Fallback if authService fails
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("username");
      localStorage.removeItem("rolesName");
      localStorage.removeItem("results");
      sessionStorage.clear();
      window.location.assign("/login");
    }
  };

  // Format user data for display
  const getUserDisplay = () => {
    if (!profile) {
      return {
        name: "Loading...",
        firstName: "Loading",
        role: "Student",
        faculty: "Loading...",
        studentId: "Loading...",
        initials: "?",
        email: "",
        hasProfileImage: false,
      };
    }

    const firstName = profile.firstNames?.split(" ")[0] || "User";
    const lastName = profile.lastName || "";
    const fullName =
      `${profile.firstNames || ""} ${profile.lastName || ""}`.trim() ||
      "Student";

    // Get initials for avatar fallback
    const initials =
      (profile.firstNames?.charAt(0) || "") +
      (profile.lastName?.charAt(0) || "");

    return {
      name: fullName,
      firstName: firstName,
      lastName: lastName,
      role: profile.roles?.includes("STUDENT") ? "Student" : "User",
      faculty: "Faculty of Engineering", // This could come from a student profile endpoint
      studentId: profile.username || "STU-0000",
      initials: initials || "U",
      email: profile.email,
      hasProfileImage: profile.hasProfileImage,
    };
  };

  const displayUser = getUserDisplay();

  const navigationItems = [
    { path: "", label: "Dashboard", icon: "▣", end: true },
    { path: "create-ticket", label: "Create Ticket", icon: "＋" },
    { path: "my-tickets", label: "My Tickets", icon: "≡" },
    {
      path: "notifications",
      label: "Notifications",
      icon: "◎",
      badge: unreadCount,
    },
    { path: "knowledge-base", label: "Knowledge Base", icon: "◈" },
  ];

  const accountItems = [
    { path: "profile", label: "Profile", icon: "○" },
    { path: "settings", label: "Settings", icon: "◎" },
  ];

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Get profile image URL using the service
  const profileImageUrl = profile?.hasProfileImage
    ? accountService.getProfileImageUrl()
    : null;

  return (
    <div className="student-dashboard-wrapper">
      {/* ── TOP NAVBAR ── */}
      <nav className="student-topnav">
        <div className="nav-left">
          {/* Mobile burger */}
          <button
            className={`burger-btn ${menuOpen ? "active" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Logo - FIXED: Now links to homepage (/) instead of dashboard */}
          <NavLink to="/" className="nav-logo">
            <img
              src="/logo/SSHD_logo.png"
              alt="Smart Student Help Desk"
              className="nav-logo-img"
            />
            <span className="nav-logo-text">
              <span>SSHD</span>
            </span>
          </NavLink>

          {/* Date */}
          <span className="nav-date">{formattedDate}</span>
        </div>

        <div className="nav-right">
          {/* Notification Bell */}
          <NavLink
            to="notifications"
            className="nav-notif-btn"
            title="Notifications"
          >
            🔔
            {unreadCount > 0 && <span className="notif-dot" />}
          </NavLink>

          {/* Profile Button */}
          <div ref={profileRef} style={{ position: "relative" }}>
            <button
              className={`nav-profile-btn ${profileOpen ? "open" : ""}`}
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="Profile menu"
              disabled={profileLoading}
            >
              <div className="nav-avatar">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt={displayUser.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.parentElement.innerHTML = displayUser.initials;
                    }}
                  />
                ) : (
                  displayUser.initials
                )}
              </div>
              <span className="nav-profile-name">{displayUser.firstName}</span>
              <span className="nav-chevron">▼</span>
            </button>

            {/* Profile Modal */}
            {profileOpen && (
              <>
                <div
                  className="profile-modal-overlay"
                  onClick={() => setProfileOpen(false)}
                />
                <div className="profile-modal">
                  {/* Modal Header */}
                  <div className="profile-modal-header">
                    <div className="profile-modal-avatar">
                      {profileImageUrl ? (
                        <img
                          src={profileImageUrl}
                          alt={displayUser.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: "14px",
                            objectFit: "cover",
                          }}
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.parentElement.innerHTML =
                              displayUser.initials;
                          }}
                        />
                      ) : (
                        displayUser.initials
                      )}
                    </div>
                    <div className="profile-modal-info">
                      <h4>{displayUser.name}</h4>
                      <p>{displayUser.faculty}</p>
                      <span className="profile-modal-badge">
                        {displayUser.studentId}
                      </span>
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
                        <span
                          style={{
                            marginLeft: "auto",
                            background: "var(--tt-accent)",
                            color: "var(--tt-dark)",
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            padding: "0.1rem 0.45rem",
                            borderRadius: "20px",
                          }}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>

                    <div className="profile-modal-divider" />

                    <button
                      className="profile-modal-link logout"
                      onClick={handleLogout}
                    >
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
            <div className="sidebar-user-avatar">
              {profileImageUrl ? (
                <img
                  src={profileImageUrl}
                  alt={displayUser.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "10px",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.parentElement.innerHTML = displayUser.initials;
                  }}
                />
              ) : (
                displayUser.initials
              )}
            </div>
            <div className="sidebar-user-info">
              <h5>{displayUser.name}</h5>
              <span>{displayUser.role} · Engineering</span>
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
                {item.badge > 0 && <span className="badge">{item.badge}</span>}
              </NavLink>
            ))}

            <span
              className="sidebar-section-label"
              style={{ marginTop: "0.5rem" }}
            >
              Account
            </span>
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

            <button
              onClick={handleLogout}
              className="student-side-link logout-btn"
            >
              <span className="link-icon">🚪</span>
              <span className="link-label">Sign Out</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <p>SmartDesk v1.0 · Student Portal</p>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {menuOpen && <div className="sidebar-overlay" onClick={closeMenu} />}

        {/* ── CONTENT ── */}
        <main className="student-dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;