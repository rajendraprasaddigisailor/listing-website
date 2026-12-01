import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, verifyAdminAuthorization } from '../firebase';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { GirivalamCalendar } from '../components/GirivalamCalendar';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';

export const GirivalamCalendarPage: React.FC = () => {
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const title = 'Girivalam Calendar | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Official Tiruvannamalai Pournami Girivalam calendar with exact full moon timings, auspicious dates, and stay booking assistance.',
      canonicalPath: '/girivalam-calendar/',
    });
    cleanLegacyHash();
    trackPageView('/girivalam-calendar/', title);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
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

    return () => unsubscribe();
  }, []);

  return (
    <div className="app-root">
      <Header onOpenPournamiModal={() => setIsPournamiOpen(true)} />

      <main style={{ minHeight: '80vh' }}>
        {/* Breadcrumb Bar */}
        <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #E5E7EB', padding: '0.85rem 0' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748B' }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Girivalam Calendar</span>
          </div>
        </div>

        {/* Page Intro Heading */}
        <section style={{ padding: '2.5rem 0 0', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: '0.5rem' }}>
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                Pournami Schedule & Timings
              </span>
              <h1 className="section-title">Tiruvannamalai Girivalam Calendar</h1>
              <p className="section-subtitle">
                Plan your 14 km Mount Arunachala pradakshina with verified Pournami start and end timings.
              </p>
            </div>
          </div>
        </section>

        <GirivalamCalendar
          onOpenPournamiModal={() => setIsPournamiOpen(true)}
          isAuthorizedAdmin={isAuthorizedAdmin}
        />
      </main>

      <Footer onNotify={(msg) => setToastMessage(msg)} />

      <Modals
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={null}
        onCloseStay={() => {}}
        selectedListing={null}
        onCloseListing={() => {}}
        selectedRoute={null}
        onCloseRoute={() => {}}
        selectedLingam={null}
        onCloseLingam={() => {}}
        isPassOpen={false}
        onClosePass={() => {}}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};

export default GirivalamCalendarPage;
