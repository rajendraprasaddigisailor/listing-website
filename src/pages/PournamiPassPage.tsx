import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { AnnualPournamiPass } from '../components/AnnualPournamiPass';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';

export const PournamiPassPage: React.FC = () => {
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [isPassOpen, setIsPassOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const title = 'Annual Pournami Pass | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Annual Pournami Pilgrimage Desk for regular Tiruvannamalai devotees: advance Pournami stay coordination, transit, and local guidance.',
      canonicalPath: '/pournami-pass/',
    });
    cleanLegacyHash();
    trackPageView('/pournami-pass/', title);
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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Pournami Pass</span>
          </div>
        </div>

        {/* Page Intro Heading */}
        <section style={{ padding: '2.5rem 0 0', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: '0.5rem' }}>
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z"></path>
                </svg>
                Monthly Girivalam Facilitation
              </span>
              <h1 className="section-title">Annual Pournami Pass &amp; Pilgrimage Desk</h1>
              <p className="section-subtitle">
                Dedicated year-round stay and travel coordination for devotees visiting every Full Moon Girivalam.
              </p>
            </div>
          </div>
        </section>

        <AnnualPournamiPass onOpenPassModal={() => setIsPassOpen(true)} />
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
        isPassOpen={isPassOpen}
        onClosePass={() => setIsPassOpen(false)}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};

export default PournamiPassPage;
