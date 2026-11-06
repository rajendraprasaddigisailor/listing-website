import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLogin } from '../admin/AdminLogin';
import { trackPageView } from '../services/analyticsService';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Admin Login | TVM Yatri';
    trackPageView('/admin/login/', 'Admin Login | TVM Yatri');
  }, []);

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleLoginSuccess = () => {
    navigate('/admin/dashboard/');
  };

  return (
    <AdminLogin
      onBackToHome={handleBackToHome}
      onLoginSuccess={handleLoginSuccess}
    />
  );
};

export default AdminLoginPage;

