import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import useSessionCheck from "../../hooks/useSessionCheck";
import NavBar from "../../components/NavBar";
import "./lecturer-dashboard.css";

function LecturerDashboard() {
  useSessionCheck();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <NavBar />

      <div className="container-fluid mt-5 pt-4 tutor-dashboard-wrapper">
        {/* Header */}
        <div className="dashboard-header">
          <h2 className="heading-accent dashboard-title">
            Lecturer Dashboard
          </h2>

          {/* Candy Box Menu Button */}
          <button
            className="burger-btn candy-box"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i}></span>
            ))}
          </button>
        </div>

        <div className="tutor-dashboard-layout">
          {/* Sidebar */}
          <aside className={`tutor-sidebar ${menuOpen ? "open" : ""}`}>
            <NavLink end to="" onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `tutor-side-link ${isActive ? "active" : ""}`
              }>
              Overview
            </NavLink>
          </aside>

          {/* Overlay */}
          {menuOpen && (
            <div
              className="sidebar-overlay"
              onClick={() => setMenuOpen(false)}
            />
          )}

          {/* Content */}
          <main className="tutor-dashboard-content">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export default LecturerDashboard;
