import React, { useState } from 'react';
import { Link } from './Link';
import type { ListingItem, ListingType } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { buildTelLink, buildWhatsAppLink } from '../utils/phoneUtils';
import { trackClickEvent, trackEvent, trackAndFollowLink } from '../services/analyticsService';
import { slugify } from '../utils/slugUtils';
import { matchesCategoryFilter, getCategoryPlaceholderImage } from '../utils/categoryUtils';

interface DirectoryListingsProps {
  onSelectListing: (listing: ListingItem) => void;
  isHomePage?: boolean;
}

export const DirectoryListings: React.FC<DirectoryListingsProps> = ({ onSelectListing, isHomePage = false }) => {
  const { listings } = usePortalContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const getListingType = (listing: ListingItem): ListingType => {
    return listing.category === 'Taxi / Cab Services' ? 'cab' : 'stay';
  };

  const handleCallClick = (e: React.MouseEvent<HTMLAnchorElement>, listing: ListingItem, href: string) => {
    const p = trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: getListingType(listing),
      event_type: 'call_click',
      property_slug: listing.slug || slugify(listing.name),
      category: listing.category,
      zone: listing.zones?.[0] || listing.location,
    });
    void trackAndFollowLink(e, href, '_self', p);
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>, listing: ListingItem, href: string) => {
    const p = trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: getListingType(listing),
      event_type: 'whatsapp_click',
      property_slug: listing.slug || slugify(listing.name),
      category: listing.category,
      zone: listing.zones?.[0] || listing.location,
    });
    void trackAndFollowLink(e, href, '_blank', p);
  };

  const handleBookClick = (listing: ListingItem) => {
    trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: getListingType(listing),
      event_type: 'book_click',
      property_slug: listing.slug || slugify(listing.name),
      category: listing.category,
      zone: listing.zones?.[0] || listing.location,
    });
    onSelectListing(listing);
  };

  // Reset pagination when search or category filter changes
  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchTerm, selectedCategory]);

  // Debounced search event tracking
  React.useEffect(() => {
    if (!searchTerm.trim()) return;
    const timer = setTimeout(() => {
      trackEvent('search_used', {
        search_text: searchTerm.trim().slice(0, 40),
        search_term: searchTerm.trim().slice(0, 40),
        source_page: typeof window !== 'undefined' ? window.location.pathname : '/'
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Strict Rule: Inactive listings must NOT appear publicly
  const activeListings = listings.filter(l => l.status === 'Active');

  const filteredListings = activeListings.filter(item => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      item.name.toLowerCase().includes(term) ||
      item.location.toLowerCase().includes(term) ||
      item.address.toLowerCase().includes(term);
    const matchesCategory = matchesCategoryFilter(item.category, selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const displayedListings = filteredListings.slice(0, visibleCount);

  const categories: { label: string; value: string }[] = [
    { label: 'All Listings', value: 'all' },
    { label: 'Hotels', value: 'Hotels' },
    { label: 'Lodges', value: 'Lodges' },
    { label: 'Homestays', value: 'Homestays' },
    { label: 'Restaurants', value: 'Restaurants' },
    { label: 'Tourist Places', value: 'Tourist Places' },
    { label: 'Taxi & Cabs', value: 'Taxi / Cab Services' }
  ];

  return (
    <section className="directory-listings-section" id="listings" style={{ padding: '4.5rem 0', background: '#ffffff', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
      <div className="container">
        
        <div className="section-header">
          <span className="section-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h11"></path><circle cx="19" cy="18" r="2"></circle></svg>
            Complete City Directory
          </span>
          <h2 className="section-title">{isHomePage ? 'Tiruvannamalai Directory Listings' : 'Verified Tiruvannamalai Listings'}</h2>
          <p className="section-subtitle">
            Hotels, traditional lodges, peaceful homestays, pure vegetarian restaurants, sacred sites, and 24/7 cabs.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="directory-filter-card">
          {/* Search Input */}
          <div className="directory-search-input-wrap">
            <svg 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="#64748B" 
              strokeWidth="2"
              className="directory-search-icon"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text" 
              placeholder="Search listings by property name, road, or landmark..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="directory-search-field"
            />
          </div>

          {/* Category Chips */}
          <div className="directory-categories-wrap">
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  trackEvent('filter_used', {
                    chip_name: cat.label,
                    category: cat.value,
                    source_page: typeof window !== 'undefined' ? window.location.pathname : '/'
                  });
                }}
                className={`directory-cat-chip ${selectedCategory === cat.value ? 'active' : ''}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Listings Cards Grid */}
        {activeListings.length === 0 ? (
          <div 
            style={{ 
              textAlign: 'center', 
              padding: '3.5rem 1.5rem', 
              background: '#FFFFFF', 
              borderRadius: 'var(--radius-lg, 12px)', 
              border: '1px solid #E5E7EB',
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
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 6h16M4 12h16M4 18h11"></path>
                <circle cx="19" cy="18" r="2"></circle>
              </svg>
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.65rem' }}>
              Directory listings coming soon, contact us on WhatsApp
            </h3>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.75rem', maxWidth: '540px', margin: '0 auto 1.75rem' }}>
              Verified stays, pure vegetarian restaurants, and transport services in Tiruvannamalai are currently being onboarded. Reach out to our pilgrim desk on WhatsApp for direct assistance.
            </p>
            <a
              href="https://wa.me/?text=Vanakkam%20TVM%20Yatri%2C%20I%20am%20looking%20for%20verified%20listings%20in%20Tiruvannamalai"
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
        ) : filteredListings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem', background: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid #E2E8F0' }}>
            <p style={{ color: 'var(--charcoal-600)', fontSize: '1rem', marginBottom: '1rem' }}>
              No active listings found matching your search.
            </p>
            <button 
              className="btn-outline-lg" 
              onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="stays-grid">
            {displayedListings.map(listing => {
              const isCab = listing.category === 'Taxi / Cab Services';
              const slug = listing.slug || slugify(listing.name);
              const detailHref = isCab ? `/travels/${slug}/` : `/hotels/${slug}/`;

              const placeholderImg = getCategoryPlaceholderImage(listing.category, listing.zones);
              const imgSrc = listing.image && listing.image.trim() !== '' ? listing.image : placeholderImg;

              return (
              <article key={listing.id} className="stay-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <Link href={detailHref} className="stay-card-media" style={{ height: '200px', display: 'block', textDecoration: 'none' }}>
                  <img 
                    src={imgSrc} 
                    alt={listing.name} 
                    loading="lazy" 
                    decoding="async" 
                    onError={(e) => {
                      if (e.currentTarget.src !== placeholderImg) {
                        e.currentTarget.src = placeholderImg;
                      }
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                  <span className="stay-category-badge">{listing.category}</span>
                  {listing.verified ? (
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
                <div className="stay-card-body" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <div className="stay-locality">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>
                    {listing.location}
                  </div>
                  <h3 className="stay-title" style={{ fontSize: '1.15rem' }}>
                    <Link href={detailHref} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {listing.name}
                    </Link>
                  </h3>
                  <div className="stay-distance">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
                    {listing.address}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--charcoal-600)', lineHeight: '1.5', margin: '0.6rem 0 1rem 0', flexGrow: 1 }}>
                    {listing.description.length > 110 ? `${listing.description.substring(0, 110)}...` : listing.description}
                  </p>
                  <div className="stay-card-footer" style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '1.25rem' }}>
                      <div className="stay-price-box" style={{ flexShrink: 0 }}>
                        <span className="price-label">Tariff / Fee</span>
                        <span className="price-value" style={{ fontSize: '1.05rem', whiteSpace: 'nowrap' }}>{listing.price}</span>
                      </div>
                      <Link 
                        href={detailHref}
                        className="btn-stay-details"
                        onClick={() => {
                          trackClickEvent({
                            listing_id: listing.id,
                            listing_name: listing.name,
                            listing_type: getListingType(listing),
                            event_type: 'book_click',
                            property_slug: listing.slug || slugify(listing.name),
                            category: listing.category,
                            zone: listing.zones?.[0] || listing.location,
                          });
                        }}
                        aria-label={`View details and book ${listing.name}`}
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

                    {/* Quick Call & WhatsApp Action Buttons */}
                    <div style={{ display: 'grid', gridTemplateColumns: listing.whatsappNumber ? '1fr 1fr' : '1fr', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed #E2E8F0' }}>
                      <a
                        href={buildTelLink(listing.phone || listing.contactNumber)}
                        onClick={(e) => handleCallClick(e, listing, buildTelLink(listing.phone || listing.contactNumber))}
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
                        title={`Call ${listing.name}`}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                        <span>Call</span>
                      </a>

                      {listing.whatsappNumber && (
                        <a
                          href={buildWhatsAppLink(listing.whatsappNumber, listing.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => handleWhatsAppClick(e, listing, buildWhatsAppLink(listing.whatsappNumber, listing.name))}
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
                          title={`WhatsApp message for ${listing.name}`}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                          </svg>
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        )}

        {/* Scalable List Pagination Controls */}
        {filteredListings.length > visibleCount && (
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--charcoal-600)', marginBottom: '0.85rem' }}>
              Showing {visibleCount} of {filteredListings.length} verified listings
            </p>
            <button
              className="btn-outline-lg"
              onClick={() => setVisibleCount(prev => prev + PAGE_SIZE)}
              style={{
                padding: '0.75rem 2.25rem',
                fontSize: '0.9375rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                borderColor: 'var(--saffron-500)',
                color: 'var(--saffron-600)'
              }}
            >
              Load More Listings ({filteredListings.length - visibleCount} more)
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
