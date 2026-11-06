import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, verifyAdminAuthorization } from '../firebase';
import { AdminDashboard } from '../admin/AdminDashboard';
import { trackPageView } from '../services/analyticsService';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    document.title = 'Admin Dashboard | TVM Yatri';
    trackPageView('/admin/dashboard/', 'Admin Dashboard | TVM Yatri');

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const authResult = await verifyAdminAuthorization(user, true);
          if (authResult.isAuthorized) {
            setIsAuthorized(true);
          } else {
            navigate('/admin/login/');
          }
        } catch {
          navigate('/admin/login/');
        }
      } else {
        navigate('/admin/login/');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleExit = () => {
    navigate('/');
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/admin/login/');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="admin-login-wrapper" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div className="login-spinner" style={{ width: '42px', height: '42px', margin: '0 auto 1.5rem', borderWidth: '3px' }} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Loading Administrator Workspace...</h2>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginTop: '0.5rem' }}>Secure Portal Console</p>
        </div>
      </div>
    );
  }

  if (!currentUser || !isAuthorized) {
    return null;
  }

  return (
    <AdminDashboard
      user={currentUser}
      onExit={handleExit}
      onSignOut={handleSignOut}
    />
  );
};

export default AdminDashboardPage;

