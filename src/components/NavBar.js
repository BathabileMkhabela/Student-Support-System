import React, { useState, useEffect, useCallback } from "react";
import { NavLink } from "react-router-dom";
import AccountAvatar from "./AccountAvatar";

function NavBar() {
  const getRoles = () => {
    try {
      const rolesStr = localStorage.getItem("rolesName");
      if (!rolesStr) return null;
      return JSON.parse(rolesStr); // ["ADMIN","TUTOR","STUDENT"]
    } catch {
      return null;
    }
  };

  const getUsername = () => localStorage.getItem("username") || null;

  const checkAuth = useCallback(() => {
    const username = getUsername();
    const roles = getRoles();
    return username && roles;
  }, []);

  const [isLoggedIn, setIsLoggedIn] = useState(checkAuth());
  const [dashboardLink, setDashboardLink] = useState(null);

  useEffect(() => {
    const handleAuthChange = () => {
      const auth = checkAuth();
      setIsLoggedIn(!!auth);

      if (auth) {
        const roles = getRoles();
        if (roles?.includes("ADMIN")) setDashboardLink("/admin/dashboard");
        else if (roles?.includes("LECTURER")) setDashboardLink("/lecturer/dashboard");
        else if (roles?.includes("STUDENT")) setDashboardLink("/student/dashboard");
        else if (roles?.includes("MASTER_ADMIN")) setDashboardLink("/master-admin/dashboard");
        else setDashboardLink(null);
      } else {
        setDashboardLink(null);
      }
    };

    window.addEventListener("authChange", handleAuthChange);
    handleAuthChange();

    return () => {
      window.removeEventListener("authChange", handleAuthChange);
    };
  }, [checkAuth]);

  /* ============================
     FIX: Close offcanvas + restore scroll
  ============================ */
  const closeOffcanvas = () => {
    const offcanvasEl = document.getElementById("offcanvasDarkNavbar");

    if (!offcanvasEl) return;

    // 1. Blur the currently focused element (VERY IMPORTANT)
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // 2. Use Bootstrap API to close offcanvas correctly
    const bootstrap = window.bootstrap;
    if (bootstrap) {
      const instance =
        bootstrap.Offcanvas.getInstance(offcanvasEl) ||
        new bootstrap.Offcanvas(offcanvasEl);

      instance.hide();
    }

    // 3. Restore scroll safely
    document.body.style.overflow = "";
  };


  // Safety cleanup on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <nav className="navbar navbar-expand-lg" style={{ backgroundColor: "#14213d" }}>
      <div className="container-fluid">

        {/* Toggle button */}
        <button
          className="navbar-toggler text-white"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#offcanvasDarkNavbar"
          aria-controls="offcanvasDarkNavbar"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Brand */}
        <NavLink className="navbar-brand fw-bold d-flex align-items-center" to="/">
          <img
            src="/logo/SSHD_logo.png"
            alt="Start Student Help Desk Logo"
            style={{ height: "40px", marginRight: "8px" }}
          />
          <span style={{ color: "#fca311" }}>SSHD</span>
        </NavLink>

        {/* Offcanvas */}
        <div
          className="offcanvas offcanvas-end"
          style={{ backgroundColor: "#14213d", color: "#ffffff" }}
          tabIndex="-1"
          id="offcanvasDarkNavbar"
          aria-labelledby="offcanvasDarkNavbarLabel"
        >
          <div
            className="offcanvas-header border-bottom"
            style={{ borderColor: "#e5e5e5" }}
          >
            <NavLink
              className="btn p-0 d-flex align-items-center"
              to="/"
              onClick={closeOffcanvas}
            >
              <img
                src="/logo/SSHD_logo.png"
                alt="Smart Student Help Desk Logo"
                style={{ height: "32px", marginRight: "6px" }}
              />
              <h5
                className="offcanvas-title fw-bold"
                id="offcanvasDarkNavbarLabel"
                style={{ color: "#fca311" }}
              >
                SSHD
              </h5>
            </NavLink>

            <button
              type="button"
              className="btn-close btn-close-white"
              data-bs-dismiss="offcanvas"
              aria-label="Close"
            />
          </div>

          <div className="offcanvas-body">
            <ul className="navbar-nav justify-content-end flex-grow-1 pe-3">

              <li className="nav-item">
                <NavLink
                  to="/"
                  onClick={closeOffcanvas}
                  className={({ isActive }) =>
                    `nav-link fw-semibold ${isActive ? "active" : ""}`
                  }
                  style={({ isActive }) => ({
                    color: isActive ? "#fca311" : "#ffffff",
                  })}
                >
                  Home
                </NavLink>
              </li>

              {dashboardLink && (
                <li className="nav-item">
                  <NavLink
                    to={dashboardLink}
                    onClick={closeOffcanvas}
                    className={({ isActive }) =>
                      `nav-link fw-semibold ${isActive ? "active" : ""}`
                    }
                    style={({ isActive }) => ({
                      color: isActive ? "#fca311" : "#ffffff",
                    })}
                  >
                    Dashboard
                  </NavLink>
                </li>
              )}

            </ul>
          </div>
        </div>

        {/* Account avatar */}
        {isLoggedIn && (
          <NavLink
            to="/account"
            className="btn ms-auto me-2 p-0 d-flex align-items-center justify-content-center"
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              overflow: "hidden",
              border: "1px solid #fca311",
            }}
            title="Account settings"
          >
            <AccountAvatar size={40} />
          </NavLink>
        )}

        {/* Auth button */}
        {isLoggedIn ? (
          <NavLink
            className="btn ms-auto fw-semibold"
            style={{ borderColor: "#fca311", color: "#fca311" }}
            to="/logout"
          >
            Logout
          </NavLink>
        ) : (
          <NavLink
            className="btn ms-auto fw-semibold"
            style={{ borderColor: "#fca311", color: "#fca311" }}
            to="/login"
          >
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
