'use client';

import React from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { PortalProvider } from '@/context/PortalContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <PortalProvider>
        {children}
      </PortalProvider>
    </ThemeProvider>
  );
}

