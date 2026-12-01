import React from 'react';
import { Link } from './Link';
import type { CabRoute } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { trackClickEvent, trackEvent } from '../services/analyticsService';
import { slugify } from '../utils/slugUtils';

interface CabServicesProps {
  onSelectRoute: (route: CabRoute) => void;
  onOpenGeneralCabModal: () => void;
  isHomePage?: boolean;
}

export const CabServices: React.FC<CabServicesProps> = ({ onSelectRoute, onOpenGeneralCabModal, isHomePage = false }) => {
  const { cabs } = usePortalContext();

  const activeCabs = cabs.filter(c => c.status !== 'Inactive');

  return (
    <section className="cabs-section" id="cabs">
      <div className="container">
        
        <div className="section-header">
          <span className="section-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon></svg>
            Pilgrim Transit & Outstation Taxi
          </span>
          <h2 className="section-title">{isHomePage ? 'Cab & Taxi Services' : 'Verified Cab & Taxi Services'}</h2>
          <p className="section-subtitle">
            Fixed-tariff airport transfers from Chennai (MAA) and Bangalore (BLR), Katpadi railway pickups, and local Girivalam transport with courteous local drivers.
          </p>
        </div>

        {activeCabs.length === 0 ? (
          <div 
            className="cab-empty-state-card"
            style={{
              textAlign: 'center',
              padding: '3.5rem 1.5rem',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 'var(--radius-lg, 12px)',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
              maxWidth: '680px',
              margin: '1.5rem auto 2.5rem'
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: '#F0FDF4',
                color: '#16A34A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
                border: '1px solid #BBF7D0'
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="1" y="3" width="15" height="13"></rect>
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
              </svg>
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.65rem' }}>
              Cab options coming soon, contact us on WhatsApp
            </h3>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '540px', margin: '0 auto 1.75rem' }}>
              We are currently onboarding verified local taxi operators and airport transfer partners. Need immediate travel assistance or customized pilgrimage pickup?
            </p>
            <a
              href="https://wa.me/?text=Vanakkam%20TVM%20Yatri%2C%20I%20am%20looking%20for%20cab%20options%20in%20Tiruvannamalai"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                textDecoration: 'none',
                padding: '0.75rem 1.75rem'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              <span>Contact us on WhatsApp</span>
            </a>
          </div>
        ) : (
          <div className="routes-grid">
            {activeCabs.map((route) => {
              const slug = route.slug || slugify(route.title);
              const detailHref = `/travels/${slug}/`;

              return (
                <article key={route.id} className="route-card">
                  <Link href={detailHref} className="route-card-media" style={{ display: 'block', textDecoration: 'none' }}>
                    <img src={route.image} alt={route.title} loading="lazy" decoding="async" />
                    <span className="route-badge">{route.badge}</span>
                  </Link>
                  <div className="route-card-body">
                    <h3 className="route-name">
                      <Link href={detailHref} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {route.title}
                      </Link>
                    </h3>
                    <ul className="route-details-list">
                      <li>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        {route.distance} • {route.duration} ({route.highway})
                      </li>
                      <li>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path></svg>
                        {route.highlight}
                      </li>
                      <li>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        Toll, parking, and driver allowances transparently quoted
                      </li>
                    </ul>
                    <div className="vehicle-types-chip">
                      {route.vehicleTypes.map((type, idx) => (
                        <span key={idx} className="vehicle-chip">{type}</span>
                      ))}
                    </div>
                    <div className="route-card-footer">
                      <div className="route-fare-est">
                        Estimated One-Way
                        <strong>{route.fareEst}</strong>
                      </div>
                      <Link 
                        href={detailHref}
                        className="btn-route-action"
                        onClick={() => {
                          trackClickEvent({
                            listing_id: route.id,
                            listing_name: route.title,
                            listing_type: 'cab',
                            event_type: 'book_click',
                            property_slug: slug,
                            category: 'Taxi / Cab Services',
                            zone: 'Transit Hub',
                          });
                        }}
                        style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        Explore Route
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="section-cta-center">
          <button className="btn-outline-lg" onClick={() => {
            trackEvent('cab_enquiry_click', {
              category: 'Taxi / Cab Services',
              source_page: typeof window !== 'undefined' ? window.location.pathname : '/cabs/'
            });
            onOpenGeneralCabModal();
          }}>
            <span>Explore All Cab Services & Get Quote</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

      </div>
    </section>
  );
};
