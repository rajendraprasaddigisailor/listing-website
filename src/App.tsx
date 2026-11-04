import { useState, useEffect, lazy, Suspense } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, verifyAdminAuthorization, AUTHORIZED_ADMIN_EMAIL } from './firebase';
import { ThemeProvider } from './context/ThemeContext';
import { PortalProvider, usePortalContext } from './context/PortalContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { DiscoveryPanel } from './components/DiscoveryPanel';
import { DirectoryListings } from './components/DirectoryListings';
import { Accommodations } from './components/Accommodations';
import { CabServices } from './components/CabServices';
import { GirivalamCalendar } from './components/GirivalamCalendar';
import { AshtaLingam } from './components/AshtaLingam';
import { AnnualPournamiPass } from './components/AnnualPournamiPass';
import { WhyChoose } from './components/WhyChoose';
import { TravelGuideFaq } from './components/TravelGuideFaq';
import { Footer } from './components/Footer';
import { Modals } from './components/Modals';
import { Toast } from './components/Toast';
import { DockNavigation } from './components/DockNavigation';
import { trackPageView } from './services/analyticsService';
import type { StayItem, CabRoute, ListingItem } from './types';

// Performance: Code-split Admin modules so public visitors do not download admin code
const AdminDashboard = lazy(() => 
  import('./admin/AdminDashboard').then(m => ({ default: m.AdminDashboard }))
);
const AdminLogin = lazy(() => 
  import('./admin/AdminLogin').then(m => ({ default: m.AdminLogin }))
);

const AdminLoadingFallback = () => (
  <div className="admin-login-wrapper" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ textAlign: 'center', color: '#fff' }}>
      <div className="login-spinner" style={{ width: '42px', height: '42px', margin: '0 auto 1.5rem', borderWidth: '3px' }}></div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Loading Administrator Workspace...</h2>
      <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginTop: '0.5rem' }}>Secure Portal Console</p>
    </div>
  </div>
);

const getRoutePageInfo = (route: 'home' | 'admin-login' | 'admin-dashboard') => {
  let pagePath = window.location.pathname;
  if (window.location.hash) {
    pagePath += window.location.hash;
  }
  let pageTitle = document.title || 'TVM Yatri';

  if (route === 'admin-login') {
    pagePath = '/admin/login';
    pageTitle = 'Admin Login | TVM Yatri';
  } else if (route === 'admin-dashboard') {
    pagePath = '/admin/dashboard';
    pageTitle = 'Admin Dashboard | TVM Yatri';
  } else if (route === 'home') {
    if (!window.location.hash || window.location.hash === '#') {
      pagePath = '/';
      pageTitle = 'TVM Yatri - Tiruvannamalai Stays, Cabs & Darshan Portal';
    }
  }
  return { pagePath, pageTitle };
};


