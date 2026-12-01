import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { CabServices } from '../components/CabServices';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { CAB_HUBS } from '../data/hubConfig';
import { usePortalContext } from '../context/PortalContext';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';
import type { CabRoute } from '../types';

export const CabsPage: React.FC = () => {
  const { cabs } = usePortalContext();
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<CabRoute | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const title = 'Cab Services & Taxi Booking | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Book verified airport taxis, Chennai and Bangalore highway cabs, and local Tiruvannamalai Girivalam auto tours with TVM Yatri.',
      canonicalPath: '/cabs/',
    });
    cleanLegacyHash();
    trackPageView('/cabs/', title);
  }, []);

  const handleOpenGeneralCabModal = () => {
    if (cabs.length > 0) {
      setSelectedRoute(cabs[0]);
    }
  };

  return (
    <div className="app-root">
      {/* 1. Header Navigation */}
      <Header onOpenPournamiModal={() => setIsPournamiOpen(true)} />

      <main style={{ minHeight: '80vh' }}>
        {/* Breadcrumb Bar */}
        <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #E5E7EB', padding: '0.85rem 0' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748B' }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Cabs</span>
          </div>
        </div>

        {/* 2. Browse By Route & Area Section */}
        <section style={{ padding: '3.5rem 0 2rem', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header">
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13"></rect>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 8"></polygon>
                  <circle cx="5.5" cy="18.5" r="2.5"></circle>
                  <circle cx="18.5" cy="18.5" r="2.5"></circle>
                </svg>
                Browse Cabs By Route & Service
              </span>
              <h1 className="section-title">Verified Cab & Taxi Services in Tiruvannamalai</h1>
              <p className="section-subtitle">
                Explore dedicated route hubs for airport taxi transfers, interstate highway cabs, local auto rides, and Girivalam tours.
              </p>
            </div>

            {/* Hub Cards Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '1.25rem',
                marginBottom: '3rem',
              }}
            >
              {Object.values(CAB_HUBS).map((hub) => (
                <Link
                  key={hub.slug}
                  to={`/cabs/${hub.slug}/`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '1.25rem',
                    backgroundColor: '#ffffff',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                    borderRadius: 'var(--radius-md, 10px)',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#16A34A',
                      }}
                    />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                      Route Hub
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.45rem', lineHeight: 1.35 }}>
                    {hub.h1.replace(/^Cabs\s*from\s*/i, '').replace(/^Tiruvannamalai\s*to\s*/i, 'To ')}
                  </h3>

                  <p style={{ fontSize: '0.825rem', color: '#64748B', lineHeight: 1.5, marginBottom: '0.85rem' }}>
                    {hub.metaDescription.substring(0, 85)}...
                  </p>

                  <span
                    style={{
                      marginTop: 'auto',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: '#16A34A',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <span>View Cabs & Fares</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Cab Services Component */}
        <CabServices
          onSelectRoute={(route) => setSelectedRoute(route)}
          onOpenGeneralCabModal={handleOpenGeneralCabModal}
        />
      </main>

      {/* Footer */}
      <Footer onNotify={(msg) => setToastMessage(msg)} />

      {/* Modals Layer */}
      <Modals
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={null}
        onCloseStay={() => {}}
        selectedListing={null}
        onCloseListing={() => {}}
        selectedRoute={selectedRoute}
        onCloseRoute={() => setSelectedRoute(null)}
        selectedLingam={null}
        onCloseLingam={() => {}}
        isPassOpen={false}
        onClosePass={() => {}}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      {/* Toast Feedback */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {/* Floating Animated Dock Navigation */}
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};

export default CabsPage;

