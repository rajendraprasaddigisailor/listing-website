import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { AshtaLingam } from '../components/AshtaLingam';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';

export const AshtaLingamPage: React.FC = () => {
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [selectedLingam, setSelectedLingam] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const title = 'Ashta Lingam Guide | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Explore the 8 sacred Ashta Lingam shrines along the 14 km Tiruvannamalai Girivalam path and find your presiding Lingam by Zodiac Rasi.',
      canonicalPath: '/ashta-lingam/',
    });
    cleanLegacyHash();
    trackPageView('/ashta-lingam/', title);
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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Ashta Lingam</span>
          </div>
        </div>

        {/* Page Intro Heading */}
        <section style={{ padding: '2.5rem 0 0', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: '0.5rem' }}>
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                Sacred Girivalam Shrines
              </span>
              <h1 className="section-title">Ashta Lingam &amp; Rasi Guide</h1>
              <p className="section-subtitle">
                Discover the eight cardinal shrines surrounding Mount Arunachala and their associated Moon Signs (Rasi).
              </p>
            </div>
          </div>
        </section>

        <AshtaLingam onOpenLingamModal={(lingamName) => setSelectedLingam(lingamName)} />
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
        selectedLingam={selectedLingam}
        onCloseLingam={() => setSelectedLingam(null)}
        isPassOpen={false}
        onClosePass={() => {}}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};

export default AshtaLingamPage;
