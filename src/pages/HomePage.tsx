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
import type { StayItem, CabRoute, ListingItem } from '../types';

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

    return () => {
      unsubscribe();
      window.removeEventListener('scroll', handleScroll);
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
    <div className="app-root">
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

