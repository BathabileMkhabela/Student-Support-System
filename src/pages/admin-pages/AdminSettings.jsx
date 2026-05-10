import React, { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";
import {
  User, Lock, Briefcase, Save, Camera, Eye, EyeOff, CheckCircle, Building2,
} from "lucide-react";
import accountService from "../../services/accountService";
import "./AdminSettings.css";

const SECTIONS = [
  { id: "profile",  label: "Profile Information", icon: User },
  { id: "staff",    label: "Staff Profile",        icon: Briefcase },
  { id: "security", label: "Password & Security",  icon: Lock },
];

const EMPTY_ACCOUNT = { firstName: "", lastName: "", email: "", phone: "" };

const EMPTY_STAFF = {
  employeeId: "", department: "", position: "", officeLocation: "",
  employmentType: "", officeHours: "", specialization: "",
  supervisorName: "", supervisorEmail: "", joiningDate: "",
  maxTicketsPerDay: 20, isAvailable: true,
};

export default function AdminSettings() {
  const [activeSection, setActiveSection] = useState("profile");

  const [account, setAccount]               = useState(EMPTY_ACCOUNT);
  const [accountLoading, setAccountLoading] = useState(true);
  const [avatarPreview, setAvatarPreview]   = useState(null);
  const [pendingAvatar, setPendingAvatar]   = useState(null);

  const [staff, setStaff]                   = useState(EMPTY_STAFF);
  const [staffLoading, setStaffLoading]     = useState(true);
  const [hasStaffProfile, setHasStaffProfile] = useState(false);

  const [pw, setPw]       = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });

  const [adminMeta, setAdminMeta] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const fileRef             = useRef(null);

  useEffect(() => {
    accountService.getAdminMeta()
      .then((meta) => setAdminMeta(meta))
      .catch(() => {});

    accountService.getCurrentUser()
      .then((u) => {
        setAccount({
          firstName: u.firstNames     ?? "",
          lastName:  u.lastName       ?? "",
          email:     u.email          ?? "",
          phone:     u.contactNumber  ?? "",
        });
        if (u.hasProfileImage) setAvatarPreview(accountService.getProfileImageUrl());
      })
      .catch(() => toast.error("Failed to load account info."))
      .finally(() => setAccountLoading(false));

    accountService.getStaffProfile()
      .then((p) => {
        if (p) {
          setHasStaffProfile(true);
          setStaff({
            employeeId:      p.employeeId      ?? "",
            department:      p.department      ?? "",
            position:        p.position        ?? "",
            officeLocation:  p.officeLocation  ?? "",
            employmentType:  p.employmentType  ?? "",
            officeHours:     p.officeHours     ?? "",
            specialization:  p.specialization  ?? "",
            supervisorName:  p.supervisorName  ?? "",
            supervisorEmail: p.supervisorEmail ?? "",
            joiningDate:     p.joiningDate     ?? "",
            maxTicketsPerDay: p.maxTicketsPerDay ?? 20,
            isAvailable:     p.isAvailable     ?? true,
          });
        }
      })
      .catch(() => {})
      .finally(() => setStaffLoading(false));
  }, []);

  const triggerSaved = (msg = "Changes saved!") => {
    setSaved(true);
    toast.success(msg);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("File must be under 2 MB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
    setPendingAvatar(file);
    toast.info("Avatar preview updated. Save to apply.");
  };

  const saveAccount = async () => {
    if (!account.firstName || !account.lastName) {
      toast.warn("First and Last name are required."); return;
    }
    setSaving(true);
    try {
      if (pendingAvatar) {
        await accountService.uploadProfileImage(pendingAvatar);
        setPendingAvatar(null);
      }
      await accountService.updateProfile({
        firstNames:    account.firstName,
        lastName:      account.lastName,
        contactNumber: account.phone || null,
        email:         account.email,
      });
      triggerSaved("Profile updated!");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const saveStaff = async () => {
    setSaving(true);
    try {
      await accountService.saveStaffProfile(
        {
          employeeId:      staff.employeeId                          || null,
          department:      adminMeta?.departmentName || staff.department || null,
          position:        staff.position        || null,
          officeLocation:  staff.officeLocation  || null,
          employmentType:  staff.employmentType  || null,
          officeHours:     staff.officeHours     || null,
          specialization:  staff.specialization  || null,
          supervisorName:  staff.supervisorName  || null,
          supervisorEmail: staff.supervisorEmail || null,
          joiningDate:     staff.joiningDate     || null,
          maxTicketsPerDay: staff.maxTicketsPerDay
            ? parseInt(staff.maxTicketsPerDay, 10)
            : null,
          isAvailable: staff.isAvailable,
        },
        hasStaffProfile
      );
      setHasStaffProfile(true);
      triggerSaved("Staff profile updated!");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to save staff profile.");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (!pw.current) { toast.warn("Enter your current password."); return; }
    if (pw.next.length < 8) { toast.warn("New password must be at least 8 characters."); return; }
    if (pw.next !== pw.confirm) { toast.error("Passwords do not match."); return; }
    setSaving(true);
    try {
      await accountService.changePassword({ currentPassword: pw.current, newPassword: pw.next });
      setPw({ current: "", next: "", confirm: "" });
      triggerSaved("Password changed!");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to change password.");
    } finally {
      setSaving(false);
    }
  };

  const pwStrength = () => {
    const v = pw.next;
    if (!v) return null;
    if (v.length < 6) return { label: "Too short", color: "#f85149", pct: 20 };
    if (v.length < 10 || !/[A-Z]/.test(v) || !/\d/.test(v)) return { label: "Moderate", color: "#fca311", pct: 55 };
    return { label: "Strong", color: "#38d39f", pct: 100 };
  };
  const strength = pwStrength();

  const avatarInitials = [account.firstName, account.lastName]
    .filter(Boolean).map((n) => n.charAt(0).toUpperCase()).join("") || "?";

  return (
    <div className="as-container fade-in">
      <div className="as-header-row">
        <h2 className="as-heading">Account Settings</h2>
        {saved && (
          <div className="as-saved-badge">
            <CheckCircle size={14} className="me-1" /> Saved
          </div>
        )}
      </div>

      <div className="as-layout">
        <nav className="as-nav">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`as-nav-btn ${activeSection === id ? "as-nav-active" : ""}`}
              onClick={() => setActiveSection(id)}
            >
              <Icon size={16} className="me-2" /> {label}
            </button>
          ))}
        </nav>

        <div className="as-content">

          {/* ── PROFILE INFORMATION ─────────────────────────────────────── */}
          {activeSection === "profile" && (
            <div className="as-section fade-in">
              <h4 className="as-section-title">Profile Information</h4>

              <div className="as-avatar-row">
                <div className="as-avatar-wrap">
                  {avatarPreview
                    ? <img src={avatarPreview} alt="Avatar" className="as-avatar-img" />
                    : <div className="as-avatar-initials">{accountLoading ? "…" : avatarInitials}</div>
                  }
                  <button className="as-avatar-cam" onClick={() => fileRef.current.click()}>
                    <Camera size={14} />
                  </button>
                  <input type="file" accept="image/*" ref={fileRef} style={{ display: "none" }} onChange={handleAvatarChange} />
                </div>
                <div>
                  <button className="as-ghost-btn" onClick={() => fileRef.current.click()}>Change Avatar</button>
                  <p className="as-hint">JPG, GIF or PNG. Max 2 MB</p>
                </div>
              </div>

              <div className="as-form-grid">
                {[
                  { label: "First Name *", field: "firstName", type: "text" },
                  { label: "Last Name *",  field: "lastName",  type: "text" },
                  { label: "Phone Number", field: "phone",     type: "tel"  },
                ].map(({ label, field, type }) => (
                  <div key={field} className="as-form-group">
                    <label className="as-label">{label}</label>
                    <input
                      type={type}
                      className="as-input"
                      value={account[field]}
                      onChange={(e) => setAccount({ ...account, [field]: e.target.value })}
                    />
                  </div>
                ))}

                <div className="as-form-group">
                  <label className="as-label">Email Address</label>
                  <input type="email" className="as-input as-disabled" value={account.email} disabled />
                  <span className="as-hint">Institutional email cannot be changed.</span>
                </div>
              </div>

              <div className="as-actions">
                <button className="as-cancel-btn" onClick={() => { setAccount(EMPTY_ACCOUNT); setAvatarPreview(null); setPendingAvatar(null); }}>Reset</button>
                <button className="as-save-btn" onClick={saveAccount} disabled={saving}>
                  <Save size={14} className="me-1" />{saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {/* ── STAFF PROFILE ───────────────────────────────────────────── */}
          {activeSection === "staff" && (
            <div className="as-section fade-in">
              <h4 className="as-section-title">Staff Profile</h4>

              {/* Department assignment banner */}
              <div className="as-dept-banner">
                <Building2 size={15} className="as-dept-icon" />
                <div>
                  <span className="as-dept-label">Assigned Department</span>
                  <span className="as-dept-name">
                    {adminMeta?.departmentName ?? "Not assigned yet"}
                  </span>
                </div>
              </div>

              {!hasStaffProfile && !staffLoading && (
                <p className="as-hint mb-3">No staff profile yet. Fill in the details below to create one.</p>
              )}

              <div className="as-form-grid">
                <div className="as-form-group">
                  <label className="as-label">Employee ID</label>
                  <input
                    type="text"
                    className="as-input"
                    value={staff.employeeId}
                    onChange={(e) => setStaff({ ...staff, employeeId: e.target.value })}
                  />
                </div>

                <div className="as-form-group">
                  <label className="as-label">Position / Title</label>
                  <input
                    type="text"
                    className="as-input"
                    value={staff.position}
                    placeholder="e.g. IT Support Specialist"
                    onChange={(e) => setStaff({ ...staff, position: e.target.value })}
                  />
                </div>

                <div className="as-form-group">
                  <label className="as-label">Department</label>
                  <input
                    type="text"
                    className="as-input as-disabled"
                    value={adminMeta?.departmentName ?? staff.department ?? ""}
                    disabled
                  />
                  <span className="as-hint">Assigned by master administrator.</span>
                </div>

                <div className="as-form-group">
                  <label className="as-label">Office Location</label>
                  <input
                    type="text"
                    className="as-input"
                    value={staff.officeLocation}
                    placeholder="e.g. Block B, Room 101"
                    onChange={(e) => setStaff({ ...staff, officeLocation: e.target.value })}
                  />
                </div>

                <div className="as-form-group">
                  <label className="as-label">Employment Type</label>
                  <select
                    className="as-input"
                    value={staff.employmentType}
                    onChange={(e) => setStaff({ ...staff, employmentType: e.target.value })}
                  >
                    <option value="">— Select —</option>
                    {["Full-Time", "Part-Time", "Contract", "Temporary", "Intern"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="as-form-group">
                  <label className="as-label">Joining Date</label>
                  <input
                    type="date"
                    className="as-input"
                    value={staff.joiningDate}
                    onChange={(e) => setStaff({ ...staff, joiningDate: e.target.value })}
                  />
                </div>

                <div className="as-form-group">
                  <label className="as-label">Supervisor Name</label>
                  <input
                    type="text"
                    className="as-input"
                    value={staff.supervisorName}
                    placeholder="e.g. Dr. Jane Smith"
                    onChange={(e) => setStaff({ ...staff, supervisorName: e.target.value })}
                  />
                </div>

                <div className="as-form-group">
                  <label className="as-label">Supervisor Email</label>
                  <input
                    type="email"
                    className="as-input"
                    value={staff.supervisorEmail}
                    placeholder="supervisor@university.ac.za"
                    onChange={(e) => setStaff({ ...staff, supervisorEmail: e.target.value })}
                  />
                </div>

                <div className="as-form-group">
                  <label className="as-label">Max Tickets Per Day</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    className="as-input"
                    value={staff.maxTicketsPerDay}
                    onChange={(e) => setStaff({ ...staff, maxTicketsPerDay: e.target.value })}
                  />
                </div>

                <div className="as-form-group as-availability-row">
                  <label className="as-label">Available for Tickets</label>
                  <button
                    type="button"
                    className={`as-toggle ${staff.isAvailable ? "as-toggle-on" : ""}`}
                    onClick={() => setStaff({ ...staff, isAvailable: !staff.isAvailable })}
                  >
                    <span className="as-toggle-knob" />
                  </button>
                  <span className="as-hint ms-2">{staff.isAvailable ? "Available" : "Unavailable"}</span>
                </div>

                <div className="as-form-group as-full-col">
                  <label className="as-label">Office Hours</label>
                  <textarea
                    className="as-input"
                    rows={2}
                    value={staff.officeHours}
                    placeholder="e.g. Mon–Fri 08:00–16:30"
                    onChange={(e) => setStaff({ ...staff, officeHours: e.target.value })}
                  />
                </div>

                <div className="as-form-group as-full-col">
                  <label className="as-label">Specialization / Area of Support</label>
                  <textarea
                    className="as-input"
                    rows={2}
                    value={staff.specialization}
                    placeholder="e.g. Network issues, Student registration, Financial queries"
                    onChange={(e) => setStaff({ ...staff, specialization: e.target.value })}
                  />
                </div>
              </div>

              <div className="as-actions">
                <button className="as-cancel-btn" onClick={() => setStaff(EMPTY_STAFF)}>Reset</button>
                <button className="as-save-btn" onClick={saveStaff} disabled={saving}>
                  <Save size={14} className="me-1" />{saving ? "Saving…" : "Save Staff Profile"}
                </button>
              </div>
            </div>
          )}

          {/* ── PASSWORD & SECURITY ─────────────────────────────────────── */}
          {activeSection === "security" && (
            <div className="as-section fade-in">
              <h4 className="as-section-title">Password & Security</h4>
              <div className="as-form-grid">
                {[
                  { label: "Current Password", field: "current" },
                  { label: "New Password",      field: "next"    },
                  { label: "Confirm Password",  field: "confirm" },
                ].map(({ label, field }) => (
                  <div key={field} className="as-form-group as-full-col">
                    <label className="as-label">{label}</label>
                    <div className="as-pw-wrap">
                      <input
                        type={showPw[field] ? "text" : "password"}
                        className="as-input"
                        value={pw[field]}
                        placeholder="••••••••"
                        onChange={(e) => setPw({ ...pw, [field]: e.target.value })}
                      />
                      <button className="as-pw-eye" onClick={() => setShowPw({ ...showPw, [field]: !showPw[field] })}>
                        {showPw[field] ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {field === "next" && strength && (
                      <div className="as-strength-bar-wrap">
                        <div className="as-strength-bar">
                          <div style={{ width: `${strength.pct}%`, background: strength.color }} />
                        </div>
                        <span style={{ color: strength.color, fontSize: "0.73rem", fontWeight: 600 }}>{strength.label}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="as-actions">
                <button className="as-save-btn" onClick={savePassword} disabled={saving}>
                  <Save size={14} className="me-1" />{saving ? "Saving…" : "Update Password"}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
