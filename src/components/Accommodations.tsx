import React, { useState, useEffect, useMemo } from 'react';
import { Link } from './Link';
import type { StayItem } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { buildTelLink, buildWhatsAppLink } from '../utils/phoneUtils';
import { trackClickEvent, trackEvent, trackAndFollowLink } from '../services/analyticsService';
import { slugify } from '../utils/slugUtils';
import { isAccommodationCategory, getCategoryPlaceholderImage } from '../utils/categoryUtils';

interface AccommodationsProps {
  onSelectStay: (stay: StayItem) => void;
  onOpenPournamiModal: () => void;
  selectedFilter?: string;
  isHomePage?: boolean;
}

export const Accommodations: React.FC<AccommodationsProps> = ({
  onSelectStay,
  onOpenPournamiModal,
  selectedFilter: externalFilter,
  isHomePage = false
}) => {
  const { stays, listings } = usePortalContext();
  const [activeFilter, setActiveFilter] = useState<string>(externalFilter || 'all');
  const [visibleCount, setVisibleCount] = useState<number>(12);

  useEffect(() => {
    if (externalFilter) {
      setActiveFilter(externalFilter);
    }
  }, [externalFilter]);

  useEffect(() => {
    setVisibleCount(12);
  }, [activeFilter]);

  // Combine featured stays and all active accommodation listings (filter out Inactive status)
  const activeStays = useMemo(() => {
    const map = new Map<string, StayItem>();

    // 1. Stays collection (featured)
    stays.forEach((s) => {
      if (s.status !== 'Inactive') {
        const key = (s.slug || s.id).toLowerCase();
        map.set(key, s);
      }
    });

    // 2. Active accommodation listings
    listings.forEach((l) => {
      if (l.status === 'Active' && isAccommodationCategory(l.category)) {
        const key = (l.slug || l.id).toLowerCase();
        if (!map.has(key)) {
          let categoryType: 'resort' | 'ashram' | 'temple' | 'girivalam' = 'temple';
          const zoneStr = ((l.zones || []).join(' ') + ' ' + (l.location || '') + ' ' + (l.address || '')).toLowerCase();
          if (zoneStr.includes('ashram') || zoneStr.includes('ramana')) categoryType = 'ashram';
          else if (zoneStr.includes('girivalam')) categoryType = 'girivalam';
          else if (zoneStr.includes('resort') || (l.category && l.category.toLowerCase().includes('resort'))) categoryType = 'resort';
          else categoryType = 'temple';

          const placeholderImg = getCategoryPlaceholderImage(l.category, l.zones);

          map.set(key, {
            id: l.id,
            slug: l.slug || slugify(l.name),
            name: l.name,
            category: l.category,
            categoryType,
            locality: l.location || l.address || 'Tiruvannamalai',
            distance: l.address || l.location || 'Near Temple',
            price: l.price || '₹1,500 / night',
            image: (l.image && l.image.trim() !== '') ? l.image : placeholderImg,
            verified: Boolean(l.verified),
            amenities: (l.amenities && l.amenities.length > 0) ? l.amenities : ['Hot Water', 'WiFi', 'Power Backup'],
            description: l.shortDescription || l.description || '',
            status: l.status || 'Active',
            phone: l.phone || l.contactNumber,
            whatsappNumber: l.whatsappNumber,
            zones: l.zones || []
          });
        }
      }
    });

    return Array.from(map.values());
  }, [stays, listings]);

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
            {isHomePage ? 'Pilgrim Stays & Ashrams' : 'Verified Pilgrim Stays & Ashrams'}
          </span>
          <h2 className="section-title">Accommodations in Tiruvannamalai</h2>
          <p className="section-subtitle">
            {isHomePage
              ? 'Hotels, spiritual ashrams, and serene guest houses located along Chengam Road, near Sri Arunachaleswarar Temple, and the 14 km Girivalam path.'
              : 'Physically verified hotels, spiritual ashrams, and serene guest houses located along Chengam Road, near Sri Arunachaleswarar Temple, and the 14 km Girivalam path.'}
          </p>
        </div>

        {/* Filter Chips */}
        <div className="accommodations-filter-bar">
          <button 
            className={`filter-chip ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('all');
              trackEvent('filter_used', { chip_name: 'All Accommodations', category: 'all', source_page: typeof window !== 'undefined' ? window.location.pathname : '/stays/' });
            }}
          >
            All Accommodations ({activeStays.length})
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'temple' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('temple');
              trackEvent('filter_used', { chip_name: 'Near Temple', category: 'temple', source_page: typeof window !== 'undefined' ? window.location.pathname : '/stays/' });
            }}
          >
            Near Temple
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'girivalam' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('girivalam');
              trackEvent('filter_used', { chip_name: 'Girivalam Path', category: 'girivalam', source_page: typeof window !== 'undefined' ? window.location.pathname : '/stays/' });
            }}
          >
            Girivalam Path
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'resort' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('resort');
              trackEvent('filter_used', { chip_name: 'Luxury & Resorts', category: 'resort', source_page: typeof window !== 'undefined' ? window.location.pathname : '/stays/' });
            }}
          >
            Luxury & Resorts
          </button>
          <button 
            className={`filter-chip ${activeFilter === 'ashram' ? 'active' : ''}`}
            onClick={() => {
              setActiveFilter('ashram');
              trackEvent('filter_used', { chip_name: 'Spiritual Ashrams', category: 'ashram', source_page: typeof window !== 'undefined' ? window.location.pathname : '/stays/' });
            }}
          >
            Spiritual Ashrams
          </button>
        </div>

        {/* Stays Grid */}
        {activeStays.length === 0 ? (
          <div 
            style={{ 
              textAlign: 'center', 
              padding: '3.5rem 1.5rem', 
              background: '#ffffff', 
              border: '1px solid #E5E7EB', 
              borderRadius: 'var(--radius-lg, 12px)', 
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
              maxWidth: '680px',
              margin: '1.5rem auto'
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
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              </svg>
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.65rem' }}>
              Accommodation options coming soon, contact us on WhatsApp
            </h3>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '540px', margin: '0 auto 1.75rem' }}>
              We are currently onboarding verified hotels, devotee guest houses, and peaceful ashram stays in Tiruvannamalai. Contact our pilgrim desk on WhatsApp for offline recommendations and room availability.
            </p>
            <a
              href="https://wa.me/?text=Vanakkam%20TVM%20Yatri%2C%20I%20am%20looking%20for%20accommodation%20options%20in%20Tiruvannamalai"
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
        ) : filteredStays.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', background: '#ffffff', border: '1px solid #E5E7EB', borderRadius: 'var(--radius-lg)', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)' }}>
            <p style={{ color: 'var(--charcoal-600)', fontSize: '1rem', marginBottom: '1rem' }}>
              No stays matching this filter currently.
            </p>
            <button className="btn-outline-lg" onClick={() => setActiveFilter('all')}>
              Show All Stays
            </button>
          </div>
        ) : (
          <div className="stays-grid">
            {filteredStays.slice(0, visibleCount).map((stay) => {
              const slug = stay.slug || slugify(stay.name);
              const detailHref = `/hotels/${slug}/`;

              const placeholderImg = getCategoryPlaceholderImage(stay.category, stay.zones);
              const imgSrc = (stay.image && stay.image.trim() !== '') ? stay.image : placeholderImg;

              return (
              <article key={stay.id} className="stay-card">
                <Link href={detailHref} className="stay-card-media" style={{ display: 'block', textDecoration: 'none' }}>
                  <img 
                    src={imgSrc} 
                    alt={stay.name} 
                    loading="lazy" 
                    decoding="async" 
                    onError={(e) => {
                      const fallback = getCategoryPlaceholderImage(stay.category, stay.zones);
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                  />
                  <span className="stay-category-badge">{stay.category}</span>
                  {stay.verified ? (
                    <span className="verified-badge">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Verified Directory
                    </span>
                  ) : (
                    <span className="listed-badge" style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      background: 'rgba(15, 23, 42, 0.75)',
                      color: '#F8FAFC',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '4px 10px',
                      borderRadius: '6px',
                      backdropFilter: 'blur(4px)',
                      letterSpacing: '0.02em',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      zIndex: 2
                    }}>
                      Listed
                    </span>
                  )}
                </Link>
                <div className="stay-card-body">
                  <div className="stay-locality">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>
                    {stay.locality}
                  </div>
                  <h3 className="stay-title">
                    <Link href={detailHref} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {stay.name}
                    </Link>
                  </h3>
                  <div className="stay-distance">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
                    {stay.distance}
                  </div>
                  <div className="stay-amenities">
                    {stay.amenities.map((amenity, idx) => (
                      <span key={idx} className="amenity-tag">{amenity}</span>
                    ))}
                  </div>
                  <div className="stay-card-footer" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '1.25rem' }}>
                      <div className="stay-price-box" style={{ flexShrink: 0 }}>
                        <span className="price-label">Tariff From</span>
                        <span className="price-value" style={{ whiteSpace: 'nowrap' }}>{stay.price} <span>/ night</span></span>
                      </div>
                      <Link 
                        href={detailHref}
                        className="btn-stay-details"
                        onClick={() => {
                          trackClickEvent({
                            listing_id: stay.id,
                            listing_name: stay.name,
                            listing_type: 'stay',
                            event_type: 'book_click',
                            property_slug: stay.slug || slugify(stay.name),
                            category: stay.category,
                            zone: stay.zones?.[0] || stay.locality,
                          });
                        }}
                        aria-label={`View Details for ${stay.name}`}
                        style={{ 
                          padding: '0.55rem 1rem', 
                          textDecoration: 'none', 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.4rem',
                          marginLeft: 'auto',
                          flexShrink: 0,
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <span>Book / Details</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                      </Link>
                    </div>

                    {stay.phone && (
                      <div style={{ display: 'grid', gridTemplateColumns: stay.whatsappNumber ? '1fr 1fr' : '1fr', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed #E2E8F0', width: '100%' }}>
                        <a
                          href={buildTelLink(stay.phone)}
                          onClick={(e) => {
                            const href = buildTelLink(stay.phone);
                            const p = trackClickEvent({
                              listing_id: stay.id,
                              listing_name: stay.name,
                              listing_type: 'stay',
                              event_type: 'call_click',
                              property_slug: stay.slug || slugify(stay.name),
                              category: stay.category,
                              zone: stay.zones?.[0] || stay.locality,
                            });
                            void trackAndFollowLink(e, href, '_self', p);
                          }}
                          className="btn-listing-action btn-listing-call"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.35rem',
                            padding: '0.45rem 0.6rem',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.8125rem',
                            fontWeight: 700,
                            backgroundColor: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #BFDBFE',
                            textDecoration: 'none',
                            transition: 'all 0.2s',
                            cursor: 'pointer'
                          }}
                          title={`Call ${stay.name}`}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                          </svg>
                          <span>Call</span>
                        </a>

                        {stay.whatsappNumber && (
                          <a
                            href={buildWhatsAppLink(stay.whatsappNumber, stay.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              const href = buildWhatsAppLink(stay.whatsappNumber!, stay.name);
                              const p = trackClickEvent({
                                listing_id: stay.id,
                                listing_name: stay.name,
                                listing_type: 'stay',
                                event_type: 'whatsapp_click',
                                property_slug: stay.slug || slugify(stay.name),
                                category: stay.category,
                                zone: stay.zones?.[0] || stay.locality,
                              });
                              void trackAndFollowLink(e, href, '_blank', p);
                            }}
                            className="btn-listing-action btn-listing-whatsapp"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.35rem',
                              padding: '0.45rem 0.6rem',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              backgroundColor: '#F0FDF4',
                              color: '#15803D',
                              border: '1px solid #BBF7D0',
                              textDecoration: 'none',
                              transition: 'all 0.2s',
                              cursor: 'pointer'
                            }}
                            title={`WhatsApp message for ${stay.name}`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                            </svg>
                            <span>WhatsApp</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        )}

        {/* Load More Button for Stays */}
        {filteredStays.length > visibleCount && (
          <div style={{ textAlign: 'center', marginTop: '2.5rem', marginBottom: '1.5rem' }}>
            <button 
              className="btn-outline-lg" 
              onClick={() => setVisibleCount(prev => prev + 12)}
              style={{ cursor: 'pointer', padding: '0.75rem 2rem' }}
            >
              <span>Load More Stays ({filteredStays.length - visibleCount} remaining)</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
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
