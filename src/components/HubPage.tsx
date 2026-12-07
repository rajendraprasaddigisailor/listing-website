'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from './Link';
import type { HubListingCard, StayItem, ListingItem, CabRoute } from '../types';
import type { HubConfig } from '../data/hubConfig';
import { normalizeStayToHubCard, normalizeListingToHubCard, normalizeCabToHubCard } from '../data/hubConfig';
import { usePortalContext } from '../context/PortalContext';
import { buildTelLink, buildWhatsAppLink } from '../utils/phoneUtils';
import { trackClick, trackPageView, trackAndFollowLink } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';
import { Header } from './Header';
import { Footer } from './Footer';
import { Modals } from './Modals';
import { Toast } from './Toast';
import { DockNavigation } from './DockNavigation';
import { slugify } from '../utils/slugUtils';
import { isAccommodationCategory, normalizeToPublicCategory, getCategoryPlaceholderImage } from '../utils/categoryUtils';

function listingMatchesStayHub(listing: ListingItem, hub: HubConfig): boolean {
  if (listing.status !== 'Active') return false;
  if (!isAccommodationCategory(listing.category)) return false;

  const zones = (listing.zones || []).map(z => z.toLowerCase().trim());
  const hubSlug = hub.slug.toLowerCase().trim();
  const hubZone = (hub.zone || '').toLowerCase().trim();
  const filterRule = (hub.filterRule || '').toLowerCase().trim();

  // Direct zone match
  if (zones.includes(hubSlug) || zones.includes(hubZone) || zones.includes(filterRule)) {
    return true;
  }

  // Zone alias mappings
  if (hubSlug === 'near-arunachaleswarar-temple' || hubZone === 'near-temple') {
    if (zones.includes('near-arunachaleswarar-temple') || zones.includes('near-temple')) return true;
    const text = `${listing.name} ${listing.location} ${listing.address}`.toLowerCase();
    if (text.includes('temple') || text.includes('arunachaleswarar') || text.includes('car street') || text.includes('gopuram') || text.includes('big street')) return true;
  }

  if (hubSlug === 'near-ramanasramam') {
    if (zones.includes('near-ramanasramam') || zones.includes('ramanasramam')) return true;
    const text = `${listing.name} ${listing.location} ${listing.address}`.toLowerCase();
    if (text.includes('ramana') || text.includes('chengam') || text.includes('ashram')) return true;
  }

  if (hubSlug === 'girivalam-road') {
    if (zones.includes('girivalam-road') || zones.includes('girivalam')) return true;
    const text = `${listing.name} ${listing.location} ${listing.address}`.toLowerCase();
    if (text.includes('girivalam')) return true;
  }

  if (hubSlug === 'near-railway-station-bus-stand' || hubZone === 'near-transit') {
    if (zones.includes('near-railway-station-bus-stand') || zones.includes('near-transit')) return true;
    const text = `${listing.name} ${listing.location} ${listing.address}`.toLowerCase();
    if (text.includes('railway') || text.includes('bus stand') || text.includes('station') || text.includes('transit')) return true;
  }

  if (hubSlug === 'homestays' || hubZone === 'homestay') {
    if (zones.includes('homestays') || zones.includes('homestay') || normalizeToPublicCategory(listing.category) === 'Homestays') return true;
  }

  if (hubSlug === 'budget-lodges' || hubZone === 'budget') {
    if (zones.includes('budget-lodges') || zones.includes('budget') || normalizeToPublicCategory(listing.category) === 'Lodges') return true;
  }

  if (hubSlug === 'ashram-rooms-dharamshala' || hubZone === 'ashram-dharamshala') {
    if (zones.includes('ashram-rooms-dharamshala') || zones.includes('ashram-dharamshala') || zones.includes('ashram')) return true;
    const text = `${listing.name} ${listing.location} ${listing.address} ${listing.description}`.toLowerCase();
    if (text.includes('ashram') || text.includes('dharamshala') || text.includes('choultry')) return true;
  }

  return false;
}

