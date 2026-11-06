import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { PortalProvider } from './context/PortalContext';
import { HomePage } from './pages/HomePage';
import { StaysPage } from './pages/StaysPage';
import { CabsPage } from './pages/CabsPage';
import { StayHubPage } from './pages/StayHubPage';
import { CabHubPage } from './pages/CabHubPage';
import { HotelDetailPage } from './pages/HotelDetailPage';
import { TravelDetailPage } from './pages/TravelDetailPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    try {
      const scrollTarget = sessionStorage.getItem('scrollTarget');
      if (!scrollTarget) {
        window.scrollTo(0, 0);
      }
    } catch {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <ThemeProvider>
      <PortalProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* 1. Home Portal */}
            <Route path="/" element={<HomePage />} />

            {/* 2. Stays & Accommodations */}
            <Route path="/stays" element={<StaysPage />} />
            <Route path="/stays/" element={<StaysPage />} />
            <Route path="/stays/:slug" element={<StayHubPage />} />
            <Route path="/stays/:slug/" element={<StayHubPage />} />

            {/* 3. Cabs & Transport Services */}
            <Route path="/cabs" element={<CabsPage />} />
            <Route path="/cabs/" element={<CabsPage />} />
            <Route path="/cabs/:slug" element={<CabHubPage />} />
            <Route path="/cabs/:slug/" element={<CabHubPage />} />

            {/* 4. Individual Detail Pages */}
            <Route path="/hotels/:slug" element={<HotelDetailPage />} />
            <Route path="/hotels/:slug/" element={<HotelDetailPage />} />
            <Route path="/travels/:slug" element={<TravelDetailPage />} />
            <Route path="/travels/:slug/" element={<TravelDetailPage />} />

            {/* 5. Administrator Workspace */}
            <Route path="/admin" element={<AdminLoginPage />} />
            <Route path="/admin/" element={<AdminLoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/login/" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/dashboard/" element={<AdminDashboardPage />} />

            {/* 6. 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </PortalProvider>
    </ThemeProvider>
  );
}

export default App;

