import React, { useState, useEffect } from 'react';
import type { StayItem } from '../types';
import { usePortalContext } from '../context/PortalContext';

interface AccommodationsProps {
  onSelectStay: (stay: StayItem) => void;
  onOpenPournamiModal: () => void;
  selectedFilter?: string;
}

export const Accommodations: React.FC<AccommodationsProps> = ({
  onSelectStay,
  onOpenPournamiModal,
  selectedFilter: externalFilter
}) => {
  const { stays } = usePortalContext();
  const [activeFilter, setActiveFilter] = useState<string>(externalFilter || 'all');

  useEffect(() => {
    if (externalFilter) {
      setActiveFilter(externalFilter);
    }
  }, [externalFilter]);

  // Only show active stays (filter out Inactive status)
  const activeStays = stays.filter(s => s.status !== 'Inactive');

  const filteredStays = activeStays.filter((stay) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'temple') return stay.categoryType === 'temple' || stay.locality.toLowerCase().includes('temple') || stay.locality.toLowerCase().includes('gopuram');
    if (activeFilter === 'girivalam') return stay.categoryType === 'girivalam' || stay.distance.toLowerCase().includes('girivalam');
    if (activeFilter === 'resort') return stay.categoryType === 'resort';
    if (activeFilter === 'ashram') return stay.categoryType === 'ashram';
    return true;
  });

  return (
    <section className="accommodations-section" id="stays">
      <div className="container">
        
        <div className="section-header">
          <span className="section-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
            Verified Pilgrim Stays & Ashrams
          </span>
          <h2 className="section-title">Accommodations in Tiruvannamalai</h2>
          <p className="section-subtitle">
            Physically verified hotels, spiritual ashrams, and serene guest houses located along Chengam Road, near Sri Arunachaleswarar Temple, and the 14 km Girivalam path.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="accommodations-filter-bar">
          <button 
            className={`filter-chip ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All Accommodations ({activeStays.length})
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'temple' ? 'active' : ''}`}
            onClick={() => setActiveFilter('temple')}
          >
            Near Temple
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'girivalam' ? 'active' : ''}`}
            onClick={() => setActiveFilter('girivalam')}
          >
            Girivalam Path
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'resort' ? 'active' : ''}`}
            onClick={() => setActiveFilter('resort')}
          >
            Luxury & Resorts
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'ashram' ? 'active' : ''}`}
            onClick={() => setActiveFilter('ashram')}
          >
            Spiritual Ashrams
          </button>
        </div>

        {/* Stays Grid */}
        {filteredStays.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', background: '#F8FAFC', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--charcoal-600)', fontSize: '1rem', marginBottom: '1rem' }}>
              No stays matching this filter currently.
            </p>
            <button className="btn-outline-lg" onClick={() => setActiveFilter('all')}>
              Show All Stays
            </button>
          </div>
        ) : (
          <div className="stays-grid">
            {filteredStays.map((stay) => (
              <article key={stay.id} className="stay-card">
                <div className="stay-card-media">
                  <img src={stay.image} alt={stay.name} loading="lazy" decoding="async" />
                  <span className="stay-category-badge">{stay.category}</span>
                  {stay.verified && (
                    <span className="verified-badge">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Verified Directory
                    </span>
                  )}
                </div>
                <div className="stay-card-body">
                  <div className="stay-locality">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>
                    {stay.locality}
                  </div>
                  <h3 className="stay-title">{stay.name}</h3>
                  <div className="stay-distance">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
                    {stay.distance}
                  </div>
                  <div className="stay-amenities">
                    {stay.amenities.map((amenity, idx) => (
                      <span key={idx} className="amenity-tag">{amenity}</span>
                    ))}
                  </div>
                  <div className="stay-card-footer">
                    <div className="stay-price-box">
                      <span className="price-label">Tariff From</span>
                      <span className="price-value">{stay.price} <span>/ night</span></span>
                    </div>
                    <button 
                      className="btn-stay-details"
                      onClick={() => onSelectStay(stay)}
                      aria-label={`View Details for ${stay.name}`}
                    >
                      <span>View Details</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="section-cta-center">
          <button className="btn-outline-lg" onClick={onOpenPournamiModal}>
            <span>View All Stays & Check Pournami Availability</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

      </div>
    </section>
  );
};
