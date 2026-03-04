import React from "react";
import { NavLink } from "react-router-dom";
// import api from "../../utilities/axiosConfig";
import "./AdminOverview.css";
import "../../styles/skeleton.css";

export default function AdminOverview() {
  

  return (
    <div className="container mt-5 pt-4 admin-overview">
        
        <>
          

          <div className="card shadow-sm mt-4 quick-card">
            <div className="card-body">
              <h5 className="card-title text-accent">Quick Actions</h5>
              <ul className="mb-0 quick-list">
                <li>Manage subjects</li>
                <li>Approve tutor verifications</li>
                <li>Moderate comments</li>
              </ul>
            </div>
          </div>

          {/* Quick Links */}
          <div className="card shadow-sm mt-4 quick-card">
            <div className="card-body">
              <h5 className="card-title mb-3 text-accent">Quick Links</h5>
              <div className="row g-2">
                <div className="col-6 col-md-3">
                  <NavLink className="btn btn-outline-primary w-100 btn-accent-outline" to="/admin/dashboard/subjects">
                    Manage Subjects
                  </NavLink>
                </div>
                <div className="col-6 col-md-3">
                  <NavLink className="btn btn-outline-primary w-100 btn-accent-outline" to="/admin/dashboard/lecturers">
                    Lecturer Approvals
                  </NavLink>
                </div>
                <div className="col-6 col-md-3">
                  <NavLink className="btn btn-outline-primary w-100 btn-accent-outline" to="/admin/dashboard/comments">
                    Moderate Comments
                  </NavLink>
                </div>
                <div className="col-6 col-md-3">
                  <NavLink className="btn btn-outline-primary w-100 btn-accent-outline" to="/admin/dashboard/payments">
                    Payments Overview
                  </NavLink>
                </div>
                <div className="col-6 col-md-3">
                  <NavLink className="btn btn-outline-primary w-100 btn-accent-outline" to="/admin/dashboard/users">
                    User Management
                  </NavLink>
                </div>
                <div className="col-6 col-md-3">
                  <NavLink className="btn btn-outline-secondary w-100 btn-muted-outline" to="/help">
                    Help Center
                  </NavLink>
                </div>
              </div>
            </div>
          </div>
          {/* /Quick Links */}
        </>
    </div>
  );
}
