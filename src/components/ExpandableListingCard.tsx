'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Link } from './Link';
import { buildTelLink, buildWhatsAppLink } from '../utils/phoneUtils';
import { trackClickEvent, sendGAEvent, trackAndFollowLink } from '../services/analyticsService';
import type { ListingType } from '../types';
import { getCategoryPlaceholderImage } from '../utils/categoryUtils';

export interface ExpandableListingItem {
  id: string;
  slug: string;
  name: string;
  type: ListingType;
  category: string;
  badge?: string;
  locality?: string;
  distance?: string;
  duration?: string;
  highway?: string;
  highlight?: string;
  price: string;
  priceSubtitle?: string;
  image: string;
  verified?: boolean;
  amenities?: string[];
  vehicleTypes?: string[];
  description: string;
  phone?: string;
  whatsappNumber?: string;
  detailsLabel?: string;
}

export interface ExpandableListingCardProps {
  sectionId: string;
  listing: ExpandableListingItem;
  cardStyle?: 'stay' | 'route';
  className?: string;
  style?: React.CSSProperties;
}

export const ExpandableListingCard: React.FC<ExpandableListingCardProps> = ({
  sectionId,
  listing,
  cardStyle = 'stay',
  className = '',
  style,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Unique layoutId per card and per section, never the title
  const cardLayoutId = shouldReduceMotion ? undefined : `${sectionId}-${listing.id}`;
  const imageLayoutId = shouldReduceMotion ? undefined : `image-${sectionId}-${listing.id}`;
  const titleLayoutId = shouldReduceMotion ? undefined : `title-${sectionId}-${listing.id}`;

  const isCab = listing.type === 'cab' || listing.category === 'Taxi / Cab Services';
  const detailHref = isCab ? `/travels/${listing.slug}/` : `/hotels/${listing.slug}/`;
  const effectivePhone = listing.phone;
  const hasPhone = Boolean(effectivePhone);
  const hasWhatsApp = Boolean(listing.whatsappNumber);

  const rawAmenities = (listing.amenities && listing.amenities.length > 0)
    ? listing.amenities
    : (listing.vehicleTypes || []);
  const visibleAmenities = rawAmenities.slice(0, 3);
  const remainingAmenitiesCount = rawAmenities.length - 3;

  const priceAlreadyHasSuffix = Boolean(
    listing.price && (
      listing.price.toLowerCase().includes('/ night') ||
      listing.price.toLowerCase().includes('/night') ||
      listing.price.toLowerCase().includes('one-way') ||
      listing.price.toLowerCase().includes('per night')
    )
  );

  let priceSuffix = '';
  if (!priceAlreadyHasSuffix) {
    if (isCab) {
      priceSuffix = listing.priceSubtitle && !listing.priceSubtitle.toLowerCase().includes('estimated')
        ? listing.priceSubtitle
        : 'one-way';
    } else {
      priceSuffix = listing.priceSubtitle || '/ night';
    }
  }

  const priceLabel = isCab
    ? (listing.priceSubtitle?.toLowerCase().includes('estimated') ? 'ESTIMATED' : 'ONE-WAY FARE')
    : 'FROM';
  const detailsBtnLabel = listing.detailsLabel || (isCab ? 'Explore Route' : 'Book / Details');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Accessibility: lock scroll, make #root inert, close on Escape, return focus on close
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.setAttribute('inert', '');
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Focus the dialog on open
    setTimeout(() => {
      dialogRef.current?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = originalOverflow;
      if (rootEl) {
        rootEl.removeAttribute('inert');
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
    // Expand event sent to GA4 only (never to Firestore)
    sendGAEvent('expand_card', {
      property_id: listing.id,
      property_name: listing.name,
      property_slug: listing.slug,
      category: listing.category,
      section_id: sectionId,
      source_page: typeof window !== 'undefined' ? window.location.pathname : '/',
      listing_id: listing.id,
      listing_name: listing.name,
      listing_type: listing.type,
    });
  };

  const handleClose = () => {
    setIsOpen(false);
    // Return focus to the trigger card on close
    setTimeout(() => {
      cardRef.current?.focus();
    }, 50);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent opening when clicking interactive elements (links, buttons)
    const target = e.target as HTMLElement;
    if (target.closest('a') || target.closest('button')) {
      return;
    }
    handleOpen();
  };

  const handleKeyDownCard = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const target = e.target as HTMLElement;
      if (target.closest('a') || target.closest('button')) {
        return;
      }
      e.preventDefault();
      handleOpen();
    }
  };

  return (
    <>
      {/* =========================================================================
          1. Collapsed Card (Static DOM friendly for SEO, interactive on click)
          ========================================================================= */}
      <motion.article
        ref={cardRef}
        layoutId={cardLayoutId}
        onClick={handleCardClick}
        onKeyDown={handleKeyDownCard}
        tabIndex={0}
        role="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`${listing.name}. Click to view quick details.`}
        className={`stay-card ${isCab || cardStyle === 'route' ? 'route-card' : ''} expandable-card-clickable ${className}`}
        style={style}
      >
        <motion.div layoutId={imageLayoutId} className="stay-card-media">
          <img 
            src={(listing.image && listing.image.trim() !== '') ? listing.image : getCategoryPlaceholderImage(listing.category)} 
            alt={listing.name} 
            loading="lazy" 
            decoding="async" 
            onError={(e) => {
              const fallback = getCategoryPlaceholderImage(listing.category);
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
          />
          <span className={isCab ? 'route-badge' : 'stay-category-badge'}>
            {listing.badge || listing.category}
          </span>
          {listing.verified ? (
            <span className="verified-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              Verified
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
        </motion.div>

        <div className="stay-card-body">
          {listing.locality && (
            <div className="stay-locality" title={listing.locality}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>{listing.locality}</span>
            </div>
          )}

          <motion.h3 layoutId={titleLayoutId} className="stay-title" title={listing.name}>
            <Link
              to={detailHref}
              onClick={(e) => e.stopPropagation()}
            >
              {listing.name}
            </Link>
          </motion.h3>

          {listing.distance && (
            <div className="stay-distance" title={listing.distance}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
              </svg>
              <span>{listing.distance}</span>
            </div>
          )}

          {visibleAmenities.length > 0 && (
            <div className="stay-amenities">
              {visibleAmenities.map((amenity, idx) => (
                <span key={idx} className="amenity-tag">
                  {amenity}
                </span>
              ))}
              {remainingAmenitiesCount > 0 && (
                <span
                  className="amenity-tag amenity-more"
                  title={`${remainingAmenitiesCount} more: ${rawAmenities.slice(3).join(', ')}`}
                >
                  +{remainingAmenitiesCount} more
                </span>
              )}
            </div>
          )}

          {listing.description && (
            <p className="stay-card-desc">
              {listing.description}
            </p>
          )}

          <div className="stay-card-footer">
            <div className="stay-card-footer-top">
              <div className="stay-price-box">
                <span className="price-label">{priceLabel}</span>
                <span className="price-value">
                  {listing.price}{' '}
                  {priceSuffix && <span>{priceSuffix}</span>}
                </span>
              </div>

              <Link
                to={detailHref}
                className={isCab ? 'btn-route-action' : 'btn-stay-details'}
                onClick={(e) => {
                  e.stopPropagation();
                  trackClickEvent({
                    listing_id: listing.id,
                    listing_name: listing.name,
                    listing_type: listing.type,
                    event_type: 'book_click',
                    property_slug: listing.slug,
                    category: listing.category
                  });
                }}
                aria-label={`${detailsBtnLabel} for ${listing.name}`}
              >
                <span>{detailsBtnLabel}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </Link>
            </div>

            {/* Call + WhatsApp Action Row */}
            {(hasPhone || hasWhatsApp) && (
              <div className="card-action-row" style={{ display: 'grid', gridTemplateColumns: (hasPhone && hasWhatsApp) ? '1fr 1fr' : '1fr', gap: '0.5rem' }}>
                {hasPhone && (
                  <a
                    href={buildTelLink(effectivePhone)}
                    onClick={(e) => {
                      e.stopPropagation();
                      const href = buildTelLink(effectivePhone);
                      const p = trackClickEvent({
                        listing_id: listing.id,
                        listing_name: listing.name,
                        listing_type: listing.type,
                        event_type: 'call_click',
                        property_slug: listing.slug,
                        category: listing.category
                      });
                      void trackAndFollowLink(e, href, '_self', p);
                    }}
                    className="btn-listing-action btn-listing-call"
                    title={`Call ${listing.name}`}
                    aria-label={`Call ${listing.name}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    <span>Call</span>
                  </a>
                )}

                {hasWhatsApp && (
                  <a
                    href={buildWhatsAppLink(listing.whatsappNumber, listing.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      const href = buildWhatsAppLink(listing.whatsappNumber, listing.name);
                      const p = trackClickEvent({
                        listing_id: listing.id,
                        listing_name: listing.name,
                        listing_type: listing.type,
                        event_type: 'whatsapp_click',
                        property_slug: listing.slug,
                        category: listing.category
                      });
                      void trackAndFollowLink(e, href, '_blank', p);
                    }}
                    className="btn-listing-action btn-listing-whatsapp"
                    title={`WhatsApp enquiry for ${listing.name}`}
                    aria-label={`WhatsApp enquiry for ${listing.name}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.article>

      {/* =========================================================================
          2. Expanded View (Modal Dialog Portal with Framer Motion Animation)
          ========================================================================= */}
      {mounted && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isOpen && (
            <div className="expandable-overlay-backdrop-container" onClick={handleClose}>
              <motion.div
                key={`backdrop-${sectionId}-${listing.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="expandable-overlay-backdrop"
              />

              <div className="expandable-modal-wrapper" onClick={(e) => e.stopPropagation()}>
                <motion.div
                  ref={dialogRef}
                  layoutId={cardLayoutId}
                  className="expandable-modal-dialog"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${listing.name} details dialog`}
                  tabIndex={-1}
                >
                  {/* Sticky Close Button */}
                  <button
                    type="button"
                    className="expandable-modal-close-btn"
                    onClick={handleClose}
                    aria-label="Close dialog"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>

                  {/* Expanded Large Media */}
                  <motion.div
                    layoutId={imageLayoutId}
                    className="expandable-modal-media"
                  >
                    <img 
                      src={(listing.image && listing.image.trim() !== '') ? listing.image : getCategoryPlaceholderImage(listing.category)} 
                      alt={listing.name} 
                      onError={(e) => {
                        const fallback = getCategoryPlaceholderImage(listing.category);
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                    />
                    <span className="stay-category-badge">{listing.badge || listing.category}</span>
                    {listing.verified ? (
                      <span className="verified-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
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
                  </motion.div>

                  {/* Expanded Body Content */}
                  <div className="expandable-modal-body">
                    {listing.locality && (
                      <div className="stay-locality" style={{ fontSize: '0.875rem' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        {listing.locality}
                      </div>
                    )}

                    <motion.h3
                      layoutId={titleLayoutId}
                      className="stay-title"
                      style={{ fontSize: '1.45rem', lineHeight: 1.3, margin: 0 }}
                    >
                      {listing.name}
                    </motion.h3>

                    {listing.distance && (
                      <div className="stay-distance" style={{ fontSize: '0.875rem' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                        </svg>
                        {listing.distance}
                      </div>
                    )}

                    {/* Amenities / Vehicle tags */}
                    {listing.amenities && listing.amenities.length > 0 && (
                      <div className="stay-amenities" style={{ flexWrap: 'wrap', gap: '0.4rem', margin: '0.25rem 0' }}>
                        {listing.amenities.map((amenity, idx) => (
                          <span key={idx} className="amenity-tag" style={{ fontSize: '0.785rem', padding: '0.3rem 0.65rem' }}>
                            {amenity}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Full Description */}
                    {listing.description && (
                      <div className="expandable-modal-desc">
                        {listing.description}
                      </div>
                    )}

                    {/* Action & Pricing Footer */}
                    <div className="expandable-modal-actions">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div className="stay-price-box">
                          <span className="price-label">{listing.priceSubtitle ? 'Tariff / Route Rate' : 'Tariff From'}</span>
                          <span className="price-value" style={{ fontSize: '1.35rem' }}>
                            {listing.price} {listing.priceSubtitle && <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#64748B' }}>{listing.priceSubtitle}</span>}
                          </span>
                        </div>

                        {/* "View full page" Link */}
                        <Link
                          to={detailHref}
                          className="btn-stay-details"
                          onClick={(e) => {
                            e.stopPropagation();
                            trackClickEvent({
                              listing_id: listing.id,
                              listing_name: listing.name,
                              listing_type: listing.type,
                              event_type: 'book_click',
                              property_slug: listing.slug,
                              category: listing.category
                            });
                            handleClose();
                          }}
                          aria-label={`View full page for ${listing.name}`}
                          style={{
                            padding: '0.65rem 1.15rem',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                          }}
                        >
                          <span>View full page</span>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                            <polyline points="9 18 15 12 9 6"></polyline>
                          </svg>
                        </Link>
                      </div>

                      {/* Call + WhatsApp Action Buttons */}
                      {(hasPhone || hasWhatsApp) && (
                        <div style={{ display: 'grid', gridTemplateColumns: (hasPhone && hasWhatsApp) ? '1fr 1fr' : '1fr', gap: '0.65rem', paddingTop: '0.75rem', borderTop: '1px dashed #E2E8F0', width: '100%' }}>
                          {hasPhone && (
                            <a
                              href={buildTelLink(effectivePhone)}
                              onClick={(e) => {
                                e.stopPropagation();
                                const href = buildTelLink(effectivePhone);
                                const p = trackClickEvent({
                                  listing_id: listing.id,
                                  listing_name: listing.name,
                                  listing_type: listing.type,
                                  event_type: 'call_click',
                                  property_slug: listing.slug,
                                  category: listing.category
                                });
                                void trackAndFollowLink(e, href, '_self', p);
                              }}
                              className="btn-listing-action btn-listing-call"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.45rem',
                                padding: '0.65rem 0.75rem',
                                borderRadius: 'var(--radius-sm, 6px)',
                                fontSize: '0.875rem',
                                fontWeight: 700,
                                backgroundColor: '#EFF6FF',
                                color: '#1D4ED8',
                                border: '1px solid #BFDBFE',
                                textDecoration: 'none',
                                cursor: 'pointer',
                              }}
                              title={`Call ${listing.name}`}
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                              </svg>
                              <span>Call Now</span>
                            </a>
                          )}

                          {hasWhatsApp && (
                            <a
                              href={buildWhatsAppLink(listing.whatsappNumber, listing.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.stopPropagation();
                                const href = buildWhatsAppLink(listing.whatsappNumber, listing.name);
                                const p = trackClickEvent({
                                  listing_id: listing.id,
                                  listing_name: listing.name,
                                  listing_type: listing.type,
                                  event_type: 'whatsapp_click',
                                  property_slug: listing.slug,
                                  category: listing.category
                                });
                                void trackAndFollowLink(e, href, '_blank', p);
                              }}
                              className="btn-listing-action btn-listing-whatsapp"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.45rem',
                                padding: '0.65rem 0.75rem',
                                borderRadius: 'var(--radius-sm, 6px)',
                                fontSize: '0.875rem',
                                fontWeight: 700,
                                backgroundColor: '#F0FDF4',
                                color: '#15803D',
                                border: '1px solid #BBF7D0',
                                textDecoration: 'none',
                                cursor: 'pointer',
                              }}
                              title={`WhatsApp enquiry for ${listing.name}`}
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                              </svg>
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default ExpandableListingCard;

