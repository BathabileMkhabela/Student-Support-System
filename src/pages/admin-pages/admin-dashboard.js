import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Ticket, Users, Settings, BookOpen } from "lucide-react";
import useSessionCheck from "../../hooks/useSessionCheck";
import NavBar from "../../components/NavBar";
import "./admin-dashboard.css";

const NAV = [
  { to: "",        end: true,  icon: LayoutDashboard, label: "Overview"  },
  { to: "tickets",             icon: Ticket,          label: "Tickets"        },
  { to: "users",               icon: Users,           label: "Users"          },
  { to: "knowledge-base",      icon: BookOpen,        label: "Knowledge Base" },
  { to: "settings",            icon: Settings,        label: "Settings"       },
];

function AdminDashboard() {
  useSessionCheck();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <NavBar />

      <div className="container-fluid mt-5 pt-4 admin-dashboard-wrapper">
        <div className="dashboard-header">
          <h2 className="heading-accent dashboard-title">Admin Dashboard</h2>
          <button
            className="burger-btn candy-box"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {Array.from({ length: 9 }).map((_, i) => <span key={i} />)}
          </button>
        </div>

        <div className="admin-dashboard-layout">
          <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
            {NAV.map(({ to, end, icon: Icon, label }) => (
              <NavLink
                key={label}
                end={end}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `admin-side-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={16} className="admin-side-icon" />
                {label}
              </NavLink>
            ))}
          </aside>

          {menuOpen && (
            <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />
          )}

          <main className="admin-dashboard-content">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;
