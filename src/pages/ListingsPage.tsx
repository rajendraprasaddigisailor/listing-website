import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { DirectoryListings } from '../components/DirectoryListings';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';
import type { ListingItem } from '../types';

export const ListingsPage: React.FC = () => {
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const title = 'Directory Listings | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Browse verified hotels, lodges, homestays, ashrams, and pilgrim travel services in Tiruvannamalai near Arunachaleswarar Temple and Girivalam Road.',
      canonicalPath: '/listings/',
    });
    cleanLegacyHash();
    trackPageView('/listings/', title);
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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Listings</span>
          </div>
        </div>

        {/* Page Intro Heading */}
        <section style={{ padding: '2.5rem 0 0', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: '1rem' }}>
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
                Complete Pilgrim Directory
              </span>
              <h1 className="section-title">Tiruvannamalai Verified Directory Listings</h1>
              <p className="section-subtitle">
                Search and filter verified hotels, lodges, homestays, and local services across Tiruvannamalai.
              </p>
            </div>
          </div>
        </section>

        <DirectoryListings onSelectListing={(listing) => setSelectedListing(listing)} />
      </main>

      <Footer onNotify={(msg) => setToastMessage(msg)} />

      <Modals
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={null}
        onCloseStay={() => {}}
        selectedListing={selectedListing}
        onCloseListing={() => setSelectedListing(null)}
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

export default ListingsPage;
