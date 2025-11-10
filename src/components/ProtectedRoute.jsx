import React from "react";
import { useAuth } from "../context/AuthContext";

/**
 * Renders children only when user exists and role is allowed.
 * allowedRoles: array like ['admin'] or ['admin','student']
 */
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  if (!user) return <div className="card p-3">Please login to continue.</div>;
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <div className="card p-3 text-danger">You don't have permission to view this page.</div>;
  }
  return <>{children}</>;
}
