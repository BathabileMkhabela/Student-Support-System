import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import api from "../../utilities/axiosConfig";
import "./master-overview.css";

function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div className={`mo-stat-card ${accent ? "accent" : ""}`}>
      <div className="mo-stat-icon">{icon}</div>
      <div className="mo-stat-body">
        <div className="mo-stat-value">{value ?? <span className="mo-skeleton-val" />}</div>
        <div className="mo-stat-label">{label}</div>
        {sub && <div className="mo-stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

export default function MasterOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
      try {
        const res = await api.get("/api/master/stats");
        if (!mounted) return;
        setStats(res.data);
      } catch (e) {
        if (!mounted) return;
        // Use placeholder data when API isn't ready
        setStats({
          totalUniversities: 0,
          totalFaculties: 0,
          totalDepartments: 0,
          totalAdmins: 0,
          totalLecturers: 0,
          systemHealth: "Online",
        });
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchStats();
    return () => (mounted = false);
  }, []);

  const healthColor = stats?.systemHealth === "Online" ? "#10b981" : "#ef4444";

  return (
    <div className="master-overview">
      <div className="mo-page-header">
        <div>
          <h1 className="mo-page-title">Organization Overview</h1>
          <p className="mo-page-sub">Manage universities, faculties, departments, and staff</p>
        </div>
        <div className="mo-health-pill" style={{ borderColor: healthColor, color: healthColor }}>
          <span className="mo-health-dot" style={{ background: healthColor }} />
          System {stats?.systemHealth || "Online"}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mo-stats-grid">
        <StatCard
          icon={<UniversityIcon />}
          label="Universities"
          value={loading ? null : stats?.totalUniversities}
          sub="Partner institutions"
          accent
        />
        <StatCard
          icon={<FacultyIcon />}
          label="Faculties"
          value={loading ? null : stats?.totalFaculties}
          sub="Across all universities"
        />
        <StatCard
          icon={<DepartmentIcon />}
          label="Departments"
          value={loading ? null : stats?.totalDepartments}
          sub="Academic units"
        />
        <StatCard
          icon={<AdminIcon />}
          label="Department Admins"
          value={loading ? null : stats?.totalAdmins}
          sub="Managing departments"
        />
        <StatCard
          icon={<LecturerIcon />}
          label="Lecturers"
          value={loading ? null : stats?.totalLecturers}
          sub="Teaching staff"
        />
      </div>

      {/* Quick Actions */}
      <div className="mo-bottom-row">
        <div className="mo-card mo-quick-actions-card">
          <h3 className="mo-card-title">Quick Setup Guide</h3>
          <div className="mo-steps">
            <div className="mo-step">
              <div className="mo-step-number">1</div>
              <div className="mo-step-content">
                <h4>Add Universities</h4>
                <p>Start by adding your partner universities</p>
                <NavLink to="/master-admin/dashboard/universities" className="mo-step-link">
                  Add University →
                </NavLink>
              </div>
            </div>
            <div className="mo-step">
              <div className="mo-step-number">2</div>
              <div className="mo-step-content">
                <h4>Create Faculties</h4>
                <p>Add faculties under each university</p>
                <NavLink to="/master-admin/dashboard/faculties" className="mo-step-link">
                  Add Faculty →
                </NavLink>
              </div>
            </div>
            <div className="mo-step">
              <div className="mo-step-number">3</div>
              <div className="mo-step-content">
                <h4>Set Up Departments</h4>
                <p>Create departments within faculties</p>
                <NavLink to="/master-admin/dashboard/departments" className="mo-step-link">
                  Add Department →
                </NavLink>
              </div>
            </div>
            <div className="mo-step">
              <div className="mo-step-number">4</div>
              <div className="mo-step-content">
                <h4>Assign Staff</h4>
                <p>Add department admins and lecturers</p>
                <NavLink to="/master-admin/dashboard/admins" className="mo-step-link">
                  Manage Staff →
                </NavLink>
              </div>
            </div>
          </div>
        </div>

        <div className="mo-card mo-info-card">
          <h3 className="mo-card-title">System Information</h3>
          <div className="mo-info-list">
            <div className="mo-info-item">
              <span className="mo-info-label">Platform</span>
              <span className="mo-info-value">SmartDesk v1.0</span>
            </div>
            <div className="mo-info-item">
              <span className="mo-info-label">Role</span>
              <span className="mo-info-value">Master Administrator</span>
            </div>
            <div className="mo-info-item">
              <span className="mo-info-label">Permissions</span>
              <span className="mo-info-value">Full system access</span>
            </div>
            <div className="mo-info-item">
              <span className="mo-info-label">Data Scope</span>
              <span className="mo-info-value">All universities</span>
            </div>
          </div>

          <div className="mo-tips-divider" />

          <h4 className="mo-tips-subtitle">Quick Tips</h4>
          <ul className="mo-tips-list">
            <li>Create universities before adding faculties</li>
            <li>Faculties must belong to a university</li>
            <li>Departments are created under faculties</li>
            <li>Each department needs at least one admin</li>
            <li>Lecturers can be assigned to multiple departments</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// Icons
const UniversityIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
  </svg>
);
const FacultyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 12h8"/><path d="M12 6v12"/>
  </svg>
);
const DepartmentIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="2" y="7" width="20" height="15" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    <line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/>
  </svg>
);
const AdminIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const LecturerIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);