import React from 'react';
import { Link } from './Link';
import type { CabRoute } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { trackClickEvent } from '../services/analyticsService';
import { slugify } from '../utils/slugUtils';

interface CabServicesProps {
  onSelectRoute: (route: CabRoute) => void;
  onOpenGeneralCabModal: () => void;
}

export const CabServices: React.FC<CabServicesProps> = ({ onSelectRoute, onOpenGeneralCabModal }) => {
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
          <h2 className="section-title">Verified Cab & Taxi Services</h2>
          <p className="section-subtitle">
            Fixed-tariff airport transfers from Chennai (MAA) and Bangalore (BLR), Katpadi railway pickups, and local Girivalam transport with courteous local drivers.
          </p>
        </div>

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
                          event_type: 'book_click'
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

        <div className="section-cta-center">
          <button className="btn-outline-lg" onClick={onOpenGeneralCabModal}>
            <span>Explore All Cab Services & Get Quote</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

      </div>
    </section>
  );
};
