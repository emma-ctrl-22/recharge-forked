import React from 'react';
import { Navigate } from 'react-router-dom';
import useUserStore from '../stores/useUserStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('admin' | 'user')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useUserStore();

  // Check if user is authenticated and has an allowed role
  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
