import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, verifyAdminAuthorization } from '../firebase';
import { usePortalContext } from '../context/PortalContext';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { DiscoveryPanel } from '../components/DiscoveryPanel';
import { DirectoryListings } from '../components/DirectoryListings';
import { Accommodations } from '../components/Accommodations';
import { CabServices } from '../components/CabServices';
import { GirivalamCalendar } from '../components/GirivalamCalendar';
import { AshtaLingam } from '../components/AshtaLingam';
import { AnnualPournamiPass } from '../components/AnnualPournamiPass';
import { WhyChoose } from '../components/WhyChoose';
import { TravelGuideFaq } from '../components/TravelGuideFaq';
import { Footer } from '../components/Footer';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { trackPageView } from '../services/analyticsService';
import { scrollToSection, handleInitialScrollTarget } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';
import './HomePage.css';
import type { StayItem, CabRoute, ListingItem } from '../types';

const KolamDivider: React.FC = () => (
  <div className="home-kolam-divider" aria-hidden="true">
    <svg width="100%" height="16" viewBox="0 0 1200 16" preserveAspectRatio="none" fill="none">
      <defs>
        <pattern id="tvmKolamPattern" width="48" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 8 H16 M24 2 L30 8 L24 14 L18 8 Z M32 8 H48" stroke="#9B2C1D" strokeWidth="1.2" />
          <circle cx="24" cy="8" r="1.8" fill="#1F2A44" />
        </pattern>
      </defs>
      <rect width="1200" height="16" fill="url(#tvmKolamPattern)" />
    </svg>
  </div>
);

export const HomePage: React.FC = () => {
  const { cabs } = usePortalContext();
  const [, setCurrentUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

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
    const title = 'Tiruvannamalai Stays, Cabs & Girivalam Directory | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Official pilgrimage directory for Tiruvannamalai. Discover peaceful stays, verified cab services, Pournami Girivalam calendar dates, and Ashta Lingam spiritual guides around Mount Arunachala.',
      canonicalPath: '/',
    });
    trackPageView('/', title);
    handleInitialScrollTarget();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const authResult = await verifyAdminAuthorization(user, true);
          setIsAuthorizedAdmin(authResult.isAuthorized);
        } catch {
          setIsAuthorizedAdmin(false);
        }
      } else {
        setIsAuthorizedAdmin(false);
      }
    });

    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Subtle 250ms fade-up once on scroll for Home sections
    const sections = Array.from(document.querySelectorAll('.home-temple-page main > section:not(.hero-section)'));
    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('home-section-visible');
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
      sections.forEach((sec) => observer?.observe(sec));
    } else {
      sections.forEach((sec) => sec.classList.add('home-section-visible'));
    }

    return () => {
      unsubscribe();
      window.removeEventListener('scroll', handleScroll);
      observer?.disconnect();
    };
  }, []);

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
    const matched = cabs.find((r) => r.title.includes(routeName) || routeName.includes(r.id));
    if (matched) {
      setSelectedRoute(matched);
    } else {
      setSelectedRoute({
        id: 'custom',
        slug: 'custom-pilgrim-cab',
        title: routeName,
        pickup: 'Custom Outstation Route',
        distance: 'Direct Highway',
        duration: 'On Schedule',
        highway: 'Highway Route',
        highlight: 'Personalized door-to-door transfer',
        badge: 'Custom Pilgrim Cab',
        fareEst: 'Custom Quote',
        image: '/assets/images/cab-travel.webp',
        vehicleTypes: ['Sedan', 'Ertiga', 'Innova Crysta'],
      });
    }
  };

  return (
    <div className="app-root home-temple-page">
      {/* 1. Header & Navigation */}
      <Header onOpenPournamiModal={() => setIsPournamiOpen(true)} />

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

        <KolamDivider />

        {/* 4. Complete City Directory Listings */}
        <DirectoryListings
          isHomePage
          onSelectListing={(listing) => setSelectedListing(listing)}
        />

        <KolamDivider />

        {/* 5. Featured Pilgrim Accommodations */}
        <Accommodations
          isHomePage
          selectedFilter={staysFilter}
          onSelectStay={(stay) => setSelectedStay(stay)}
          onOpenPournamiModal={() => setIsPournamiOpen(true)}
        />

        <KolamDivider />

        {/* 6. Cab & Taxi Services */}
        <CabServices
          isHomePage
          onSelectRoute={(route) => setSelectedRoute(route)}
          onOpenGeneralCabModal={handleOpenGeneralCabModal}
        />

        <KolamDivider />

        {/* 7. Auspicious Girivalam Calendar */}
        <GirivalamCalendar
          isHomePage
          onOpenPournamiModal={() => setIsPournamiOpen(true)}
          isAuthorizedAdmin={isAuthorizedAdmin}
        />

        <KolamDivider />

        {/* 8. Ashta Lingam & Zodiac Rasi Guide */}
        <AshtaLingam
          onOpenLingamModal={(lingamName) => setSelectedLingam(lingamName)}
        />

        <KolamDivider />

        {/* 9. Annual Pournami Pass Membership Program */}
        <AnnualPournamiPass
          isHomePage
          onOpenPassModal={() => setIsPassOpen(true)}
        />

        <KolamDivider />

        {/* 10. Why Use This Portal (Trust Highlights) */}
        <WhyChoose />

        <KolamDivider />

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
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {/* Floating Animated Dock Navigation */}
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />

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
};

export default HomePage;

