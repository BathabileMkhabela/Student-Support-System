import React, { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../../utilities/axiosConfig";
import "./master-navbar.css";

function MasterNavBar() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(localStorage.getItem("username") || "Master Admin");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifDropdown(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Listen for auth changes
  useEffect(() => {
    const sync = () => setUsername(localStorage.getItem("username") || "Master Admin");
    window.addEventListener("authChange", sync);
    return () => window.removeEventListener("authChange", sync);
  }, []);

  // Load avatar
  useEffect(() => {
    const img = new Image();
    img.src = `${process.env.REACT_APP_API_URL}/api/account/profile-image?t=${Date.now()}`;
    img.onload = () => setAvatarSrc(img.src);
    img.onerror = () => setAvatarSrc(null);
  }, []);

  // Load notifications (adjust endpoint as needed)
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const r = await api.get("/api/master/notifications");
        setNotifications(r.data || []);
        setUnreadCount((r.data || []).filter(n => !n.read).length);
      } catch {
        setNotifications([]);
        setUnreadCount(0);
      }
    };
    fetchNotifs();
  }, []);

  const markAllRead = async () => {
    try {
      await api.post("/api/master/notifications/mark-all-read");
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* noop */ }
  };

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout", {});
    } catch { /* noop */ }
    localStorage.removeItem("username");
    localStorage.removeItem("rolesName");
    localStorage.removeItem("results");
    sessionStorage.clear();
    window.dispatchEvent(new Event("authChange"));
    navigate("/login");
  };

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const getUserInitials = () => {
    if (username === "Master Admin") return "MA";
    return username.slice(0, 2).toUpperCase();
  };

  return (
    <nav className="master-topnav">
      <div className="nav-left">
        {/* Logo - matches student dashboard */}
        <NavLink to="/master-admin/dashboard" className="nav-logo">
          <img
            src="/logo/SSHD_logo.png"
            alt="Smart Student Help Desk"
            className="nav-logo-img"
            onError={(e) => { e.target.style.display = "none"; e.target.parentElement.querySelector('.nav-logo-fallback').style.display = "flex"; }}
          />
          <div className="nav-logo-fallback" style={{ display: "none" }}>
            <span className="nav-logo-icon">⚡</span>
          </div>
          <span className="nav-logo-text">
            Smart<span>Desk</span>
          </span>
        </NavLink>

        {/* Date display */}
        <span className="nav-date">{formattedDate}</span>
      </div>

      <div className="nav-right">
        {/* Notifications */}
        <div className="nav-notif-wrap" ref={notifRef}>
          <button
            className="nav-notif-btn"
            onClick={() => { setShowNotifDropdown(p => !p); setShowProfileDropdown(false); }}
            aria-label="Notifications"
          >
            🔔
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>

          {showNotifDropdown && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button className="mark-read-btn" onClick={markAllRead}>Mark all read</button>
                )}
              </div>
              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">No notifications</div>
                ) : (
                  notifications.slice(0, 8).map((n, i) => (
                    <div key={i} className={`notif-item ${n.read ? "" : "unread"}`}>
                      <div className="notif-msg">{n.message}</div>
                      <div className="notif-time">{n.time || ""}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Button */}
        <div className="nav-profile-wrap" ref={profileRef}>
          <button
            className={`nav-profile-btn ${showProfileDropdown ? "open" : ""}`}
            onClick={() => { setShowProfileDropdown(p => !p); setShowNotifDropdown(false); }}
            aria-label="Profile menu"
          >
            <div className="nav-avatar">
              {avatarSrc ? (
                <img src={avatarSrc} alt={username} />
              ) : (
                <span>{getUserInitials()}</span>
              )}
            </div>
            <span className="nav-profile-name">{username.split(" ")[0]}</span>
            <span className="nav-chevron">▼</span>
          </button>

          {showProfileDropdown && (
            <>
              <div className="profile-modal-overlay" onClick={() => setShowProfileDropdown(false)} />
              <div className="profile-modal">
                <div className="profile-modal-header">
                  <div className="profile-modal-avatar">
                    {avatarSrc ? (
                      <img src={avatarSrc} alt={username} />
                    ) : (
                      <span>{getUserInitials()}</span>
                    )}
                  </div>
                  <div className="profile-modal-info">
                    <h4>{username}</h4>
                    <p>Master Administrator</p>
                    <span className="profile-modal-badge">MASTER_ADMIN</span>
                  </div>
                </div>
                <div className="profile-modal-body">
                  <NavLink to="/account" className="profile-modal-link" onClick={() => setShowProfileDropdown(false)}>
                    <span className="pm-icon">👤</span>
                    Account Settings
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
  );
}

export default MasterNavBar;