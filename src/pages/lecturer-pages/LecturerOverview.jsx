// src/pages/tutor-pages/TutorOverview.jsx
import React from "react";
import { NavLink } from "react-router-dom";
// import api from "../../utilities/axiosConfig";
import "./LecturerOverview.css";
import "../../styles/skeleton.css";



export default function LecturerOverview() {
  
  
  return (
    <>

      {/* Quick Links */}
      <div className="card shadow-sm mt-4 so-card">
        <div className="card-body">
          <h5 className="card-title mb-3 text-accent">Quick Links</h5>
          <div className="row g-2">
            <div className="col-6 col-md-3">
              <NavLink className="btn w-100 btn-accent-outline" to="/lecturer/dashboard/tickets">
                Manage Tickets
              </NavLink>
            </div>
          </div>
        </div>
      </div>

    </>
  );
}
