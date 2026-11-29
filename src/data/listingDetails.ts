import { STAYS_DATA, CAB_ROUTES } from './portalData';
import { DIRECTORY_STAYS } from './directoryStays';
import { STAY_HUBS, CAB_HUBS, ALL_HUB_SLUGS, HubConfig } from './hubConfig';
import type { StayItem, CabRoute, ListingItem } from '../types';
import { slugify } from '../utils/slugUtils';

export interface ListingDetail {
  id: string;
  slug: string;
  name: string;
  type: 'stay' | 'cab';
  category: string;
  locality: string;
  address?: string; // Private mailing address / landmark. NEVER exposed in Google Maps queries.
  price: string;
  priceSubtitle?: string;
  image: string;
  verified: boolean;
  amenities: string[];
  description: string;
  shortDescription?: string;
  status: 'Active' | 'Inactive' | 'Pending';
  phone?: string;
  secondaryPhone?: string;
  whatsappNumber?: string;
  zones: string[];
  googleMapsUrl?: string;
}

const STATIC_DIRECTORY_STAYS: ListingItem[] = DIRECTORY_STAYS;

const STATIC_DIRECTORY_CABS: ListingItem[] = [];

function sanitizeListingSlug(slug: string | undefined, fallbackName: string, fallbackType: 'stay' | 'cab'): string {
  let s = (slug && slug !== 'undefined' && slug.trim() !== '') ? slug.trim() : slugify(fallbackName);
  if (!s) s = fallbackType;
  if (ALL_HUB_SLUGS.has(s)) {
    return `${s}-${fallbackType}`;
  }
  return s;
}

/**
 * Normalizes StayItem into unified ListingDetail
 */
export function normalizeStayItemToDetail(stay: StayItem): ListingDetail {
  const safeSlug = sanitizeListingSlug(stay.slug, stay.name, 'stay');
  return {
    id: stay.id,
    slug: safeSlug,
    name: stay.name,
    type: 'stay',
    category: stay.category,
    locality: stay.locality,
    address: stay.distance,
    price: stay.price,
    priceSubtitle: '/ night',
    image: stay.image,
    verified: stay.verified,
    amenities: stay.amenities || ['Arunachala View', '24h Hot Water', 'Power Backup', 'Pure Veg Dining'],
    description: stay.description,
    status: stay.status || 'Active',
    phone: stay.phone,
    whatsappNumber: stay.whatsappNumber || stay.phone,
    zones: stay.zones || []
  };
}

/**
 * Normalizes CabRoute into unified ListingDetail
 */
export function normalizeCabRouteToDetail(cab: CabRoute): ListingDetail {
  const safeSlug = sanitizeListingSlug(cab.slug, cab.title, 'cab');
  return {
    id: cab.id,
    slug: safeSlug,
    name: cab.title,
    type: 'cab',
    category: cab.badge || 'Verified Cab Service',
    locality: cab.pickup,
    address: `${cab.distance} • ${cab.duration}`,
    price: cab.fareEst,
    image: cab.image,
    verified: true,
    amenities: cab.vehicleTypes || ['AC Sedan (Dzire)', 'Ertiga 6S', 'Innova Crysta'],
    description: `${cab.highlight}. Route: ${cab.highway}. Distance: ${cab.distance} (${cab.duration}). Toll, parking, and driver allowances transparently quoted.`,
    status: cab.status || 'Active',
    phone: cab.phone,
    whatsappNumber: cab.whatsappNumber || cab.phone,
    zones: cab.zones || []
  };
}

/**
 * Normalizes ListingItem into unified ListingDetail
 */
