import React, { useState, useRef } from "react";
import { toast } from "react-toastify";
import { User, Lock, Bell, Shield, Save, Camera, Eye, EyeOff, CheckCircle } from "lucide-react";
import "./LecturerSettings.css";

const SECTIONS = [
  { id: "profile",       label: "Profile Information",  icon: User },
  { id: "security",      label: "Password & Security",  icon: Lock },
  { id: "notifications", label: "Notifications",        icon: Bell },
  { id: "privacy",       label: "Privacy Options",      icon: Shield },
];

const INITIAL_PROFILE = {
  firstName: "John", lastName: "Doe",
  email: "john.doe@university.edu",
  phone: "+27 82 123 4567",
  department: "Computer Science",
  bio: "Office hours are strictly by appointment only on Thursdays. Feel free to book a slot or create a ticket for urgent queries.",
  avatarInitials: "JD",
};

const INITIAL_NOTIF = {
  newTicket: true, ticketReply: true,
  ticketClosed: false, weeklyReport: true,
  announcements: false,
};

const INITIAL_PRIVACY = {
  showEmail: true, showPhone: false, allowStudentContact: true,
};

export default function LecturerSettings() {
  const [activeSection, setActiveSection] = useState("profile");
  const [profile, setProfile]             = useState(INITIAL_PROFILE);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [pw, setPw]                       = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw]               = useState({ current: false, next: false, confirm: false });
  const [notif, setNotif]                 = useState(INITIAL_NOTIF);
  const [privacy, setPrivacy]             = useState(INITIAL_PRIVACY);
  const [saved, setSaved]                 = useState(false);
  const fileRef                           = useRef(null);

  const triggerSave = (msg = "Changes saved successfully!") => {
    setSaved(true);
    toast.success(msg);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 800 * 1024) { toast.error("File must be under 800 KB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
    toast.success("Avatar preview updated. Save to apply.");
  };

  const saveProfile = () => {
    if (!profile.firstName || !profile.lastName) {
      toast.warn("First and Last name are required."); return;
    }
    triggerSave("Profile updated successfully!");
  };

  const savePassword = () => {
    if (!pw.current) { toast.warn("Enter your current password."); return; }
    if (pw.next.length < 8) { toast.warn("New password must be at least 8 characters."); return; }
    if (pw.next !== pw.confirm) { toast.error("Passwords do not match."); return; }
    setPw({ current: "", next: "", confirm: "" });
    triggerSave("Password changed successfully!");
  };

  const pwStrength = () => {
    const v = pw.next;
    if (!v) return null;
    if (v.length < 6) return { label: "Too short", color: "#f85149", pct: 20 };
    if (v.length < 10 || !/[A-Z]/.test(v) || !/\d/.test(v)) return { label: "Moderate", color: "#fca311", pct: 55 };
    return { label: "Strong", color: "#38d39f", pct: 100 };
  };

  const strength = pwStrength();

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

          {activeSection === "profile" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Profile Information</h4>

              <div className="ls-avatar-row">
                <div className="ls-avatar-wrap">
                  {avatarPreview
                    ? <img src={avatarPreview} alt="Avatar" className="ls-avatar-img" />
                    : <div className="ls-avatar-initials">{profile.avatarInitials}</div>
                  }
                  <button className="ls-avatar-cam" onClick={() => fileRef.current.click()}>
                    <Camera size={14} />
                  </button>
                  <input type="file" accept="image/*" ref={fileRef} style={{ display: "none" }} onChange={handleAvatarChange} />
                </div>
                <div>
                  <button className="ls-ghost-btn" onClick={() => fileRef.current.click()}>Change Avatar</button>
                  <p className="ls-hint">JPG, GIF or PNG. Max 800 KB</p>
                </div>
              </div>

              <div className="ls-form-grid">
                {[
                  { label: "First Name *", field: "firstName", type: "text" },
                  { label: "Last Name *",  field: "lastName",  type: "text" },
                  { label: "Phone Number", field: "phone",     type: "tel" },
                ].map(({ label, field, type }) => (
                  <div key={field} className="ls-form-group">
                    <label className="ls-label">{label}</label>
                    <input
                      type={type}
                      className="ls-input"
                      value={profile[field]}
                      onChange={(e) => setProfile({ ...profile, [field]: e.target.value })}
                    />
                  </div>
                ))}

                <div className="ls-form-group">
                  <label className="ls-label">Email Address</label>
                  <input type="email" className="ls-input ls-disabled" value={profile.email} disabled />
                  <span className="ls-hint">University email cannot be changed.</span>
                </div>

                <div className="ls-form-group ls-full-col">
                  <label className="ls-label">Department</label>
                  <input type="text" className="ls-input ls-disabled" value={profile.department} disabled />
                </div>

                <div className="ls-form-group ls-full-col">
                  <label className="ls-label">Bio / Office Hours Note</label>
                  <textarea
                    className="ls-input"
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  />
                </div>
              </div>

              <div className="ls-actions">
                <button className="ls-cancel-btn" onClick={() => { setProfile(INITIAL_PROFILE); setAvatarPreview(null); }}>Reset</button>
                <button className="ls-save-btn" onClick={saveProfile}><Save size={14} className="me-1" />Save Changes</button>
              </div>
            </div>
          )}

          {activeSection === "security" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Password & Security</h4>
              <div className="ls-form-grid">
                {[
                  { label: "Current Password", field: "current" },
                  { label: "New Password",      field: "next" },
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
                <button className="ls-save-btn" onClick={savePassword}><Save size={14} className="me-1" />Update Password</button>
              </div>
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Notification Preferences</h4>
              <div className="ls-toggle-list">
                {[
                  { key: "newTicket",          label: "New Ticket Submitted",          desc: "Get notified when a student opens a new ticket." },
                  { key: "ticketReply",        label: "Student Replied to Ticket",     desc: "Notify when a student replies to your response." },
                  { key: "ticketClosed",       label: "Ticket Auto-Closed",            desc: "Alert when a ticket is auto-closed after 7 days." },
                  { key: "weeklyReport",       label: "Weekly Activity Report",        desc: "Receive a weekly digest of ticket and class activity." },
                  { key: "announcements",      label: "Platform Announcements",        desc: "Get platform-wide announcements and updates." },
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

          {activeSection === "privacy" && (
            <div className="ls-section fade-in">
              <h4 className="ls-section-title">Privacy Options</h4>
              <div className="ls-toggle-list">
                {[
                  { key: "showEmail",            label: "Show Email to Students",        desc: "Students can see your email on your profile." },
                  { key: "showPhone",            label: "Show Phone Number",             desc: "Display your phone number on the platform." },
                  { key: "allowStudentContact",  label: "Allow Direct Student Contact",  desc: "Allow students to message you directly." },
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
                <button className="ls-save-btn" onClick={() => triggerSave("Privacy settings saved!")}><Save size={14} className="me-1" />Save Privacy Settings</button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
