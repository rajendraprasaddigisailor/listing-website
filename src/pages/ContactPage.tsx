import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Modals } from '../components/Modals';
import { Toast } from '../components/Toast';
import { DockNavigation } from '../components/DockNavigation';
import { usePortalContext } from '../context/PortalContext';
import { siteConfig } from '../config/siteConfig';
import { trackPageView } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';

export const ContactPage: React.FC = () => {
  const { settings, siteContent } = usePortalContext();
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const title = 'Contact & Pilgrim Desk | TVM Yatri';
    updatePageMeta({
      title,
      description: 'Contact TVM Yatri Tiruvannamalai Pilgrim Support Desk at 517, Thamarai Nagar, Thiruvannamalai 606601 for stay enquiries, cabs, and Girivalam guidance.',
      canonicalPath: '/contact/',
    });
    cleanLegacyHash();
    trackPageView('/contact/', title);
  }, []);

  return (
    <div className="app-root">
      <Header onOpenPournamiModal={() => setIsPournamiOpen(true)} />

      <main>
        {/* Breadcrumb Bar */}
        <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #E5E7EB', padding: '0.85rem 0' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748B' }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Contact</span>
          </div>
        </div>

        {/* Contact Overview Cards */}
        <section style={{ padding: '3.5rem 0 2.5rem', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <div className="section-header">
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                Pilgrim Assistance
              </span>
              <h1 className="section-title">Contact TVM Yatri Pilgrim Desk</h1>
              <p className="section-subtitle">
                Reach our local Tiruvannamalai coordination team for stay bookings, Pournami room availability, or outstation cab transfers.
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '1.25rem',
                marginTop: '1.5rem',
              }}
            >
              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: 'var(--radius-md, 10px)',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Pilgrim Support Helpline
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0F172A' }}>
                  {settings.supportPhone || siteConfig.supportPhone || 'Available via WhatsApp & Email'}
                </div>
              </div>

              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: 'var(--radius-md, 10px)',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Office Address
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: '#0F172A', lineHeight: 1.55 }}>
                  517, Thamarai Nagar,<br />
                  Thiruvannamalai - 606601
                </div>
              </div>

              <div
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: 'var(--radius-md, 10px)',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Email Assistance
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A' }}>
                  {settings.email || siteContent.portalEmail || siteConfig.email}
                </div>
              </div>
            </div>
          </div>
        </section>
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

export default ContactPage;
