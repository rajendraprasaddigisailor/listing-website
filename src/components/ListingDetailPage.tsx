'use client';

import React, { useState, useEffect } from 'react';
import { Link } from './Link';
import { Header } from './Header';
import { Footer } from './Footer';
import { DockNavigation } from './DockNavigation';
import { Modals } from './Modals';
import { Toast } from './Toast';
import { buildTelLink, buildWhatsAppLink, formatPhoneDisplay } from '../utils/phoneUtils';
import { trackClickEvent, trackPageView, trackEvent, trackAndFollowLink } from '../services/analyticsService';
import { cleanLegacyHash } from '../utils/navigation';
import { updatePageMeta } from '../utils/seo';
import type { ListingDetail } from '../data/listingDetails';
import type { HubConfig } from '../data/hubConfig';
import type { StayItem, CabRoute } from '../types';
import { getCategoryPlaceholderImage } from '../utils/categoryUtils';

interface ListingDetailPageProps {
  listing: ListingDetail;
  primaryHub: HubConfig | null;
  matchingHubs: HubConfig[];
  relatedListings: ListingDetail[];
}

export const ListingDetailPage: React.FC<ListingDetailPageProps> = ({
  listing,
  primaryHub,
  matchingHubs,
  relatedListings
}) => {
  const [isPournamiOpen, setIsPournamiOpen] = useState(false);
  const [selectedStay, setSelectedStay] = useState<StayItem | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<CabRoute | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isStay = listing.type === 'stay';

  useEffect(() => {
    cleanLegacyHash();
    const pagePath = isStay ? `/hotels/${listing.slug}` : `/travels/${listing.slug}`;
    const pageTitle = `${listing.name} | TVM Yatri`;
    updatePageMeta({
      title: pageTitle,
      description: listing.description || `${listing.name} in Tiruvannamalai — verified pilgrim directory listing on TVM Yatri.`,
      canonicalPath: pagePath,
    });
    trackPageView(pagePath, pageTitle);
    trackEvent('view_property', {
      property_id: listing.id,
      property_name: listing.name,
      property_slug: listing.slug,
      zone: listing.zones?.[0] || '',
      category: listing.category,
      source_page: pagePath
    });
  }, [listing.slug, listing.name, listing.description, listing.zones, listing.category, listing.id, isStay]);

  const parentHubHref = primaryHub 
    ? (isStay ? `/stays/${primaryHub.slug}` : `/cabs/${primaryHub.slug}`) 
    : (isStay ? '/stays' : '/cabs');
  const parentHubLabel = primaryHub ? primaryHub.h1 : (isStay ? 'Stays' : 'Cabs');

  // Google Maps search query using strictly Name and Locality (never exposing private mailing address)
  const mapsSearchQuery = encodeURIComponent(`${listing.name} ${listing.locality} Tiruvannamalai`);
  const mapsUrl = listing.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${mapsSearchQuery}`;

  const handleCallClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = buildTelLink(listing.phone);
    const p = trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: listing.type,
      event_type: 'call_click',
      property_slug: listing.slug,
      zone: listing.zones?.[0] || '',
      category: listing.category,
    });
    void trackAndFollowLink(e, href, '_self', p);
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = buildWhatsAppLink(listing.whatsappNumber, listing.name);
    const p = trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: listing.type,
      event_type: 'whatsapp_click',
      property_slug: listing.slug,
      zone: listing.zones?.[0] || '',
      category: listing.category,
    });
    void trackAndFollowLink(e, href, '_blank', p);
  };

  const handleBookClick = () => {
    trackEvent('book_click', {
      property_id: listing.id,
      property_name: listing.name,
      property_slug: listing.slug,
      zone: listing.zones?.[0] || '',
      category: listing.category,
      source_page: isStay ? `/hotels/${listing.slug}/` : `/travels/${listing.slug}/`
    });
    trackClickEvent({
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: listing.type,
      event_type: 'book_click'
    });

    if (isStay) {
      setSelectedStay({
        id: listing.id,
        slug: listing.slug,
        name: listing.name,
        category: listing.category,
        categoryType: 'temple',
        locality: listing.locality,
        distance: listing.locality,
        price: listing.price,
        image: listing.image,
        verified: listing.verified,
        amenities: listing.amenities,
        description: listing.description,
        phone: listing.phone,
        whatsappNumber: listing.whatsappNumber
      });
    } else {
      setSelectedRoute({
        id: listing.id,
        slug: listing.slug,
        title: listing.name,
        pickup: listing.locality,
        distance: listing.locality,
        duration: 'On Request',
        highway: 'Tiruvannamalai Service',
        highlight: listing.description,
        badge: listing.category,
        fareEst: listing.price,
        image: listing.image,
        vehicleTypes: listing.amenities,
        phone: listing.phone,
        whatsappNumber: listing.whatsappNumber
      });
    }
  };

  return (
    <div className="detail-page-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-main, #ffffff)' }}>
      {/* 1. Top Header */}
      <Header onOpenPournamiModal={() => setIsPournamiOpen(true)} />

      {/* 2. Main Content */}
      <main style={{ flexGrow: 1, paddingBottom: '5rem' }}>
        {/* Breadcrumb Navigation */}
        <nav 
          aria-label="Breadcrumb" 
          style={{ 
            backgroundColor: '#FFFFFF', 
            borderBottom: '1px solid #E5E7EB', 
            padding: '0.85rem 0' 
          }}
        >
          <div className="container">
            <ol 
              style={{ 
                display: 'flex', 
                flexWrap: 'wrap', 
                alignItems: 'center', 
                gap: '0.5rem', 
                margin: 0, 
                padding: 0, 
                listStyle: 'none',
                fontSize: '0.875rem',
                color: '#64748B'
              }}
            >
              <li>
                <Link href="/" style={{ color: '#64748B', textDecoration: 'none', fontWeight: 500 }}>
                  Home
                </Link>
              </li>
              <li aria-hidden="true" style={{ color: '#94A3B8' }}>/</li>
              <li>
                <Link href={isStay ? '/stays' : '/cabs'} style={{ color: '#64748B', textDecoration: 'none', fontWeight: 500 }}>
                  {isStay ? 'Stays' : 'Cabs'}
                </Link>
              </li>
              {primaryHub && (
                <>
                  <li aria-hidden="true" style={{ color: '#94A3B8' }}>/</li>
                  <li>
                    <Link href={parentHubHref} style={{ color: '#64748B', textDecoration: 'none', fontWeight: 500 }}>
                      {primaryHub.h1.replace('Stays Near ', '').replace('Hotels & Resorts on ', '').replace('Stays ', '')}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true" style={{ color: '#94A3B8' }}>/</li>
              <li aria-current="page" style={{ color: '#0F172A', fontWeight: 600 }}>
                {listing.name}
              </li>
            </ol>
          </div>
        </nav>

        {/* Listing Showcase Header Card */}
        <section style={{ padding: '2.5rem 0 1.5rem' }}>
          <div className="container">
            <div 
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg, 16px)',
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                overflow: 'hidden'
              }}
            >
              <div 
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: 0
                }}
              >
                {/* Hero Media Column */}
                <div style={{ position: 'relative', minHeight: '340px', maxHeight: '480px', backgroundColor: '#F3F4F6' }}>
                  <img
                    src={(listing.image && listing.image.trim() !== '') ? listing.image : getCategoryPlaceholderImage(listing.category, listing.zones)}
                    alt={listing.name}
                    onError={(e) => {
                      const fallback = getCategoryPlaceholderImage(listing.category, listing.zones);
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block'
                    }}
                  />
                  <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span 
                      style={{
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        color: '#FFFFFF',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '6px',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        backdropFilter: 'blur(4px)'
                      }}
                    >
                      {listing.category}
                    </span>
                    {listing.verified ? (
                      <span 
                        style={{
                          backgroundColor: '#16A34A',
                          color: '#FFFFFF',
                          padding: '0.35rem 0.75rem',
                          borderRadius: '6px',
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem'
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        Verified
                      </span>
                    ) : (
                      <span 
                        style={{
                          backgroundColor: 'rgba(15, 23, 42, 0.75)',
                          color: '#F8FAFC',
                          padding: '0.35rem 0.75rem',
                          borderRadius: '6px',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          backdropFilter: 'blur(4px)'
                        }}
                      >
                        Listed
                      </span>
                    )}
                  </div>
                </div>

                {/* Details & Direct Actions Column */}
                <div style={{ padding: '2rem 2.5rem', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#B45309', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <span>{listing.locality}</span>
                  </div>

                  <h1 
                    style={{
                      fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
                      fontWeight: 800,
                      color: '#0F172A',
                      lineHeight: 1.25,
                      margin: '0 0 1rem 0'
                    }}
                  >
                    {listing.name}
                  </h1>

                  {/* Tariff Card */}
                  <div 
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #E5E7EB',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                      borderRadius: '12px',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '0.5rem',
                      marginBottom: '1.5rem'
                    }}
                  >
                    <span style={{ fontSize: '0.875rem', color: '#64748B', fontWeight: 600 }}>Tariff / Fare:</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A' }}>
                      {listing.price}
                    </span>
                    {listing.priceSubtitle && (
                      <span style={{ fontSize: '0.875rem', color: '#64748B' }}>
                        {listing.priceSubtitle}
                      </span>
                    )}
                  </div>

                  {/* Direct Contact & Booking Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {/* Primary Booking Button */}
                    <button
                      onClick={handleBookClick}
                      className="btn-primary"
                      style={{
                        width: '100%',
                        padding: '0.85rem 1.5rem',
                        fontSize: '1rem',
                        fontWeight: 700,
                        backgroundColor: 'var(--saffron-500, #F97316)',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: 'var(--radius-md, 8px)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 4px 12px rgba(249, 115, 22, 0.25)',
                        transition: 'background-color 0.2s'
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      <span>Book / Enquire Availability</span>
                    </button>

                    {/* Quick Call & WhatsApp Buttons (WhatsApp hidden if not provided) */}
                    <div style={{ display: 'grid', gridTemplateColumns: listing.whatsappNumber ? '1fr 1fr' : '1fr', gap: '0.75rem' }}>
                      <a
                        href={buildTelLink(listing.phone)}
                        onClick={handleCallClick}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius-md, 8px)',
                          fontSize: '0.925rem',
                          fontWeight: 700,
                          backgroundColor: '#EFF6FF',
                          color: '#1D4ED8',
                          border: '1px solid #BFDBFE',
                          textDecoration: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                        <span>Call Host</span>
                      </a>

                      {listing.whatsappNumber && (
                        <a
                          href={buildWhatsAppLink(listing.whatsappNumber, listing.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleWhatsAppClick}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.45rem',
                            padding: '0.75rem 1rem',
                            borderRadius: 'var(--radius-md, 8px)',
                            fontSize: '0.925rem',
                            fontWeight: 700,
                            backgroundColor: '#F0FDF4',
                            color: '#15803D',
                            border: '1px solid #BBF7D0',
                            textDecoration: 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                          </svg>
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>

                    {/* Optional Secondary Phone Contact */}
                    {listing.secondaryPhone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: '#64748B', marginTop: '0.25rem' }}>
                        <span>Alternate / Landline:</span>
                        <a 
                          href={buildTelLink(listing.secondaryPhone)} 
                          style={{ color: '#1D4ED8', fontWeight: 600, textDecoration: 'none' }}
                        >
                          {formatPhoneDisplay(listing.secondaryPhone)}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Google Maps Search Link (Privacy Safe: Name + Locality Only) */}
                  <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px dashed #E2E8F0' }}>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        const p = trackEvent('directions_click', {
                          property_id: listing.id,
                          property_name: listing.name,
                          property_slug: listing.slug,
                          zone: listing.zones?.[0] || '',
                          category: listing.category,
                          source_page: isStay ? `/hotels/${listing.slug}` : `/travels/${listing.slug}`
                        });
                        void trackAndFollowLink(e, mapsUrl, '_blank', p);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        color: '#0284C7',
                        textDecoration: 'none',
                        fontSize: '0.875rem',
                        fontWeight: 600
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
                      </svg>
                      <span>Get Directions on Google Maps</span>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Overview & Amenities Section */}
        <section style={{ padding: '1.5rem 0' }}>
          <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.75rem' }}>
              {/* Left Column: Description & Highlights */}
              <div 
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg, 16px)',
                  border: '1px solid #E2E8F0',
                  padding: '2rem'
                }}
              >
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', marginBottom: '1rem' }}>
                  About {listing.name}
                </h2>
                <p style={{ color: '#334155', fontSize: '1rem', lineHeight: 1.7, margin: 0 }}>
                  {listing.description}
                </p>

                {/* Amenities / Features */}
                {listing.amenities && listing.amenities.length > 0 && (
                  <div style={{ marginTop: '2rem' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.85rem' }}>
                      {isStay ? 'Pilgrim Amenities & Facilities' : 'Vehicle Types & Route Highlights'}
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {listing.amenities.map((amenity, idx) => (
                        <span
                          key={idx}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            padding: '0.45rem 0.85rem',
                            backgroundColor: '#F3F4F6',
                            border: '1px solid #E5E7EB',
                            color: '#334155',
                            borderRadius: '8px',
                            fontSize: '0.875rem',
                            fontWeight: 600
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2.5">
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Area Hubs & Pilgrimage Neighborhoods */}
              <div 
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg, 16px)',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.5rem' }}>
                  Explore Tiruvannamalai Areas
                </h2>
                <p style={{ color: '#64748B', fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                  This property is located in the {listing.locality} pilgrimage zone. View more verified accommodations and travel options in related areas:
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  {matchingHubs.map((hub) => (
                    <Link
                      key={hub.slug}
                      href={isStay ? `/stays/${hub.slug}` : `/cabs/${hub.slug}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.85rem 1rem',
                        backgroundColor: '#ffffff',
                        border: '1px solid #E5E7EB',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                        borderRadius: '10px',
                        textDecoration: 'none',
                        color: '#0F172A',
                        fontWeight: 600,
                        fontSize: '0.925rem',
                        transition: 'all 0.2s'
                      }}
                    >
                      <span>{hub.h1}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </Link>
                  ))}
                </div>

                {/* Back to Hub / Category button */}
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #E5E7EB' }}>
                  <Link
                    href={parentHubHref}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      color: 'var(--saffron-600, #EA580C)',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                      fontWeight: 700
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="19" y1="12" x2="5" y2="12"></line>
                      <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                    <span>View All {parentHubLabel}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Listings Section */}
        {relatedListings && relatedListings.length > 0 && (
          <section style={{ padding: '2rem 0 3rem' }}>
            <div className="container">
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.35rem 0' }}>
                  Other Recommended {isStay ? 'Stays' : 'Cab Services'} in This Zone
                </h2>
                <p style={{ color: '#64748B', fontSize: '0.925rem', margin: 0 }}>
                  Compare similar verified options around Tiruvannamalai
                </p>
              </div>

              <div 
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                  gap: '1.5rem'
                }}
              >
                {relatedListings.map((related) => {
                  const relatedHref = related.type === 'cab' 
                    ? `/travels/${related.slug}` 
                    : `/hotels/${related.slug}`;

                  return (
                    <article
                      key={related.id}
                      className="stay-card"
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 'var(--radius-lg, 12px)',
                        overflow: 'hidden',
                        border: '1px solid #E5E7EB',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <Link href={relatedHref} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div style={{ height: '180px', position: 'relative', backgroundColor: '#F3F4F6' }}>
                          <img
                            src={(related.image && related.image.trim() !== '') ? related.image : getCategoryPlaceholderImage(related.category, related.zones)}
                            alt={related.name}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              const fallback = getCategoryPlaceholderImage(related.category, related.zones);
                              if (e.currentTarget.src !== fallback) {
                                e.currentTarget.src = fallback;
                              }
                            }}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <span className="stay-category-badge">{related.category}</span>
                        </div>
                      </Link>

                      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                        <div className="stay-locality" style={{ marginBottom: '0.35rem' }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          </svg>
                          {related.locality}
                        </div>

                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A' }}>
                          <Link href={relatedHref} style={{ textDecoration: 'none', color: '#0F172A' }}>
                            {related.name}
                          </Link>
                        </h3>

                        <p style={{ color: '#64748B', fontSize: '0.8125rem', lineHeight: 1.5, margin: '0 0 1rem 0', flexGrow: 1 }}>
                          {related.description.length > 90 ? `${related.description.substring(0, 90)}...` : related.description}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid #E5E7EB' }}>
                          <div className="stay-price-box">
                            <span className="price-label">Tariff</span>
                            <span className="price-value" style={{ fontSize: '1.05rem' }}>{related.price}</span>
                          </div>

                          <Link
                            href={relatedHref}
                            className="btn-stay-details"
                            style={{
                              padding: '0.5rem 0.95rem',
                              textDecoration: 'none',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem'
                            }}
                          >
                            <span>View Details</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="9 18 15 12 9 6"></polyline>
                            </svg>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 3. Footer */}
      <Footer onNotify={(msg) => setToastMessage(msg)} />

      {/* 4. Modals Layer */}
      <Modals
        isPournamiOpen={isPournamiOpen}
        onClosePournami={() => setIsPournamiOpen(false)}
        selectedStay={selectedStay}
        onCloseStay={() => setSelectedStay(null)}
        selectedRoute={selectedRoute}
        onCloseRoute={() => setSelectedRoute(null)}
        selectedLingam={null}
        onCloseLingam={() => {}}
        onSubmitSuccess={(msg) => setToastMessage(msg)}
      />

      {/* 5. Toast Feedback */}
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}

      {/* 6. Floating Dock Navigation */}
      <DockNavigation onOpenPournamiModal={() => setIsPournamiOpen(true)} />
    </div>
  );
};
