import React, { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";
import {
  User, Lock, Bell, Shield, Save, Camera, Eye, EyeOff,
  CheckCircle, BookOpen,
} from "lucide-react";
import accountService from "../../services/accountService";
import "./LecturerSettings.css";

const SECTIONS = [
  { id: "profile",   label: "Profile Information", icon: User },
  { id: "academic",  label: "Academic Profile",    icon: BookOpen },
  { id: "security",  label: "Password & Security", icon: Lock },
  { id: "notifications", label: "Notifications",   icon: Bell },
  { id: "privacy",   label: "Privacy Options",     icon: Shield },
];

const EMPTY_ACCOUNT = {
  firstName: "", lastName: "", email: "", phone: "",
};

const EMPTY_ACADEMIC = {
  employeeId: "", department: "", faculty: "", title: "",
  officeLocation: "", officeHours: "", consultationLink: "",
  coursesTaught: "", researchInterests: "", academicQualifications: "",
  isAvailableForConsultation: true, maxStudentAppointments: 10,
};

const INITIAL_NOTIF = {
  newTicket: true, ticketReply: true, ticketClosed: false,
  weeklyReport: true, announcements: false,
};

const INITIAL_PRIVACY = {
  showEmail: true, showPhone: false, allowStudentContact: true,
};

export default function LecturerSettings() {
  const [activeSection, setActiveSection]     = useState("profile");

  // Account profile state
  const [account, setAccount]                 = useState(EMPTY_ACCOUNT);
  const [accountLoading, setAccountLoading]   = useState(true);
  const [avatarPreview, setAvatarPreview]     = useState(null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState(null);

  // Academic profile state
  const [academic, setAcademic]               = useState(EMPTY_ACADEMIC);
  const [academicLoading, setAcademicLoading] = useState(true);
  const [hasAcademicProfile, setHasAcademicProfile] = useState(false);

  // Security state
  const [pw, setPw]       = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });

  // Other
  const [notif, setNotif]     = useState(INITIAL_NOTIF);
  const [privacy, setPrivacy] = useState(INITIAL_PRIVACY);
  const [saved, setSaved]     = useState(false);
  const [saving, setSaving]   = useState(false);
  const fileRef               = useRef(null);

  // ── Load on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    accountService.getCurrentUser()
      .then((u) => {
        setAccount({
          firstName: u.firstNames ?? "",
          lastName:  u.lastName ?? "",
          email:     u.email ?? "",
          phone:     u.contactNumber ?? "",
        });
        if (u.hasProfileImage) setAvatarPreview(accountService.getProfileImageUrl());
      })
      .catch(() => toast.error("Failed to load account info."))
      .finally(() => setAccountLoading(false));

    accountService.getLecturerProfile()
      .then((p) => {
        if (p) {
          setHasAcademicProfile(true);
          setAcademic({
            employeeId:                p.employeeId ?? "",
            department:                p.department ?? "",
            faculty:                   p.faculty ?? "",
            title:                     p.title ?? "",
            officeLocation:            p.officeLocation ?? "",
            officeHours:               p.officeHours ?? "",
            consultationLink:          p.consultationLink ?? "",
            coursesTaught:             p.coursesTaught ?? "",
            researchInterests:         p.researchInterests ?? "",
            academicQualifications:    p.academicQualifications ?? "",
            isAvailableForConsultation: p.isAvailableForConsultation ?? true,
            maxStudentAppointments:    p.maxStudentAppointments ?? 10,
          });
        }
      })
      .catch(() => {})
      .finally(() => setAcademicLoading(false));
  }, []);

  // ── Helpers ────────────────────────────────────────────────────────────────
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
    setPendingAvatarFile(file);
    toast.info("Avatar preview updated. Save to apply.");
  };

  // ── Save handlers ──────────────────────────────────────────────────────────
  const saveAccount = async () => {
    if (!account.firstName || !account.lastName) {
      toast.warn("First and Last name are required."); return;
    }
    setSaving(true);
    try {
      if (pendingAvatarFile) {
        await accountService.uploadProfileImage(pendingAvatarFile);
        setPendingAvatarFile(null);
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

  const saveAcademic = async () => {
    setSaving(true);
    try {
      await accountService.saveLecturerProfile(
        {
          employeeId:                academic.employeeId || null,
          department:                academic.department || null,
          faculty:                   academic.faculty || null,
          title:                     academic.title || null,
          officeLocation:            academic.officeLocation || null,
          officeHours:               academic.officeHours || null,
          consultationLink:          academic.consultationLink || null,
          coursesTaught:             academic.coursesTaught || null,
          researchInterests:         academic.researchInterests || null,
          academicQualifications:    academic.academicQualifications || null,
          isAvailableForConsultation: academic.isAvailableForConsultation,
          maxStudentAppointments:    academic.maxStudentAppointments
            ? parseInt(academic.maxStudentAppointments, 10)
            : null,
        },
        hasAcademicProfile
      );
      setHasAcademicProfile(true);
      triggerSaved("Academic profile updated!");
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to save academic profile.");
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

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="ls-container fade-in">
      <div className="ls-header-row">
        <h2 className="ls-heading">Account Settings</h2>
        {saved && (
          <div className="ls-saved-badge">
            <CheckCircle size={14} className="me-1" /> Saved
          </div>
        )}
      </div>

      <div className="ls-layout">
        <nav className="ls-nav">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`ls-nav-btn ${activeSection === id ? "ls-nav-active" : ""}`}
              onClick={() => setActiveSection(id)}
            >
              <Icon size={16} className="me-2" /> {label}
            </button>
          ))}
        </nav>

        <div className="ls-content">

          {/* ── PROFILE INFORMATION ─────────────────────────────────────── */}
          {activeSection === "profile" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Profile Information</h4>

              <div className="ls-avatar-row">
                <div className="ls-avatar-wrap">
                  {avatarPreview
                    ? <img src={avatarPreview} alt="Avatar" className="ls-avatar-img" />
                    : <div className="ls-avatar-initials">{accountLoading ? "…" : avatarInitials}</div>
                  }
                  <button className="ls-avatar-cam" onClick={() => fileRef.current.click()}>
                    <Camera size={14} />
                  </button>
                  <input type="file" accept="image/*" ref={fileRef} style={{ display: "none" }} onChange={handleAvatarChange} />
                </div>
                <div>
                  <button className="ls-ghost-btn" onClick={() => fileRef.current.click()}>Change Avatar</button>
                  <p className="ls-hint">JPG, GIF or PNG. Max 2 MB</p>
                </div>
              </div>

              <div className="ls-form-grid">
                {[
                  { label: "First Name *", field: "firstName", type: "text" },
                  { label: "Last Name *",  field: "lastName",  type: "text" },
                  { label: "Phone Number", field: "phone",     type: "tel"  },
                ].map(({ label, field, type }) => (
                  <div key={field} className="ls-form-group">
                    <label className="ls-label">{label}</label>
                    <input
                      type={type}
                      className="ls-input"
                      value={account[field]}
                      onChange={(e) => setAccount({ ...account, [field]: e.target.value })}
                    />
                  </div>
                ))}

                <div className="ls-form-group">
                  <label className="ls-label">Email Address</label>
                  <input type="email" className="ls-input ls-disabled" value={account.email} disabled />
                  <span className="ls-hint">University email cannot be changed.</span>
                </div>
              </div>

              <div className="ls-actions">
                <button className="ls-cancel-btn" onClick={() => { setAccount(EMPTY_ACCOUNT); setAvatarPreview(null); setPendingAvatarFile(null); }}>Reset</button>
                <button className="ls-save-btn" onClick={saveAccount} disabled={saving}>
                  <Save size={14} className="me-1" />{saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {/* ── ACADEMIC PROFILE ────────────────────────────────────────── */}
          {activeSection === "academic" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Academic Profile</h4>
              {!hasAcademicProfile && !academicLoading && (
                <p className="ls-hint mb-3">No academic profile yet. Fill in the details below to create one.</p>
              )}

              <div className="ls-form-grid">
                <div className="ls-form-group">
                  <label className="ls-label">Academic Title</label>
                  <select
                    className="ls-input"
                    value={academic.title}
                    onChange={(e) => setAcademic({ ...academic, title: e.target.value })}
                  >
                    <option value="">— Select —</option>
                    {["Dr.", "Prof.", "Assoc. Prof.", "Mr.", "Mrs.", "Ms.", "Mx."].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="ls-form-group">
                  <label className="ls-label">Employee ID</label>
                  <input
                    type="text"
                    className="ls-input"
                    value={academic.employeeId}
                    onChange={(e) => setAcademic({ ...academic, employeeId: e.target.value })}
                  />
                </div>

                <div className="ls-form-group">
                  <label className="ls-label">Department</label>
                  <input
                    type="text"
                    className="ls-input"
                    value={academic.department}
                    placeholder="e.g. Computer Science"
                    onChange={(e) => setAcademic({ ...academic, department: e.target.value })}
                  />
                </div>

                <div className="ls-form-group">
                  <label className="ls-label">Faculty</label>
                  <input
                    type="text"
                    className="ls-input"
                    value={academic.faculty}
                    placeholder="e.g. Faculty of Engineering"
                    onChange={(e) => setAcademic({ ...academic, faculty: e.target.value })}
                  />
                </div>

                <div className="ls-form-group">
                  <label className="ls-label">Office Location</label>
                  <input
                    type="text"
                    className="ls-input"
                    value={academic.officeLocation}
                    placeholder="e.g. Block A, Room 204"
                    onChange={(e) => setAcademic({ ...academic, officeLocation: e.target.value })}
                  />
                </div>

                <div className="ls-form-group">
                  <label className="ls-label">Consultation Link</label>
                  <input
                    type="url"
                    className="ls-input"
                    value={academic.consultationLink}
                    placeholder="https://teams.microsoft.com/…"
                    onChange={(e) => setAcademic({ ...academic, consultationLink: e.target.value })}
                  />
                </div>

                <div className="ls-form-group ls-full-col">
                  <label className="ls-label">Office Hours</label>
                  <textarea
                    className="ls-input"
                    rows={2}
                    value={academic.officeHours}
                    placeholder="e.g. Mon & Wed 14:00–16:00, by appointment only"
                    onChange={(e) => setAcademic({ ...academic, officeHours: e.target.value })}
                  />
                </div>

                <div className="ls-form-group ls-full-col">
                  <label className="ls-label">Courses Taught</label>
                  <textarea
                    className="ls-input"
                    rows={2}
                    value={academic.coursesTaught}
                    placeholder="e.g. CS101 Intro to Computer Science, CS302 Algorithms"
                    onChange={(e) => setAcademic({ ...academic, coursesTaught: e.target.value })}
                  />
                </div>

                <div className="ls-form-group ls-full-col">
                  <label className="ls-label">Research Interests</label>
                  <textarea
                    className="ls-input"
                    rows={2}
                    value={academic.researchInterests}
                    placeholder="e.g. Machine Learning, Distributed Systems"
                    onChange={(e) => setAcademic({ ...academic, researchInterests: e.target.value })}
                  />
                </div>

                <div className="ls-form-group ls-full-col">
                  <label className="ls-label">Academic Qualifications</label>
                  <textarea
                    className="ls-input"
                    rows={2}
                    value={academic.academicQualifications}
                    placeholder="e.g. PhD Computer Science (UCT, 2018), MSc (Wits, 2014)"
                    onChange={(e) => setAcademic({ ...academic, academicQualifications: e.target.value })}
                  />
                </div>

                <div className="ls-form-group">
                  <label className="ls-label">Max Student Appointments / Day</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    className="ls-input"
                    value={academic.maxStudentAppointments}
                    onChange={(e) => setAcademic({ ...academic, maxStudentAppointments: e.target.value })}
                  />
                </div>

                <div className="ls-form-group ls-availability-row">
                  <label className="ls-label">Available for Consultation</label>
                  <button
                    type="button"
                    className={`ls-toggle ${academic.isAvailableForConsultation ? "ls-toggle-on" : ""}`}
                    onClick={() => setAcademic({ ...academic, isAvailableForConsultation: !academic.isAvailableForConsultation })}
                  >
                    <span className="ls-toggle-knob" />
                  </button>
                  <span className="ls-hint ms-2">
                    {academic.isAvailableForConsultation ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>

              <div className="ls-actions">
                <button className="ls-cancel-btn" onClick={() => setAcademic(EMPTY_ACADEMIC)}>Reset</button>
                <button className="ls-save-btn" onClick={saveAcademic} disabled={saving}>
                  <Save size={14} className="me-1" />{saving ? "Saving…" : "Save Academic Profile"}
                </button>
              </div>
            </div>
          )}

          {/* ── PASSWORD & SECURITY ─────────────────────────────────────── */}
          {activeSection === "security" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Password & Security</h4>
              <div className="ls-form-grid">
                {[
                  { label: "Current Password", field: "current" },
                  { label: "New Password",      field: "next"    },
                  { label: "Confirm Password",  field: "confirm" },
                ].map(({ label, field }) => (
                  <div key={field} className="ls-form-group ls-full-col">
                    <label className="ls-label">{label}</label>
                    <div className="ls-pw-wrap">
                      <input
                        type={showPw[field] ? "text" : "password"}
                        className="ls-input"
                        value={pw[field]}
                        placeholder="••••••••"
                        onChange={(e) => setPw({ ...pw, [field]: e.target.value })}
                      />
                      <button className="ls-pw-eye" onClick={() => setShowPw({ ...showPw, [field]: !showPw[field] })}>
                        {showPw[field] ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {field === "next" && strength && (
                      <div className="ls-strength-bar-wrap">
                        <div className="ls-strength-bar">
                          <div style={{ width: `${strength.pct}%`, background: strength.color }} />
                        </div>
                        <span style={{ color: strength.color, fontSize: "0.73rem", fontWeight: 600 }}>{strength.label}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="ls-actions">
                <button className="ls-save-btn" onClick={savePassword} disabled={saving}>
                  <Save size={14} className="me-1" />{saving ? "Saving…" : "Update Password"}
                </button>
              </div>
            </div>
          )}

          {/* ── NOTIFICATIONS ───────────────────────────────────────────── */}
          {activeSection === "notifications" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Notification Preferences</h4>
              <div className="ls-toggle-list">
                {[
                  { key: "newTicket",     label: "New Ticket Submitted",      desc: "Get notified when a student opens a new ticket." },
                  { key: "ticketReply",   label: "Student Replied to Ticket",  desc: "Notify when a student replies to your response." },
                  { key: "ticketClosed",  label: "Ticket Auto-Closed",         desc: "Alert when a ticket is auto-closed after 7 days." },
                  { key: "weeklyReport",  label: "Weekly Activity Report",     desc: "Receive a weekly digest of ticket and class activity." },
                  { key: "announcements", label: "Platform Announcements",     desc: "Get platform-wide announcements and updates." },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="ls-toggle-row">
                    <div>
                      <span className="ls-toggle-label">{label}</span>
                      <span className="ls-toggle-desc">{desc}</span>
                    </div>
                    <button
                      className={`ls-toggle ${notif[key] ? "ls-toggle-on" : ""}`}
                      onClick={() => {
                        setNotif({ ...notif, [key]: !notif[key] });
                        toast.info(`${label} ${!notif[key] ? "enabled" : "disabled"}`);
                      }}
                    >
                      <span className="ls-toggle-knob" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PRIVACY ─────────────────────────────────────────────────── */}
          {activeSection === "privacy" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Privacy Options</h4>
              <div className="ls-toggle-list">
                {[
                  { key: "showEmail",           label: "Show Email to Students",       desc: "Students can see your email on your profile." },
                  { key: "showPhone",           label: "Show Phone Number",            desc: "Display your phone number on the platform." },
                  { key: "allowStudentContact", label: "Allow Direct Student Contact", desc: "Allow students to message you directly." },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="ls-toggle-row">
                    <div>
                      <span className="ls-toggle-label">{label}</span>
                      <span className="ls-toggle-desc">{desc}</span>
                    </div>
                    <button
                      className={`ls-toggle ${privacy[key] ? "ls-toggle-on" : ""}`}
                      onClick={() => {
                        setPrivacy({ ...privacy, [key]: !privacy[key] });
                        toast.info(`${label} ${!privacy[key] ? "enabled" : "disabled"}`);
                      }}
                    >
                      <span className="ls-toggle-knob" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="ls-actions mt-4">
                <button className="ls-save-btn" onClick={() => triggerSaved("Privacy settings saved!")}>
                  <Save size={14} className="me-1" />Save Privacy Settings
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
