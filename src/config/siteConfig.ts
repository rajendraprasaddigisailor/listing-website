/**
 * ============================================================================
 * Central Site Configuration & Brand Metadata for TVM Yatri
 * ============================================================================
 * Single source of truth for site-wide constants including office address,
 * support contact points, and external map coordinates.
 * ============================================================================
 */

export const siteConfig = {
  name: 'TVM Yatri',
  portalTitle: 'TVM Yatri | Tiruvannamalai Stays & Travel Desk',
  tagline: 'Tiruvannamalai Stays & Travel Desk',
  logo: '/tvm-yatri-logo.png',
  logoTransparent: '/tvm-yatri-logo-transparent.png',
  supportPhone: '+91 98400 12345',
  email: 'tvmyatri@gmail.com',
  officeAddress: {
    streetAddress: '517, Thamarai Nagar',
    addressLocality: 'Tiruvannamalai',
    addressRegion: 'Tamil Nadu',
    postalCode: '606601',
    addressCountry: 'India',
    addressCountryCode: 'IN',
    // Full single-line formatted address
    full: '517, Thamarai Nagar, Tiruvannamalai - 606601, Tamil Nadu, India',
    // Multi-line representation matching exact requested format
    lines: [
      '517, Thamarai Nagar,',
      'Tiruvannamalai - 606601,',
      'Tamil Nadu, India'
    ] as const,
    // Google Maps search query link
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=517+Thamarai+Nagar+Tiruvannamalai+606601'
  }
} as const;

export type SiteConfig = typeof siteConfig;
export const OFFICE_ADDRESS = siteConfig.officeAddress;
export const SITE_URL = 'https://tvmyatri.com';