function PortalApp() {
  const { cabs } = usePortalContext();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [authDeniedReason, setAuthDeniedReason] = useState<string | null>(null);

  // Routing State: /admin/login is the Admin Login page, /admin/dashboard is the Admin Dashboard
  const [currentRoute, setCurrentRoute] = useState<'home' | 'admin-login' | 'admin-dashboard'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash;
      if (path === '/admin/dashboard' || hash === '#admin-dashboard' || hash === '#dashboard') {
        return 'admin-dashboard';
      }
      if (path === '/admin' || path === '/admin/login' || hash === '#admin' || hash === '#admin-login' || hash === '#login') {
        return 'admin-login';
      }
      if (path.startsWith('/admin')) {
        return 'admin-dashboard';
      }
    }
    return 'home';
  });

  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [isPassOpen, setIsPassOpen] = useState(false);
  const [selectedStay, setSelectedStay] = useState<StayItem | null>(null);
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<CabRoute | null>(null);
  const [selectedLingam, setSelectedLingam] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [staysFilter, setStaysFilter] = useState('all');
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const authResult = await verifyAdminAuthorization(user, true);
          setIsAuthorizedAdmin(authResult.isAuthorized);
          if (!authResult.isAuthorized) {
            setAuthDeniedReason(authResult.errorMessage || 'Access Denied: Account is not an authorized administrator.');
          } else {
            setAuthDeniedReason(null);
          }
        } catch (err) {
          setIsAuthorizedAdmin(false);
          setAuthDeniedReason('Unable to verify administrator permissions.');
        }
      } else {
        setIsAuthorizedAdmin(false);
        setAuthDeniedReason(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // 1. Intercept pushState and replaceState so programmatic navigation emits 'locationchange'
    const origPushState = window.history.pushState;
    const origReplaceState = window.history.replaceState;

    window.history.pushState = function (...args) {
      const result = origPushState.apply(this, args);
      window.dispatchEvent(new Event('locationchange'));
      return result;
    };

    window.history.replaceState = function (...args) {
      const result = origReplaceState.apply(this, args);
      window.dispatchEvent(new Event('locationchange'));
      return result;
    };

    // 2. Navigation handler for popstate, hashchange, and locationchange
    const handleRouteChange = () => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/';
      const hash = window.location.hash;
      let newRoute: 'home' | 'admin-login' | 'admin-dashboard' = 'home';

      if (path === '/admin/dashboard' || hash === '#admin-dashboard' || hash === '#dashboard') {
        newRoute = 'admin-dashboard';
      } else if (path === '/admin' || path === '/admin/login' || hash === '#admin' || hash === '#admin-login' || hash === '#login') {
        if (path === '/admin') {
          origReplaceState.call(window.history, null, '', '/admin/login');
        }
        newRoute = 'admin-login';
      } else if (path.startsWith('/admin')) {
        newRoute = 'admin-dashboard';
      } else {
        newRoute = 'home';
      }

      setCurrentRoute(newRoute);

      const { pagePath, pageTitle } = getRoutePageInfo(newRoute);
      trackPageView(pagePath, pageTitle);
    };

    // 3. Track initial page_view on mount (listeners not yet attached, preventing double-fires)
    const { pagePath, pageTitle } = getRoutePageInfo(currentRoute);
    trackPageView(pagePath, pageTitle);

    // 4. Attach navigation listeners for future route & hash changes
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('locationchange', handleRouteChange);

    // 5. Cleanup on unmount: restore history functions and remove listeners (handles StrictMode cleanly)
    return () => {
      window.history.pushState = origPushState;
      window.history.replaceState = origReplaceState;
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('locationchange', handleRouteChange);
    };
  }, []);

  // Protect admin dashboard from unauthenticated visits
  useEffect(() => {
    if (!isAuthLoading && currentRoute === 'admin-dashboard' && !currentUser) {
      window.history.replaceState(null, '', '/admin/login');
      setCurrentRoute('admin-login');
      setAuthDeniedReason('Please sign in with your authorized administrator account to access the dashboard.');
    }
  }, [isAuthLoading, currentRoute, currentUser]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleExitAdmin = () => {
    if (window.location.hash) {
      window.location.hash = '';
    }
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState(null, '', '/');
    }
    setCurrentRoute('home');
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Sign out notice:', e);
    }
    setCurrentUser(null);
    setIsAuthorizedAdmin(false);
    setAuthDeniedReason(null);
    if (window.location.hash) {
      window.location.hash = '';
    }
    // Replace state so pressing Back cannot return to dashboard
    window.history.replaceState(null, '', '/admin/login');
    setCurrentRoute('admin-login');
  };

  const handleRefreshPermissions = async () => {
    if (!currentUser) return;
    setIsAuthLoading(true);
    try {
      await currentUser.getIdToken(true);
      const authResult = await verifyAdminAuthorization(currentUser, true);
      setIsAuthorizedAdmin(authResult.isAuthorized);
      if (!authResult.isAuthorized) {
        setAuthDeniedReason(authResult.errorMessage || 'Access Denied: Account is not an authorized administrator.');
      } else {
        setAuthDeniedReason(null);
      }
    } catch (e: any) {
      setAuthDeniedReason(e?.message || 'Failed to refresh token permissions.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLoginSuccess = async (user: User) => {
    setCurrentUser(user);
    try {
      const authResult = await verifyAdminAuthorization(user, true);
      if (authResult.isAuthorized) {
        setIsAuthorizedAdmin(true);
        setAuthDeniedReason(null);
        window.history.pushState(null, '', '/admin/dashboard');
        setCurrentRoute('admin-dashboard');
        return;
      } else {
        setIsAuthorizedAdmin(false);
        setAuthDeniedReason(authResult.errorMessage || 'Access Denied: Account is not an authorized administrator.');
        await signOut(auth);
        setCurrentUser(null);
      }
    } catch {
      setIsAuthorizedAdmin(false);
      setAuthDeniedReason('Unable to verify administrator permissions.');
      await signOut(auth);
      setCurrentUser(null);
    }
    window.history.replaceState(null, '', '/admin/login');
    setCurrentRoute('admin-login');
  };

  // 1. Admin Login Page (/admin/login)
  if (currentRoute === 'admin-login') {
    return (
      <Suspense fallback={<AdminLoadingFallback />}>
        <AdminLogin 
          onBackToHome={handleExitAdmin} 
          onLoginSuccess={handleLoginSuccess}
          initialError={authDeniedReason || undefined}
        />
      </Suspense>
    );
  }

  // 2. Admin Dashboard (/admin/dashboard or other admin routes)
  if (currentRoute === 'admin-dashboard') {
    // Loading state while Firebase authenticates
    if (isAuthLoading) {
      return (
        <div className="admin-login-wrapper" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#fff' }}>
            <div className="login-spinner" style={{ width: '42px', height: '42px', margin: '0 auto 1.5rem', borderWidth: '3px' }}></div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Verifying Administrator Credentials...</h2>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginTop: '0.5rem' }}>Checking custom claim permissions for tvmyatri@gmail.com</p>
          </div>
        </div>
      );
    }

    // Unauthenticated visitor -> Redirect to Admin Login
    if (!currentUser) {
      window.history.replaceState(null, '', '/admin/login');
      return (
        <Suspense fallback={<AdminLoadingFallback />}>
          <AdminLogin 
            onBackToHome={handleExitAdmin} 
            onLoginSuccess={handleLoginSuccess}
            initialError="Please sign in with your authorized administrator account to access the dashboard."
          />
        </Suspense>
      );
    }

    // Customer is logged in, but is NOT authorized admin -> Show Access Denied
    if (!isAuthorizedAdmin) {
      return (
        <div className="admin-login-wrapper" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="admin-login-card" style={{ maxWidth: '480px', textAlign: 'center' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#FEE2E2', color: '#DC2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.5rem' }}>Access Denied</h2>
            <p style={{ color: '#FCA5A5', fontSize: '0.92rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              {authDeniedReason || `Logged in as: ${currentUser.email}. This account is not authorized as an administrator. Access is restricted to ${AUTHORIZED_ADMIN_EMAIL} with verified admin custom claims.`}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={handleRefreshPermissions} 
                className="btn-admin-action"
                style={{ backgroundColor: '#D97706', color: '#FFFFFF', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                title="Refresh token to pull updated custom claims from Firebase"
              >
                🔄 Refresh Permissions
              </button>
              <button 
                onClick={handleSignOut} 
                className="btn-admin-action"
                style={{ backgroundColor: '#EF4444', color: '#FFFFFF', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
              >
                Sign Out & Switch Account
              </button>
              <button 
                onClick={handleExitAdmin} 
                className="btn-admin-action btn-admin-secondary"
                style={{ padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer' }}
              >
                Back to Website
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Authenticated & Verified Administrator
    return (
      <Suspense fallback={<AdminLoadingFallback />}>
        <AdminDashboard 
          user={currentUser} 
          onExit={handleExitAdmin} 
          onSignOut={handleSignOut} 
        />
      </Suspense>
    );
  }

  // 3. Public Website
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchStays = (location: string, type: string) => {
    if (type !== 'any') {
      setStaysFilter(type);
    } else if (location !== 'all') {
      setStaysFilter(location);
    } else {
      setStaysFilter('all');
    }
    scrollToSection('stays');
  };

  const handleOpenGeneralCabModal = () => {
    if (cabs.length > 0) {
      setSelectedRoute(cabs[0]);
    }
  };

  const handleOpenCustomCabRoute = (routeName: string) => {
    const matched = cabs.find(r => r.title.includes(routeName) || routeName.includes(r.id));
    if (matched) {
      setSelectedRoute(matched);
    } else {
      setSelectedRoute({
        id: 'custom',
        title: routeName,
        pickup: 'Custom Outstation Route',
        distance: 'Direct Highway',
        duration: 'On Schedule',
        highway: 'Highway Route',
        highlight: 'Personalized door-to-door transfer',
        badge: 'Custom Pilgrim Cab',
        fareEst: 'Custom Quote',
        image: '/assets/images/cab-travel.jpg',
        vehicleTypes: ['Sedan', 'Ertiga', 'Innova Crysta']
      });
    }
  };

  return (
    <div className="app-root">
      {/* 1. Header & Navigation */}
      <Header 
        onOpenPournamiModal={() => setIsPournamiOpen(true)}
      />

      <main>
        {/* 2. Hero Section */}
        <Hero 
          onExploreStaysClick={() => scrollToSection('stays')}
          onPlanGirivalamClick={() => scrollToSection('girivalam')}
        />

        {/* 3. Quick Search and Discovery Panel */}
        <DiscoveryPanel 
          onSearchStays={handleSearchStays}
          onOpenCabModal={handleOpenCustomCabRoute}
          onJumpToGirivalam={() => scrollToSection('girivalam')}
        />

        {/* 4. Complete City Directory Listings */}
        <DirectoryListings 
          onSelectListing={(listing) => setSelectedListing(listing)}
        />

        {/* 5. Featured Pilgrim Accommodations */}
        <Accommodations 
          selectedFilter={staysFilter}
          onSelectStay={(stay) => setSelectedStay(stay)}
          onOpenPournamiModal={() => setIsPournamiOpen(true)}
        />

        {/* 6. Cab & Taxi Services */}
        <CabServices 
          onSelectRoute={(route) => setSelectedRoute(route)}
          onOpenGeneralCabModal={handleOpenGeneralCabModal}
        />

        {/* 7. Auspicious Girivalam Calendar */}
        <GirivalamCalendar 
          onOpenPournamiModal={() => setIsPournamiOpen(true)}
          isAuthorizedAdmin={isAuthorizedAdmin}
        />

        {/* 8. Ashta Lingam & Zodiac Rasi Guide */}
        <AshtaLingam 
          onOpenLingamModal={(lingamName) => setSelectedLingam(lingamName)}
        />

        {/* 9. Annual Pournami Pass Membership Program */}
        <AnnualPournamiPass 
          onOpenPassModal={() => setIsPassOpen(true)}
        />

        {/* 10. Why Use This Portal (Trust Highlights) */}
        <WhyChoose />

        {/* 11. Travel Guide and FAQ */}
        <TravelGuideFaq />
      </main>

      {/* 12. Footer with Contact & Enquiry Submission */}
      <Footer onNotify={(msg) => setToastMessage(msg)} />

      {/* Modals Layer */}
      <Modals 
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={selectedStay}
        onCloseStay={() => setSelectedStay(null)}
        selectedListing={selectedListing}
        onCloseListing={() => setSelectedListing(null)}
        selectedRoute={selectedRoute}
        onCloseRoute={() => setSelectedRoute(null)}
        selectedLingam={selectedLingam}
        onCloseLingam={() => setSelectedLingam(null)}
        isPassOpen={isPassOpen}
        onClosePass={() => setIsPassOpen(false)}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      {/* Toast Feedback */}
      <Toast 
        message={toastMessage} 
        onClose={() => setToastMessage(null)} 
      />

      {/* Floating Animated Dock Navigation */}
      <DockNavigation 
        onOpenPournamiModal={() => setIsPournamiOpen(true)} 
      />

      {/* Back to Top Button */}
      {showBackToTop && (
        <button 
          className="back-to-top show" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
      )}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <PortalProvider>
        <PortalApp />
      </PortalProvider>
    </ThemeProvider>
  );
}

export default App;
