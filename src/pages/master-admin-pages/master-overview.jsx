import React, { useEffect, useState } from "react";
import api from "../../utilities/axiosConfig";
import "./master-overview.css";

// ── Mini stat card ──────────────────────────────────────────────────────────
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

// ── Recent activity row ────────────────────────────────────────────────────
function ActivityRow({ action, actor, target, time, type }) {
  const typeColors = { department: "#fca311", admin: "#3b82f6", ticket: "#10b981", user: "#a78bfa" };
  return (
    <div className="mo-activity-row">
      <div className="mo-activity-dot" style={{ background: typeColors[type] || "#fca311" }} />
      <div className="mo-activity-body">
        <span className="mo-activity-actor">{actor}</span>{" "}
        <span className="mo-activity-action">{action}</span>{" "}
        {target && <span className="mo-activity-target">"{target}"</span>}
      </div>
      <div className="mo-activity-time">{time}</div>
    </div>
  );
}

export default function MasterOverview() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchAll = async () => {
      try {
        const [sRes, aRes] = await Promise.all([
          api.get("/api/master/stats"),
          api.get("/api/master/activity"),
        ]);
        if (!mounted) return;
        setStats(sRes.data);
        setActivity(aRes.data || []);
      } catch (e) {
        // Use placeholder data when API isn't ready yet
        if (!mounted) return;
        setStats({
          totalDepartments: 0,
          totalAdmins: 0,
          totalLecturers: 0,
          totalStudents: 0,
          openTickets: 0,
          resolvedTickets: 0,
          avgResolutionHours: 0,
          systemHealth: "Online",
        });
        setActivity([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchAll();
    return () => (mounted = false);
  }, []);

  const healthColor = stats?.systemHealth === "Online" ? "#10b981" : "#ef4444";

  return (
    <div className="master-overview">
      {/* ── Page header ── */}
      <div className="mo-page-header">
        <div>
          <h1 className="mo-page-title">System Overview</h1>
          <p className="mo-page-sub">Real-time snapshot of SmartDesk across all departments</p>
        </div>
        <div className="mo-health-pill" style={{ borderColor: healthColor, color: healthColor }}>
          <span className="mo-health-dot" style={{ background: healthColor }} />
          System {stats?.systemHealth || "Online"}
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="mo-stats-grid">
        <StatCard
          icon={<DeptIcon />}
          label="Departments"
          value={loading ? null : stats?.totalDepartments}
          sub="Active departments"
          accent
        />
        <StatCard
          icon={<AdminIcon />}
          label="Admins"
          value={loading ? null : stats?.totalAdmins}
          sub="Across all departments"
        />
        <StatCard
          icon={<LecturerIcon />}
          label="Lecturers"
          value={loading ? null : stats?.totalLecturers}
          sub="Registered staff"
        />
        <StatCard
          icon={<StudentIcon />}
          label="Students"
          value={loading ? null : stats?.totalStudents}
          sub="Registered students"
        />
        <StatCard
          icon={<TicketOpenIcon />}
          label="Open Tickets"
          value={loading ? null : stats?.openTickets}
          sub="Awaiting resolution"
        />
        <StatCard
          icon={<TicketDoneIcon />}
          label="Resolved Tickets"
          value={loading ? null : stats?.resolvedTickets}
          sub="All time"
        />
        <StatCard
          icon={<ClockIcon />}
          label="Avg Resolution"
          value={loading ? null : `${stats?.avgResolutionHours ?? 0}h`}
          sub="Average hours to resolve"
        />
      </div>

      {/* ── Bottom row ── */}
      <div className="mo-bottom-row">
        {/* Recent Activity */}
        <div className="mo-card mo-activity-card">
          <h3 className="mo-card-title">Recent Activity</h3>
          {loading ? (
            <div className="mo-loading-rows">
              {[1, 2, 3, 4].map(i => <div key={i} className="mo-skeleton-row" />)}
            </div>
          ) : activity.length === 0 ? (
            <div className="mo-empty">No recent activity.</div>
          ) : (
            activity.slice(0, 10).map((a, i) => (
              <ActivityRow key={i} {...a} />
            ))
          )}
        </div>

        {/* Quick tips panel */}
        <div className="mo-card mo-tips-card">
          <h3 className="mo-card-title">Quick Actions</h3>
          <div className="mo-quick-links">
            <QuickLink href="/master-admin/dashboard/departments" icon={<DeptIcon />} label="Manage Departments" />
            <QuickLink href="/master-admin/dashboard/add-admin" icon={<AdminIcon />} label="Add Department Admin" />
            <QuickLink href="/master-admin/dashboard/admins" icon={<ListIcon />} label="View All Admins" />
          </div>

          <div className="mo-tips-divider" />
          <h4 className="mo-tips-subtitle">Getting Started</h4>
          <ol className="mo-tips-list">
            <li>Create your university <strong>departments</strong> first.</li>
            <li>Assign an <strong>admin</strong> to each department.</li>
            <li>Admins can then add <strong>lecturers</strong> and manage tickets.</li>
            <li>Students register and submit tickets to their department.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// ── Quick link button ───────────────────────────────────────────────────────
function QuickLink({ href, icon, label }) {
  return (
    <a href={href} className="mo-quick-link">
      <span className="mo-quick-icon">{icon}</span>
      <span>{label}</span>
      <span className="mo-quick-arrow">→</span>
    </a>
  );
}

// ── SVG Icons ───────────────────────────────────────────────────────────────
const DeptIcon = () => (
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
const StudentIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
  </svg>
);
const TicketOpenIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 1 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 1 0-4V7a2 2 0 0 0-2-2H5z"/>
  </svg>
);
const TicketDoneIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const ListIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="1" fill="currentColor"/>
    <circle cx="3" cy="12" r="1" fill="currentColor"/><circle cx="3" cy="18" r="1" fill="currentColor"/>
  </svg>
);