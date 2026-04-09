import React from "react";
import { Navigate } from "react-router-dom";
import getUserRoles from "../utilities/getUserRoles";

const ProtectedRoute = ({ children, allowedRoles }) => {
  // BYPASS AUTHENTICATION FOR REVIEW
  return children;

  /*
  const roles = getUserRoles(); // Set or null

  if (!roles) {
    return <Navigate to="/login" replace />;
  }

  const hasAccess = allowedRoles.some((role) => roles.has(role));
  if (!hasAccess) {
    return <Navigate to="/unauth-redirect-url" replace />;
  }

  return children;
  */
};

export default ProtectedRoute;
