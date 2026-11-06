import React, { useState } from 'react';
import type { ListingItem, ListingType } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { trackClickEvent } from '../services/analyticsService';
import { ExpandableListingCard } from './ExpandableListingCard';

interface DirectoryListingsProps {
  onSelectListing: (listing: ListingItem) => void;
}

export const DirectoryListings: React.FC<DirectoryListingsProps> = ({ onSelectListing }) => {
  const { listings } = usePortalContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const PAGE_SIZE = 6;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const getListingType = (listing: ListingItem): ListingType => {
    return listing.category === 'Taxi / Cab Services' ? 'cab' : 'stay';
  };

  const handleCallClick = (listing: ListingItem) => {
    trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: getListingType(listing),
      event_type: 'call_click'
    });
  };

  const handleWhatsAppClick = (listing: ListingItem) => {
    trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: getListingType(listing),
      event_type: 'whatsapp_click'
    });
  };

  const handleBookClick = (listing: ListingItem) => {
    trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: getListingType(listing),
      event_type: 'book_click'
    });
    onSelectListing(listing);
  };

  // Reset pagination when search or category filter changes
  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchTerm, selectedCategory]);

  // Strict Rule: Inactive listings must NOT appear publicly
  const activeListings = listings.filter(l => l.status === 'Active');

  const filteredListings = activeListings.filter(item => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      item.name.toLowerCase().includes(term) ||
      item.location.toLowerCase().includes(term) ||
      item.address.toLowerCase().includes(term);
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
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
    <section className="directory-listings-section" id="listings" style={{ padding: '4.5rem 0', background: '#F8FAFC' }}>
      <div className="container">
        
        <div className="section-header">
          <span className="section-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h11"></path><circle cx="19" cy="18" r="2"></circle></svg>
            Complete City Directory
          </span>
          <h2 className="section-title">Verified Tiruvannamalai Listings</h2>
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
                onClick={() => setSelectedCategory(cat.value)}
                className={`directory-cat-chip ${selectedCategory === cat.value ? 'active' : ''}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Listings Cards Grid */}
        {filteredListings.length === 0 ? (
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
            {displayedListings.map((listing) => {
              const isCab = listing.category === 'Taxi / Cab Services';

              return (
                <ExpandableListingCard
                  key={listing.id}
                  sectionId="directory-listings"
                  listing={{
                    id: listing.id,
                    slug: listing.slug,
                    name: listing.name,
                    type: isCab ? 'cab' : 'stay',
                    category: listing.category,
                    locality: listing.location,
                    distance: listing.address,
                    price: listing.price,
                    image: listing.image,
                    verified: true,
                    description: listing.description,
                    phone: listing.phone || listing.contactNumber,
                    whatsappNumber: listing.whatsappNumber || listing.phone || listing.contactNumber,
                    detailsLabel: 'Book / Details',
                  }}
                />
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
