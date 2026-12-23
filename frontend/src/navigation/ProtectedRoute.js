import React from 'react'
import { Navigate } from 'react-router-dom'

// Hides a page from users without the right role.
// This is only for the UI. The real check is done by the backend middleware.
function ProtectedRoute({ role, children }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  if (role && localStorage.getItem('role') !== role) return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRoute
