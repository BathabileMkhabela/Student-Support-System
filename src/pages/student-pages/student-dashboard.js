import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import useSessionCheck from "../../hooks/useSessionCheck";
import NavBar from "../../components/NavBar";
import "./student-dashboard.css";

function StudentDashboard() {
  useSessionCheck();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <NavBar />

      <div className="container-fluid mt-5 pt-4 student-dashboard-wrapper">
        {/* Header */}
        <div className="dashboard-header">
          <h2 className="heading-accent dashboard-title">
            Student Dashboard
          </h2>

          {/* Burger Button (MD & below) */}
          <button
            className="burger-btn candy-box"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </button>

        </div>

        <div className="student-dashboard-layout">
          {/* Sidebar */}
          <aside className={`student-sidebar ${menuOpen ? "open" : ""}`}>
            <NavLink
              end
              to=""
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `student-side-link ${isActive ? "active" : ""}`
              }
            >
              Overview
            </NavLink>
          </aside>

          {/* Overlay (mobile only) */}
          {menuOpen && (
            <div
              className="sidebar-overlay"
              onClick={() => setMenuOpen(false)}
            />
          )}

          {/* Content */}
          <main className="student-dashboard-content">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export default StudentDashboard;
