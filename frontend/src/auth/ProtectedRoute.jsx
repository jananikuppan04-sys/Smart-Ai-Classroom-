import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, role } = useAuth();

  // If completely unauthenticated, send to login
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // If authenticated but the route dictates a specific role we don't have
  if (allowedRoles && !allowedRoles.includes(role)) {
    // Navigate them to their proper dashboard based on their role
    if (role === 'teacher') return <Navigate to="/dashboard" replace />;
    if (role === 'student') return <Navigate to="/student/join" replace />;
    
    // Fallback if they somehow have no role
    return <Navigate to="/auth" replace />;
  }

  // They are authenticated and have the right role (or no specific role was requested)
  return <Outlet />;
};

export default ProtectedRoute;