export function normalizeListingItemToDetail(item: ListingItem): ListingDetail {
  const isCab = item.category === 'Taxi / Cab Services';
  const type = isCab ? 'cab' : 'stay';
  const safeSlug = sanitizeListingSlug(item.slug, item.name, type);
  return {
    id: item.id,
    slug: safeSlug,
    name: item.name,
    type,
    category: item.category,
    locality: item.location,
    address: item.address,
    price: item.price,
    priceSubtitle: isCab ? undefined : '/ night',
    image: item.image,
    verified: Boolean(item.verified),
    amenities: item.amenities && item.amenities.length > 0
      ? item.amenities
      : (isCab 
          ? ['Air-Conditioned Cabs', 'Chennai & Bangalore Transfers', '24/7 Availability', 'Doorstep Pickup']
          : ['24h Hot Water', 'Arunachala View', 'Power Backup', 'Pure Veg Dining']),
    description: item.description,
    shortDescription: item.shortDescription,
    status: item.status || 'Active',
    phone: item.phone || item.contactNumber,
    secondaryPhone: item.secondaryPhone,
    whatsappNumber: item.whatsappNumber || undefined,
    zones: item.zones || [],
    googleMapsUrl: item.googleMapsUrl
  };
}

/**
 * Retrieves all hotel/stay listings (both Active and Inactive/Pending for lookup)
 */
export async function getAllHotelDetails(): Promise<ListingDetail[]> {
  const items: ListingDetail[] = [];
  const seenSlugs = new Set<string>();

  // 1. Defaults from STAYS_DATA
  for (const s of STAYS_DATA) {
    const detail = normalizeStayItemToDetail(s);
    if (!seenSlugs.has(detail.slug)) {
      seenSlugs.add(detail.slug);
      items.push(detail);
    }
  }

  // 2. Defaults from STATIC_DIRECTORY_STAYS
  for (const l of STATIC_DIRECTORY_STAYS) {
    const detail = normalizeListingItemToDetail(l);
    if (!seenSlugs.has(detail.slug)) {
      seenSlugs.add(detail.slug);
      items.push(detail);
    }
  }

  // 3. Optional Firestore Hydration at build time
  try {
    const { getFirestoreStays, getFirestoreListings } = await import('../services/firebaseService');
    const [fStays, fListings] = await Promise.all([
      getFirestoreStays().catch(() => []),
      getFirestoreListings().catch(() => [])
    ]);

    for (const fs of fStays) {
      const slug = fs.slug || slugify(fs.name);
      if (slug) {
        const detail = normalizeStayItemToDetail({ ...fs, slug });
        const idx = items.findIndex(i => i.slug === detail.slug || i.id === detail.id);
        if (idx >= 0) {
          items[idx] = detail;
        } else if (!seenSlugs.has(detail.slug)) {
          seenSlugs.add(detail.slug);
          items.push(detail);
        }
      }
    }

    for (const fl of fListings) {
      const slug = fl.slug || slugify(fl.name);
      if (slug && ['Hotels', 'Lodges', 'Homestays'].includes(fl.category)) {
        const detail = normalizeListingItemToDetail({ ...fl, slug });
        const idx = items.findIndex(i => i.slug === detail.slug || i.id === detail.id);
        if (idx >= 0) {
          items[idx] = detail;
        } else if (!seenSlugs.has(detail.slug)) {
          seenSlugs.add(detail.slug);
          items.push(detail);
        }
      }
    }
  } catch (err) {
    // Graceful offline fallback during static build
  }

  return items;
}

/**
 * Retrieves all active hotel listings for static generation and sitemap
 */
export async function getActiveHotelDetails(): Promise<ListingDetail[]> {
  const all = await getAllHotelDetails();
  return all.filter(item => item.status === 'Active');
}

/**
 * Retrieves a single hotel by slug
 */
export async function getHotelBySlug(slug: string): Promise<ListingDetail | null> {
  if (!slug || slug === 'undefined') return null;
  const all = await getAllHotelDetails();
  return all.find(item => item.slug === slug) || null;
}

/**
 * Retrieves all travels/cab listings (both Active and Inactive for lookup)
 */
