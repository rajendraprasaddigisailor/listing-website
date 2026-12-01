import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Accommodations } from '../components/Accommodations';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { STAY_HUBS } from '../data/hubConfig';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';
import type { StayItem } from '../types';

export const StaysPage: React.FC = () => {
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [selectedStay, setSelectedStay] = useState<StayItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const title = 'Stays & Accommodations in Tiruvannamalai | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Find verified hotels, lodges, homestays, and ashrams in Tiruvannamalai near Arunachaleswarar Temple, Sri Ramanasramam, and Girivalam Road.',
      canonicalPath: '/stays/',
    });
    cleanLegacyHash();
    trackPageView('/stays/', title);
  }, []);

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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Stays</span>
          </div>
        </div>

        {/* 2. Browse By Area Section */}
        <section style={{ padding: '3.5rem 0 2rem', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header">
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                Browse By Area & Zone
              </span>
              <h1 className="section-title">Pilgrim Accommodations in Tiruvannamalai</h1>
              <p className="section-subtitle">
                Explore dedicated area hubs to find verified stays near the temple, along the sacred Girivalam path, or peaceful ashrams.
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
              {Object.values(STAY_HUBS).map((hub) => (
                <Link
                  key={hub.slug}
                  to={`/stays/${hub.slug}/`}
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
                        backgroundColor: 'var(--primary-color, #E11D48)',
                      }}
                    />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                      Stay Hub
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.45rem', lineHeight: 1.35 }}>
                    {hub.h1.replace(/^Stays\s*Near\s*/i, '').replace(/^Hotels\s*&?\s*Resorts\s*on\s*/i, '')}
                  </h3>

                  <p style={{ fontSize: '0.825rem', color: '#64748B', lineHeight: 1.5, marginBottom: '0.85rem' }}>
                    {hub.metaDescription.substring(0, 85)}...
                  </p>

                  <span
                    style={{
                      marginTop: 'auto',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'var(--primary-color, #E11D48)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <span>Explore Area</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Accommodations Filter Component */}
        <Accommodations
          selectedFilter={filter}
          onSelectStay={(stay) => setSelectedStay(stay)}
          onOpenPournamiModal={() => setIsPournamiOpen(true)}
        />
      </main>

      {/* Footer */}
      <Footer onNotify={(msg) => setToastMessage(msg)} />

      {/* Modals Layer */}
      <Modals
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={selectedStay}
        onCloseStay={() => setSelectedStay(null)}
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

      {/* Toast Feedback */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {/* Floating Animated Dock Navigation */}
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};

export default StaysPage;