function stayMatchesStayHub(stay: StayItem, hub: HubConfig): boolean {
  if (stay.status === 'Inactive') return false;
  const zones = (stay.zones || []).map(z => z.toLowerCase().trim());
  const hubSlug = hub.slug.toLowerCase().trim();
  const hubZone = (hub.zone || '').toLowerCase().trim();
  const filterRule = (hub.filterRule || '').toLowerCase().trim();

  if (zones.includes(hubSlug) || zones.includes(hubZone) || zones.includes(filterRule)) return true;

  if (hubSlug === 'near-arunachaleswarar-temple' || hubZone === 'near-temple') {
    if (stay.categoryType === 'temple' || zones.includes('near-temple') || zones.includes('near-arunachaleswarar-temple')) return true;
    const text = `${stay.name} ${stay.locality} ${stay.distance}`.toLowerCase();
    if (text.includes('temple') || text.includes('arunachaleswarar') || text.includes('car street') || text.includes('gopuram')) return true;
  }

  if (hubSlug === 'near-ramanasramam') {
    if (stay.categoryType === 'ashram' || zones.includes('near-ramanasramam')) return true;
    const text = `${stay.name} ${stay.locality} ${stay.distance}`.toLowerCase();
    if (text.includes('ramana') || text.includes('chengam') || text.includes('ashram')) return true;
  }

  if (hubSlug === 'girivalam-road') {
    if (stay.categoryType === 'girivalam' || zones.includes('girivalam-road')) return true;
    const text = `${stay.name} ${stay.locality} ${stay.distance}`.toLowerCase();
    if (text.includes('girivalam')) return true;
  }

  return false;
}

interface HubPageProps {
  hub: HubConfig;
  hubType: 'stay' | 'cab';
  initialListings: HubListingCard[];
  relatedHubs: HubConfig[];
}

