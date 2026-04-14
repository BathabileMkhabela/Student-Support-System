// src/pages/student-pages/StudentSettings.jsx
import React from "react";
import AccountSettings from "../AccountSettings";

// Student settings reuses the shared AccountSettings page
// (change password, update profile info, manage profile image)
export default function StudentSettings() {
  return <AccountSettings />;
}