export async function getAllTravelDetails(): Promise<ListingDetail[]> {
  const items: ListingDetail[] = [];
  const seenSlugs = new Set<string>();

  // 1. Defaults from CAB_ROUTES
  for (const c of CAB_ROUTES) {
    const detail = normalizeCabRouteToDetail(c);
    if (!seenSlugs.has(detail.slug)) {
      seenSlugs.add(detail.slug);
      items.push(detail);
    }
  }

  // 2. Defaults from STATIC_DIRECTORY_CABS
  for (const l of STATIC_DIRECTORY_CABS) {
    const detail = normalizeListingItemToDetail(l);
    if (!seenSlugs.has(detail.slug)) {
      seenSlugs.add(detail.slug);
      items.push(detail);
    }
  }

  // 3. Optional Firestore Hydration at build time
  try {
    const { getFirestoreCabs, getFirestoreListings } = await import('../services/firebaseService');
    const [fCabs, fListings] = await Promise.all([
      getFirestoreCabs().catch(() => []),
      getFirestoreListings().catch(() => [])
    ]);

    for (const fc of fCabs) {
      const slug = fc.slug || slugify(fc.title);
      if (slug) {
        const detail = normalizeCabRouteToDetail({ ...fc, slug });
        const idx = items.findIndex(i => i.slug === detail.slug || i.id === detail.id);
        if (idx >= 0) {
          items[idx] = detail;
        } else if (!seenSlugs.has(detail.slug)) {
          seenSlugs.add(detail.slug);
          items.push(detail);
        }
      }
    }

    for (const fl of fListings) {
      const slug = fl.slug || slugify(fl.name);
      if (slug && fl.category === 'Taxi / Cab Services') {
        const detail = normalizeListingItemToDetail({ ...fl, slug });
        const idx = items.findIndex(i => i.slug === detail.slug || i.id === detail.id);
        if (idx >= 0) {
          items[idx] = detail;
        } else if (!seenSlugs.has(detail.slug)) {
          seenSlugs.add(detail.slug);
          items.push(detail);
        }
      }
    }
  } catch (err) {
    // Graceful offline fallback during static build
  }

  return items;
}

/**
 * Retrieves all active travels listings for static generation and sitemap
 */
export async function getActiveTravelDetails(): Promise<ListingDetail[]> {
  const all = await getAllTravelDetails();
  return all.filter(item => item.status === 'Active');
}

/**
 * Retrieves a single travel listing by slug
 */
export async function getTravelBySlug(slug: string): Promise<ListingDetail | null> {
  if (!slug || slug === 'undefined') return null;
  const all = await getAllTravelDetails();
  return all.find(item => item.slug === slug) || null;
}

/**
 * Returns matching hub configs for a set of zones
 */
export function getMatchingHubs(zones: string[], type: 'stay' | 'cab'): HubConfig[] {
  const hubsDict = type === 'stay' ? STAY_HUBS : CAB_HUBS;
  const matched: HubConfig[] = [];

  for (const hub of Object.values(hubsDict)) {
    if (zones.includes(hub.zone) || zones.includes(hub.slug)) {
      matched.push(hub);
    }
  }

  // Fallback to first hub if no direct match
  if (matched.length === 0) {
    const firstHub = Object.values(hubsDict)[0];
    if (firstHub) matched.push(firstHub);
  }

  return matched;
}

/**
 * Finds related listings sharing at least one zone or category
 */
export async function getRelatedHotels(currentSlug: string, zones: string[]): Promise<ListingDetail[]> {
  const all = await getActiveHotelDetails();
  const filtered = all.filter(item => item.slug !== currentSlug);
  
  // Sort by number of shared zones
  return filtered
    .map(item => ({
      item,
      score: item.zones.filter(z => zones.includes(z)).length
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(res => res.item);
}

/**
 * Finds related travel services sharing at least one zone
 */
export async function getRelatedTravels(currentSlug: string, zones: string[]): Promise<ListingDetail[]> {
  const all = await getActiveTravelDetails();
  const filtered = all.filter(item => item.slug !== currentSlug);

  return filtered
    .map(item => ({
      item,
      score: item.zones.filter(z => zones.includes(z)).length
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(res => res.item);
}