export const HubPage: React.FC<HubPageProps> = ({
  hub,
  hubType,
  initialListings,
  relatedHubs,
}) => {
  const { listings, stays, cabs } = usePortalContext();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [sortOption, setSortOption] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [selectedStay, setSelectedStay] = useState<StayItem | null>(null);
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<CabRoute | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const parsePrice = (priceStr: string): number => {
    const num = priceStr.replace(/[^\d]/g, '');
    return num ? parseInt(num, 10) : 0;
  };

  // Dynamically resolve listings for this hub from initialListings + live Firestore data
  const dynamicListings = useMemo(() => {
    const cardsMap = new Map<string, HubListingCard>();

    if (hubType === 'stay') {
      // 1. Initial / static listings
      initialListings.forEach(c => cardsMap.set((c.slug || c.id).toLowerCase(), c));

      // 2. Featured stays
      stays.forEach(stay => {
        if (stay.status !== 'Inactive' && stayMatchesStayHub(stay, hub)) {
          const card = normalizeStayToHubCard(stay);
          cardsMap.set((card.slug || card.id).toLowerCase(), card);
        }
      });

      // 3. Dynamic active listings
      listings.forEach(listing => {
        if (listing.status === 'Active' && isAccommodationCategory(listing.category) && listingMatchesStayHub(listing, hub)) {
          const card = normalizeListingToHubCard(listing);
          cardsMap.set((card.slug || card.id).toLowerCase(), card);
        }
      });
    } else {
      // Cab Hub
      initialListings.forEach(c => cardsMap.set((c.slug || c.id).toLowerCase(), c));

      cabs.forEach(cab => {
        if (cab.status !== 'Inactive') {
          const zones = (cab.zones || []).map(z => z.toLowerCase());
          if (zones.includes(hub.slug.toLowerCase()) || zones.includes(hub.zone.toLowerCase())) {
            const card = normalizeCabToHubCard(cab);
            cardsMap.set((card.slug || card.id).toLowerCase(), card);
          }
        }
      });

      listings.forEach(listing => {
        if (listing.status === 'Active' && listing.category === 'Taxi / Cab Services') {
          const zones = (listing.zones || []).map(z => z.toLowerCase());
          if (zones.includes(hub.slug.toLowerCase()) || zones.includes(hub.zone.toLowerCase())) {
            const card = normalizeListingToHubCard(listing);
            cardsMap.set((card.slug || card.id).toLowerCase(), card);
          }
        }
      });
    }

    return Array.from(cardsMap.values());
  }, [hubType, hub, initialListings, stays, cabs, listings]);

  // Sort listings client-side without altering static route URL
  const sortedListings = useMemo(() => {
    return [...dynamicListings].sort((a, b) => {
      if (sortOption === 'price_asc') {
        return parsePrice(a.price) - parsePrice(b.price);
      }
      if (sortOption === 'price_desc') {
        return parsePrice(b.price) - parsePrice(a.price);
      }
      return 0;
    });
  }, [dynamicListings, sortOption]);

  useEffect(() => {
    cleanLegacyHash();
    const hubPath = hubType === 'stay' ? `/stays/${hub.slug}` : `/cabs/${hub.slug}`;
    updatePageMeta({
      title: hub.metaTitle,
      description: hub.metaDescription,
      canonicalPath: hubPath,
    });
    trackPageView(hubPath, hub.metaTitle);

    // Hub pages with < 2 listings get noindex; >= 2 listings become index, follow
    let robotsMeta = document.querySelector('meta[name="robots"]');
    let created = false;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
      created = true;
    }
    if (sortedListings.length < 2) {
      robotsMeta.setAttribute('content', 'noindex');
    } else {
      robotsMeta.setAttribute('content', 'index, follow');
    }

    return () => {
      if (created && robotsMeta && robotsMeta.parentNode) {
        robotsMeta.parentNode.removeChild(robotsMeta);
      } else if (robotsMeta) {
        robotsMeta.setAttribute('content', 'index, follow');
      }
    };
  }, [hub.slug, hub.metaTitle, hubType, sortedListings.length]);

  const handleBookClick = (item: HubListingCard) => {
    trackClick({
      listing_id: item.id,
      listing_name: item.name,
      listing_type: item.type || hubType,
      event_type: 'book_click',
    });

    if (item.type === 'stay') {
      // Open stay detail modal
      setSelectedStay({
        id: item.id,
        slug: item.slug,
        name: item.name,
        category: item.category,
        categoryType: 'temple',
        locality: item.locality || '',
        distance: item.distanceOrAddress,
        price: item.price,
        image: item.image,
        verified: Boolean(item.verified),
        amenities: item.amenities || ['Clean Bedding', 'Hot Water', 'Arunachala Darshan View'],
        description: item.description,
        phone: item.phone,
        whatsappNumber: item.whatsappNumber,
      });
    } else {
      // Open cab route booking modal
      setSelectedRoute({
        id: item.id,
        slug: item.slug,
        title: item.name,
        pickup: item.locality || 'Tiruvannamalai',
        distance: item.distanceOrAddress.split('•')[0]?.trim() || item.distanceOrAddress,
        duration: item.distanceOrAddress.split('•')[1]?.trim() || 'Direct Highway Transfer',
        highway: 'Highway Route',
        highlight: item.description,
        badge: item.category,
        fareEst: item.price,
        image: item.image,
        vehicleTypes: item.amenities || ['Sedan', 'Ertiga', 'Innova Crysta'],
        phone: item.phone,
        whatsappNumber: item.whatsappNumber,
      });
    }
  };

  const emptyHelpdeskWhatsApp = `https://wa.me/?text=${encodeURIComponent(
    `Vanakkam TVM Yatri, I am looking for verified ${hubType === 'stay' ? 'accommodation' : 'cab'} options in ${hub.h1}. Please share available recommendations.`
  )}`;

  return (
    <div className="app-root">
      {/* 1. Header Navigation */}
      <Header onOpenPournamiModal={() => setIsPournamiOpen(true)} />

      <main style={{ minHeight: '80vh', paddingBottom: '5rem' }}>
        {/* Breadcrumb Bar */}
        <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #E5E7EB', padding: '0.85rem 0' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748B' }}>
            <Link href="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link href={hubType === 'stay' ? '/stays' : '/cabs'} style={{ color: '#64748B', textDecoration: 'none' }}>
              {hubType === 'stay' ? 'Stays' : 'Cabs'}
            </Link>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>{hub.h1}</span>
          </div>
        </div>

        {/* 2. Hub Hero & Intro */}
        <section style={{ padding: '3.5rem 0 2rem', backgroundColor: '#FFFFFF' }}>
          <div className="container">
            <span
              className="section-tag"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.8125rem',
                fontWeight: 700,
                color: 'var(--primary-color, #E11D48)',
                backgroundColor: 'rgba(225, 29, 72, 0.08)',
                padding: '0.35rem 0.85rem',
                borderRadius: '9999px',
                marginBottom: '1rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              {hubType === 'stay' ? 'Verified Pilgrim Stays' : 'Verified Pilgrim Cabs'}
            </span>

            <h1
              style={{
                fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)',
                fontWeight: 800,
                color: '#0F172A',
                lineHeight: 1.25,
                marginBottom: '1.25rem',
                fontFamily: 'var(--font-cinzel, Cinzel), Georgia, serif',
              }}
            >
              {hub.h1}
            </h1>

            <p
              className="hub-intro"
              style={{
                fontSize: '1.05rem',
                lineHeight: 1.7,
                color: '#475569',
                maxWidth: '920px',
                marginBottom: '2rem',
              }}
            >
              {hub.intro}
            </p>

            {/* Quick Sort / Controls */}
            {initialListings.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  padding: '1rem 0',
                  borderTop: '1px solid #E2E8F0',
                  borderBottom: '1px solid #E2E8F0',
                  marginBottom: '2.5rem',
                }}
              >
                <div style={{ color: '#64748B', fontSize: '0.925rem', fontWeight: 600 }}>
                  Showing <strong style={{ color: '#0F172A' }}>{sortedListings.length}</strong> verified{' '}
                  {hubType === 'stay' ? 'accommodations' : 'services'}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <label htmlFor="price-sort-select" style={{ fontSize: '0.875rem', color: '#64748B', fontWeight: 600 }}>
                    Sort by:
                  </label>
                  <select
                    id="price-sort-select"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as any)}
                    style={{
                      padding: '0.45rem 0.85rem',
                      borderRadius: 'var(--radius-sm, 6px)',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.875rem',
                      backgroundColor: '#FFFFFF',
                      color: '#1E293B',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="default">Recommended</option>
                    <option value="price_asc">Tariff: Low to High</option>
                    <option value="price_desc">Tariff: High to Low</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. Listings Grid OR 0-Listings WhatsApp Block */}
        <section style={{ padding: '0 0 3.5rem' }}>
          <div className="container">
            {sortedListings.length === 0 ? (
              /* Fallback: "Contact us for options" block with WhatsApp button */
              <div
                className="hub-empty-options-card"
                style={{
                  textAlign: 'center',
                  padding: '4rem 2rem',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 'var(--radius-lg, 16px)',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
                  maxWidth: '720px',
                  margin: '1.5rem auto 3rem',
                }}
              >
                <div
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    backgroundColor: '#F0FDF4',
                    color: '#16A34A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem',
                    border: '1px solid #BBF7D0',
                  }}
                >
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                  </svg>
                </div>

                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.85rem' }}>
                  Looking for options in this area?
                </h3>

                <p style={{ color: '#475569', fontSize: '1rem', lineHeight: 1.65, marginBottom: '2rem' }}>
                  We have verified offline devotee rooms, seasonal ashram dharamshalas, and customized transport options
                  available on request. Message our local pilgrimage helpdesk directly on WhatsApp for immediate
                  availability and tailored assistance.
                </p>

                <a
                  href={emptyHelpdeskWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    const p = trackClick({
                      listing_id: `hub-${hub.slug}`,
                      listing_name: `${hub.h1} - Enquiry`,
                      listing_type: hubType,
                      event_type: 'whatsapp_click',
                    });
                    void trackAndFollowLink(e, emptyHelpdeskWhatsApp, '_blank', p);
                  }}
                  className="btn-primary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    backgroundColor: '#16A34A',
                    color: '#FFFFFF',
                    padding: '0.9rem 2rem',
                    borderRadius: 'var(--radius-md, 8px)',
                    fontWeight: 700,
                    fontSize: '1rem',
                    textDecoration: 'none',
                    boxShadow: '0 4px 16px rgba(22, 163, 74, 0.35)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                  </svg>
                  <span>Contact Us on WhatsApp</span>
                </a>
              </div>
            ) : (
              /* Common Card Grid combining StayItem and ListingItem */
              <div
                className="stays-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.75rem',
                }}
              >
                {sortedListings.map((item) => {
                  const slug = item.slug || slugify(item.name);
                  const detailHref = item.type === 'cab' ? `/travels/${slug}` : `/hotels/${slug}`;

                  const placeholderImg = getCategoryPlaceholderImage(item.category, item.zones);
                  const imgSrc = (item.image && item.image.trim() !== '') ? item.image : placeholderImg;

                  return (
                  <article
                    key={item.id}
                    className="stay-card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-lg, 12px)',
                      overflow: 'hidden',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                  >
                    {/* Media Header */}
                    <Link href={detailHref} className="stay-card-media" style={{ height: '210px', position: 'relative', display: 'block', textDecoration: 'none' }}>
                      <img
                        src={imgSrc}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          const fallback = getCategoryPlaceholderImage(item.category, item.zones);
                          if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                      />
                      <span className="stay-category-badge">{item.category}</span>
                      {item.verified ? (
                        <span className="verified-badge">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                          Verified Hub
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

                    {/* Card Content Body */}
                    <div
                      className="stay-card-body"
                      style={{ padding: '1.35rem', flexGrow: 1, display: 'flex', flexDirection: 'column' }}
                    >
                      <div className="stay-locality" style={{ marginBottom: '0.35rem' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        </svg>
                        {item.locality}
                      </div>

                      <h3
                        className="stay-title"
                        style={{
                          fontSize: '1.2rem',
                          fontWeight: 700,
                          color: '#0F172A',
                          marginBottom: '0.45rem',
                          lineHeight: 1.35,
                        }}
                      >
                        <Link href={detailHref} style={{ color: 'inherit', textDecoration: 'none' }}>
                          {item.name}
                        </Link>
                      </h3>

                      <div className="stay-distance" style={{ marginBottom: '0.65rem' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                        </svg>
                        {item.distanceOrAddress}
                      </div>

                      <p
                        style={{
                          fontSize: '0.85rem',
                          color: '#64748B',
                          lineHeight: 1.55,
                          marginBottom: '0.85rem',
                          flexGrow: 1,
                        }}
                      >
                        {item.description.length > 130
                          ? `${item.description.substring(0, 130)}...`
                          : item.description}
                      </p>

                      {/* Amenities or vehicle types tags */}
                      {item.amenities && item.amenities.length > 0 && (
                        <div
                          className="stay-amenities"
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '0.35rem',
                            marginBottom: '1rem',
                          }}
                        >
                          {item.amenities.slice(0, 3).map((amenity, idx) => (
                            <span
                              key={idx}
                              className="amenity-tag"
                              style={{
                                fontSize: '0.75rem',
                                padding: '0.2rem 0.5rem',
                                backgroundColor: '#F3F4F6',
                                color: '#475569',
                                borderRadius: '4px',
                                border: '1px solid #E5E7EB',
                              }}
                            >
                              {amenity}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Card Footer with Tariff & Action Buttons */}
                      <div
                        className="stay-card-footer"
                        style={{
                          marginTop: 'auto',
                          paddingTop: '0.85rem',
                          borderTop: '1px solid #E5E7EB',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.75rem',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%',
                            gap: '1.25rem',
                          }}
                        >
                          <div className="stay-price-box" style={{ flexShrink: 0 }}>
                            <span className="price-label">Tariff / Fee</span>
                            <span className="price-value" style={{ fontSize: '1.15rem', whiteSpace: 'nowrap' }}>
                              {item.price}{' '}
                              {item.priceSubtitle && (
                                <span style={{ fontSize: '0.8rem', fontWeight: 400, color: '#64748B' }}>
                                  {item.priceSubtitle}
                                </span>
                              )}
                            </span>
                          </div>

                          <Link
                            href={detailHref}
                            className="btn-stay-details"
                            onClick={() => {
                              trackClick({
                                listing_id: item.id,
                                listing_name: item.name,
                                listing_type: item.type === 'cab' ? 'cab' : 'stay',
                                event_type: 'book_click',
                                property_slug: item.slug || slugify(item.name),
                                category: item.category,
                                zone: item.zones?.[0] || item.locality,
                              });
                            }}
                            aria-label={`Book or view details for ${item.name}`}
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
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="9 18 15 12 9 6"></polyline>
                            </svg>
                          </Link>
                        </div>

                        {/* Quick Direct Call & WhatsApp Action Buttons */}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '0.5rem',
                            paddingTop: '0.5rem',
                            borderTop: '1px dashed #E2E8F0',
                          }}
                        >
                          <a
                            href={buildTelLink(item.phone)}
                            onClick={(e) => {
                              const href = buildTelLink(item.phone);
                              const p = trackClick({
                                listing_id: item.id,
                                listing_name: item.name,
                                listing_type: item.type || hubType,
                                event_type: 'call_click',
                                property_slug: item.slug || slugify(item.name),
                                category: item.category,
                                zone: item.zones?.[0] || item.locality,
                              });
                              void trackAndFollowLink(e, href, '_self', p);
                            }}
                            className="btn-listing-action btn-listing-call"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.4rem',
                              padding: '0.5rem 0.6rem',
                              borderRadius: 'var(--radius-sm, 6px)',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              backgroundColor: '#EFF6FF',
                              color: '#1D4ED8',
                              border: '1px solid #BFDBFE',
                              textDecoration: 'none',
                              cursor: 'pointer',
                            }}
                            title={`Call ${item.name}`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                            </svg>
                            <span>Call</span>
                          </a>

                          <a
                            href={buildWhatsAppLink(item.whatsappNumber || item.phone, item.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              const href = buildWhatsAppLink(item.whatsappNumber || item.phone, item.name);
                              const p = trackClick({
                                listing_id: item.id,
                                listing_name: item.name,
                                listing_type: item.type || hubType,
                                event_type: 'whatsapp_click',
                                property_slug: item.slug || slugify(item.name),
                                category: item.category,
                                zone: item.zones?.[0] || item.locality,
                              });
                              void trackAndFollowLink(e, href, '_blank', p);
                            }}
                            className="btn-listing-action btn-listing-whatsapp"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.4rem',
                              padding: '0.5rem 0.6rem',
                              borderRadius: 'var(--radius-sm, 6px)',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              backgroundColor: '#F0FDF4',
                              color: '#15803D',
                              border: '1px solid #BBF7D0',
                              textDecoration: 'none',
                              cursor: 'pointer',
                            }}
                            title={`WhatsApp message for ${item.name}`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                            </svg>
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
              </div>
            )}
          </div>
        </section>

        {/* 4. FAQ Accordion Section */}
        <section style={{ padding: '3.5rem 0', backgroundColor: '#ffffff', borderTop: '1px solid #E5E7EB' }}>
          <div className="container" style={{ maxWidth: '840px' }}>
            <div className="section-header" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <span className="section-tag">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                Helpful Travel Information
              </span>
              <h2 className="section-title">Frequently Asked Questions</h2>
              <p className="section-subtitle">
                Clear guidance for your visit to {hub.h1.replace(/^Stays\s*|Hotels\s*&?\s*Resorts\s*on\s*/i, '')}.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {hub.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md, 8px)',
                      border: '1px solid #E5E7EB',
                      overflow: 'hidden',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '1.15rem 1.35rem',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '1rem',
                        color: '#0F172A',
                      }}
                      aria-expanded={isOpen}
                    >
                      <span>{faq.question}</span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          flexShrink: 0,
                          marginLeft: '1rem',
                        }}
                      >
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </button>

                    {isOpen && (
                      <div
                        style={{
                          padding: '0 1.35rem 1.25rem',
                          color: '#475569',
                          lineHeight: 1.65,
                          fontSize: '0.925rem',
                          borderTop: '1px solid #E5E7EB',
                        }}
                      >
                        <p style={{ marginTop: '0.75rem' }}>{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Related Hubs Navigation */}
        {relatedHubs.length > 0 && (
          <section style={{ padding: '3.5rem 0', backgroundColor: '#FFFFFF', borderTop: '1px solid #E5E7EB' }}>
            <div className="container">
              <div className="section-header" style={{ marginBottom: '2rem' }}>
                <span className="section-tag">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                    <polyline points="2 17 12 22 22 17"></polyline>
                    <polyline points="2 12 12 17 22 12"></polyline>
                  </svg>
                  Explore Further
                </span>
                <h2 className="section-title">Explore Other Areas in Tiruvannamalai</h2>
                <p className="section-subtitle">
                  Discover accommodations and transport options in complementary pilgrimage locations.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '1.25rem',
                }}
              >
                {relatedHubs.map((related) => {
                  const href = hubType === 'stay' ? `/stays/${related.slug}` : `/cabs/${related.slug}`;
                  return (
                    <Link
                      key={related.slug}
                      href={href}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '1.35rem',
                        backgroundColor: '#ffffff',
                        border: '1px solid #E5E7EB',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                        borderRadius: 'var(--radius-md, 10px)',
                        textDecoration: 'none',
                        color: 'inherit',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: '#64748B',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          marginBottom: '0.4rem',
                        }}
                      >
                        {hubType === 'stay' ? 'Stay Area' : 'Route Service'}
                      </span>
                      <h4
                        style={{
                          fontSize: '1.05rem',
                          fontWeight: 700,
                          color: '#0F172A',
                          marginBottom: '0.5rem',
                          lineHeight: 1.35,
                        }}
                      >
                        {related.h1}
                      </h4>
                      <p
                        style={{
                          fontSize: '0.85rem',
                          color: '#64748B',
                          lineHeight: 1.5,
                          marginBottom: '1rem',
                        }}
                      >
                        {related.metaDescription.substring(0, 95)}...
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
                        <span>View Listings</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 6. Footer Navigation */}
      <Footer onNotify={(msg) => setToastMessage(msg)} />

      {/* 7. Modals Layer */}
      <Modals
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={selectedStay}
        onCloseStay={() => setSelectedStay(null)}
        selectedListing={selectedListing}
        onCloseListing={() => setSelectedListing(null)}
        selectedRoute={selectedRoute}
        onCloseRoute={() => setSelectedRoute(null)}
        selectedLingam={null}
        onCloseLingam={() => {}}
        isPassOpen={false}
        onClosePass={() => {}}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      {/* 8. Toast Feedback */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {/* 9. Floating Dock Navigation */}
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};

