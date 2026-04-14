// src/pages/AccountSettings.jsx
import { useEffect, useState } from "react";
import api from "../utilities/axiosConfig";
import NavBar from "../components/NavBar";
import "../styles/skeleton.css";




export default function AccountSettings() {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState(null);

  // Basic info form
  const [basic, setBasic] = useState({ email: "", contactNumber: "", paypalEmail: "", firstNames: "", lastName: "" });
  const [savingBasic, setSavingBasic] = useState(false);

  // Password form
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [savingPw, setSavingPw] = useState(false);

  // Profile image form
  const [imgFile, setImgFile] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [deletingImg, setDeletingImg] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const r = await api.get("/api/account/me");
        if (!mounted) return;
        setMe(r.data);
        setBasic({
          email: r.data?.email ?? "",
          contactNumber: r.data?.contactNumber ?? "",
          paypalEmail: r.data?.paypalEmail ?? "",
          firstNames: r.data?.firstNames ?? "",
          lastName: r.data?.lastName ?? "",
        });
      } catch (e) {
        console.error("Load account failed:", e);
        alert("Failed to load account.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  const saveBasic = async (e) => {
    e.preventDefault();
    setSavingBasic(true);
    try {
      const r = await api.put("/api/account", basic);
      setMe(r.data);
      alert("Account updated.");
    } catch (e) {
      console.error("Update account failed:", e);
      alert(e?.response?.data || "Failed to update account.");
    } finally {
      setSavingBasic(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await api.post("/api/account/change-password", pw);
      setPw({ currentPassword: "", newPassword: "" });
      alert("Password changed.");
    } catch (e) {
      console.error("Change password failed:", e);
      alert(e?.response?.data || "Failed to change password.");
    } finally {
      setSavingPw(false);
    }
  };

  const uploadImage = async (e) => {
    e.preventDefault();
    if (!imgFile) return alert("Choose an image.");
    if (imgFile.size > 2 * 1024 * 1024) return alert("Max 2MB.");
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", imgFile);
      await api.put("/api/account/profile-image", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setImgFile(null);
      // Force the browser to refresh image cache
      const bust = Date.now();
      const img = document.querySelector("#account-avatar");
      if (img) img.src = `${process.env.REACT_APP_API_URL}/api/account/profile-image?cb=${bust}`;
      alert("Profile image updated.");
    } catch (e) {
      console.error("Upload image failed:", e);
      alert(e?.response?.data || "Failed to upload image.");
    } finally {
      setUploadingImg(false);
    }
  };

  const deleteImage = async () => {
    if (!window.confirm("Remove your profile image?")) return;
    setDeletingImg(true);
    try {
      await api.delete("/api/account/profile-image");
      const img = document.querySelector("#account-avatar");
      if (img) img.src = "/icons/user-circle.svg";
      alert("Profile image removed.");
    } catch (e) {
      console.error("Delete image failed:", e);
      alert(e?.response?.data || "Failed to delete image.");
    } finally {
      setDeletingImg(false);
    }
  };

  // if (loading) return <p className="container mt-4 text-white">Loading account…</p>;

  if (loading) {
    return (
      <>
        <NavBar />

        <div className="container mt-4 sb-loading" aria-busy="true">
          {/* Page title */}
          <div className="skeleton skeleton-title mx-auto mb-4 w-25"></div>

          {/* Profile image card */}
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <div className="skeleton skeleton-title mb-3 w-25"></div>

              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="skeleton"
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                  }}
                ></div>
                <div className="skeleton skeleton-line w-25"></div>
              </div>

              <div className="row g-2">
                <div className="col-md-6">
                  <div className="skeleton skeleton-input"></div>
                </div>
                <div className="col-md-6 d-flex gap-2">
                  <div className="skeleton skeleton-btn"></div>
                  <div className="skeleton skeleton-btn"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact & billing card */}
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <div className="skeleton skeleton-title mb-3 w-25"></div>

              <div className="row g-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div className="col-md-4" key={i}>
                    <div className="skeleton skeleton-input"></div>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <div className="skeleton skeleton-btn"></div>
              </div>
            </div>
          </div>

          {/* Password card */}
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="skeleton skeleton-title mb-3 w-25"></div>

              <div className="row g-3">
                <div className="col-md-6">
                  <div className="skeleton skeleton-input"></div>
                </div>
                <div className="col-md-6">
                  <div className="skeleton skeleton-input"></div>
                </div>
              </div>

              <div className="mt-3">
                <div className="skeleton skeleton-btn"></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }


  return (
    <>
    <NavBar />
    <div className="container mt-4">
      <h3 className='text-white text-center'>Account Settings</h3>

      {/* Profile image card */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <h5 className="card-title mb-3">Profile Image</h5>
          <div className="d-flex align-items-center gap-3 mb-3">
            <img
              id="account-avatar"
              src="/api/account/profile-image"
              onError={(e) => { e.currentTarget.src = "/icons/user-circle.svg"; }}
              alt="Avatar"
              style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "1px solid #eee" }}
            />
            {me?.hasProfileImage ? (
              <span className="badge bg-success">Uploaded</span>
            ) : (
              <span className="badge bg-secondary">No image</span>
            )}
          </div>
          <form onSubmit={uploadImage} className="row g-2">
            <div className="col-md-6">
              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={(e) => setImgFile(e.target.files?.[0] || null)}
              />
              <div className="form-text">PNG/JPG, max 2MB.</div>
            </div>
            <div className="col-md-6 d-flex gap-2">
              <button className="btn btn-outline-primary" disabled={uploadingImg}>
                {uploadingImg ? "Uploading…" : "Upload"}
              </button>
              {me?.hasProfileImage && (
                <button type="button" className="btn btn-outline-danger" onClick={deleteImage} disabled={deletingImg}>
                  {deletingImg ? "Removing…" : "Remove"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Basic info card */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <h5 className="card-title mb-3">Contact & Billing</h5>
          <form onSubmit={saveBasic}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={basic.email}
                  onChange={(e) => setBasic((b) => ({ ...b, email: e.target.value }))}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Contact Number</label>
                <input
                  type="tel"
                  className="form-control"
                  value={basic.contactNumber}
                  onChange={(e) => setBasic((b) => ({ ...b, contactNumber: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">PayPal Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={basic.paypalEmail}
                  onChange={(e) => setBasic((b) => ({ ...b, paypalEmail: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Firstnames</label>
                <input
                  type="text"
                  className="form-control"
                  value={basic.firstNames}
                  onChange={(e) => setBasic((b) => ({ ...b, firstNames: e.target.value }))}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Lastname</label>
                <input
                  type="text"
                  className="form-control"
                  value={basic.lastName}
                  onChange={(e) => setBasic((b) => ({ ...b, lastName: e.target.value }))}
                />
              </div>
            </div>
            <div className="mt-3">
              <button className="btn btn-primary" disabled={savingBasic}>
                {savingBasic ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Password card */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title mb-3">Change Password</h5>
          <form onSubmit={changePassword}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={pw.currentPassword}
                  onChange={(e) => setPw((x) => ({ ...x, currentPassword: e.target.value }))}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={pw.newPassword}
                  onChange={(e) => setPw((x) => ({ ...x, newPassword: e.target.value }))}
                  required
                  minLength={8}
                />
              </div>
            </div>
            <div className="mt-3">
              <button className="btn btn-primary" disabled={savingPw}>
                {savingPw ? "Updating…" : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    </>
  );
}
