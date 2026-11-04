'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, verifyAdminAuthorization } from '@/firebase';
import { AdminDashboard } from '@/admin/AdminDashboard';

export default function AdminDashboardClient() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const authResult = await verifyAdminAuthorization(user, true);
          if (authResult.isAuthorized) {
            setIsAuthorized(true);
          } else {
            router.push('/admin/login/');
          }
        } catch {
          router.push('/admin/login/');
        }
      } else {
        router.push('/admin/login/');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleExit = () => {
    router.push('/');
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/admin/login/');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0F172A', color: '#FFFFFF' }}>
        <p>Loading Admin Workspace...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <AdminDashboard
      user={currentUser}
      onExit={handleExit}
      onSignOut={handleSignOut}
    />
  );
}

