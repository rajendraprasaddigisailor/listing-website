import { STAYS_DATA, CAB_ROUTES } from './portalData';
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

const STATIC_DIRECTORY_STAYS: ListingItem[] = [
  {
    id: 'LIST-101',
    slug: 'arunachala-ramana-heritage-hotel',
    name: 'Arunachala Ramana Heritage Hotel',
    category: 'Hotels',
    description: 'Premier pilgrimage hotel located walking distance from Sri Ramanasramam with serene meditation courtyard, pure satvik dining, and 24-hr hot water.',
    address: 'Post Office Road, Opp. Sri Ramanasramam, Tiruvannamalai 606603',
    location: 'Ramanasramam Road',
    contactNumber: '+91 94433 11223',
    phone: '+919443311223',
    whatsappNumber: '+919443311223',
    price: '₹2,400 / night',
    image: '/assets/images/stay-resort.webp',
    status: 'Active',
    createdAt: 'Oct 12, 2026',
    zones: ['near-ramanasramam', 'homestay']
  },
  {
    id: 'LIST-102',
    slug: 'sri-murugan-pilgrim-lodge-dormitory',
    name: 'Sri Murugan Pilgrim Lodge & Dormitory',
    category: 'Lodges',
    description: 'Clean, budget-friendly lodge with 24-hr check-in, spacious AC/non-AC rooms, and luggage storage for devotees performing Girivalam.',
    address: 'Near East Gopuram Entrance, Big Street, Tiruvannamalai 606601',
    location: 'East Gopuram',
    contactNumber: '+91 98401 55678',
    phone: '+919840155678',
    whatsappNumber: '+919840155678',
    price: '₹850 / night',
    image: '/assets/images/stay-temple-view.webp',
    status: 'Active',
    createdAt: 'Oct 14, 2026',
    zones: ['near-temple', 'budget', 'near-transit']
  },
  {
    id: 'LIST-103',
    slug: 'annamalaiyar-homestay-organic-gardens',
    name: 'Annamalaiyar Homestay & Organic Gardens',
    category: 'Homestays',
    description: 'Traditional Tamil heritage home stay surrounded by coconut palms, unobstructed Arunachala hill view, homemade South Indian meals.',
    address: '42 Girivalam Outer Ring Road, Near Surya Lingam, Tiruvannamalai 606603',
    location: 'Girivalam Path',
    contactNumber: '+91 97890 33445',
    phone: '+919789033445',
    whatsappNumber: '+919789033445',
    price: '₹1,600 / night',
    image: '/assets/images/stay-cottage.webp',
    status: 'Active',
    createdAt: 'Oct 15, 2026',
    zones: ['girivalam-road', 'homestay']
  },
  {
    id: 'LIST-107',
    slug: 'sannidhi-heritage-eco-retreat',
    name: 'Sannidhi Heritage Eco Retreat',
    category: 'Homestays',
    description: 'Serene eco-cottages on Chengam road with solar power, yoga shala, organic cafe, and guided morning circumambulation walks.',
    address: 'Survey No. 89, Chengam Road, Tiruvannamalai 606603',
    location: 'Chengam Road',
    contactNumber: '+91 91760 44556',
    phone: '+919176044556',
    whatsappNumber: '+919176044556',
    price: '₹2,800 / night',
    image: '/assets/images/stay-resort.webp',
    status: 'Pending',
    createdAt: 'Oct 18, 2026',
    zones: ['near-ramanasramam', 'homestay']
  },
  {
    id: 'LIST-108',
    slug: 'karthikai-guest-lodge-old-town',
    name: 'Karthikai Guest Lodge (Old Town)',
    category: 'Lodges',
    description: 'Convenient traditional stay in old town, close to Pei Gopuram and temple tank, ideal for Karthigai Deepam festival pilgrims.',
    address: '14 Mathalangula Street, Tiruvannamalai 606601',
    location: 'Pei Gopuram / Old Town',
    contactNumber: '+91 93450 12345',
    phone: '+919345012345',
    whatsappNumber: '+919345012345',
    price: '₹900 / night',
    image: '/assets/images/stay-temple-view.webp',
    status: 'Inactive',
    createdAt: 'Sep 29, 2026',
    zones: ['near-temple', 'budget']
  }
];

const STATIC_DIRECTORY_CABS: ListingItem[] = [
  {
    id: 'LIST-106',
    slug: 'arunachala-24-7-pilgrim-taxi-transfers',
    name: 'Arunachala 24/7 Pilgrim Taxi & Airport Transfers',
    category: 'Taxi / Cab Services',
    description: 'Dedicated air-conditioned cabs (Dzire, Ertiga, Innova Crysta) for Chennai airport transfers, Bangalore outstation, and Girivalam circuit drops.',
    address: 'Bus Stand Road, Near Railway Station Junction, Tiruvannamalai 606601',
    location: 'Railway Station / Bus Stand',
    contactNumber: '+91 98842 99001',
    phone: '+919884299001',
    whatsappNumber: '+919884299001',
    price: '₹3,200 / trip',
    image: '/assets/images/cab-travel.webp',
    status: 'Active',
    createdAt: 'Oct 17, 2026',
    zones: ['chennai-airport-taxi', 'bangalore-to-tiruvannamalai', 'local-auto', 'girivalam-auto-tour']
  }
];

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
    phone: cab.phone || '+919884299001',
    whatsappNumber: cab.whatsappNumber || cab.phone || '+919884299001',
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

