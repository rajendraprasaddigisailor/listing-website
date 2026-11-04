'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AdminLogin } from '@/admin/AdminLogin';

export default function AdminLoginClient() {
  const router = useRouter();

  const handleBackToHome = () => {
    router.push('/');
  };

  const handleLoginSuccess = () => {
    router.push('/admin/dashboard/');
  };

  return (
    <AdminLogin
      onBackToHome={handleBackToHome}
      onLoginSuccess={handleLoginSuccess}
    />
  );
}

