import React from 'react';
import type { CabRoute } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { ExpandableListingCard } from './ExpandableListingCard';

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
          {activeCabs.map((route) => (
            <ExpandableListingCard
              key={route.id}
              sectionId="cab-services"
              cardStyle="route"
              listing={{
                id: route.id,
                slug: route.slug,
                name: route.title,
                type: 'cab',
                category: 'Taxi / Cab Services',
                badge: route.badge,
                locality: route.pickup || 'Tiruvannamalai',
                distance: `${route.distance} • ${route.duration} (${route.highway})`,
                highway: route.highway,
                duration: route.duration,
                highlight: route.highlight,
                price: route.fareEst,
                priceSubtitle: 'Estimated One-Way',
                image: route.image,
                vehicleTypes: route.vehicleTypes,
                amenities: route.vehicleTypes,
                description: `${route.highlight}. Transparent fixed pricing with toll, parking, and driver allowances included. Available vehicle options: ${route.vehicleTypes.join(', ')}.`,
                phone: '+919884299001',
                detailsLabel: 'Explore Route',
              }}
            />
          ))}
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
