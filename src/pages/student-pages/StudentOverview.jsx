// src/pages/student-pages/StudentOverview.jsx
import React from "react";
import { NavLink } from "react-router-dom";
// import api from "../../utilities/axiosConfig";
import "./StudentOverview.css";
import "../../styles/skeleton.css";

export default function StudentOverview() {

  return (
    <>
      {/* ssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssss */}

      {/* Quick Links */}
      <div className="card shadow-sm mt-4 so-card">
        <div className="card-body">
          <h5 className="card-title mb-3 text-accent">
            Quick Links
          </h5>
            <div className="col-6 col-md-3">
              <NavLink
                className="btn w-100 btn-muted-outline"
                to="/help"
              >
                Help Center
              </NavLink>
            </div>
        </div>
      </div>
    </>
  );
}
