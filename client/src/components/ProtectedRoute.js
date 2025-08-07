import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PendingApproval from './PendingApproval';

const ProtectedRoute = ({ children, adminOnly = false, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Check if account is pending approval
  if (user.accountStatus === 'pending') {
    return <PendingApproval />;
  }

  // Check if account is rejected
  if (user.accountStatus === 'rejected') {
    return <Navigate to="/login" />;
  }

  // Check role-based access
  if (adminOnly && !['admin', 'approver', 'reviewer'].includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  // Check specific allowed roles
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default ProtectedRoute;
