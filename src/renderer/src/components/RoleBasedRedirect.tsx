import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useUserStore from '../stores/useUserStore';

const RoleBasedRedirect: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {  isAuthenticated } = useUserStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentPath = location.pathname;

    if (isAuthenticated) {
      if (currentPath === '/') {
        // Redirect to dashboard if authenticated
        navigate('/app/dashboard');
      }
    } else {
      if (currentPath !== '/') {
        navigate('/');
      }
    }
    setLoading(false);
  }, [navigate, location, isAuthenticated]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
};

export default RoleBasedRedirect;
