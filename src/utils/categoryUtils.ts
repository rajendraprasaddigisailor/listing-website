import type { ListingCategory } from '../types';

/**
 * ============================================================================
 * Canonical Category & Zone Normalization Utilities
 * ============================================================================
 * Shared across Admin Dashboard, CSV Importer, Directory Listings, Hub Pages,
 * and Accommodations views to guarantee 100% filter consistency.
 * ============================================================================
 */

export const PUBLIC_CATEGORIES: ListingCategory[] = [
  'Hotels',
  'Lodges',
  'Homestays',
  'Restaurants',
  'Tourist Places',
  'Taxi / Cab Services'
];

/**
 * Maps any raw Property Type or category variation (e.g. "Heritage Hotel", "Resort",
 * "Boutique Hotel", "Guest House", "Taxi", "Cabs") to one of the 6 canonical
 * public categories.
 */
export function normalizeToPublicCategory(rawType: string | undefined | null): ListingCategory {
  if (!rawType) return 'Hotels';
  const clean = rawType.trim().toLowerCase();

  // 1. Taxi & Cabs
  if (
    clean.includes('cab') ||
    clean.includes('taxi') ||
    clean.includes('travel') ||
    clean.includes('car') ||
    clean.includes('driver') ||
    clean.includes('transport')
  ) {
    return 'Taxi / Cab Services';
  }

  // 2. Restaurants & Dining
  if (
    clean.includes('restaurant') ||
    clean.includes('dining') ||
    clean.includes('mess') ||
    clean.includes('bhavan') ||
    clean.includes('food') ||
    clean.includes('cafe') ||
    clean.includes('tiffin')
  ) {
    return 'Restaurants';
  }

  // 3. Tourist Places & Sacred Sites
  if (
    clean.includes('tourist') ||
    clean.includes('temple') ||
    clean.includes('shrine') ||
    clean.includes('place') ||
    clean.includes('sight') ||
    clean.includes('lingam') ||
    clean.includes('attraction')
  ) {
    return 'Tourist Places';
  }

  // 4. Homestays, Ashrams & Spiritual Guest Houses
  if (
    clean.includes('homestay') ||
    clean.includes('ashram') ||
    clean.includes('guest house') ||
    clean.includes('guesthouse') ||
    clean.includes('cottage') ||
    clean.includes('heritage stay') ||
    clean.includes('villa') ||
    clean.includes('home stay') ||
    clean.includes('meditation')
  ) {
    return 'Homestays';
  }

  // 5. Traditional Lodges & Pilgrims Choultries
  if (
    clean.includes('lodge') ||
    clean.includes('choultry') ||
    clean.includes('dormitory') ||
    clean.includes('dharamsala') ||
    clean.includes('matam') ||
    clean.includes('mutt')
  ) {
    return 'Lodges';
  }

  // 6. Hotels, Resorts, Suites, Residencies (Default for accommodations)
  if (
    clean.includes('hotel') ||
    clean.includes('resort') ||
    clean.includes('inn') ||
    clean.includes('suite') ||
    clean.includes('residency') ||
    clean.includes('palace') ||
    clean.includes('grand')
  ) {
    return 'Hotels';
  }

  return 'Hotels';
}

/**
 * Maps property type to public category per specification:
 * Hotels: Hotel, Resort, Boutique, Premium, 3-Star, State Tourism, Heritage
 * Lodges: Lodge, Budget, Transit, Economy, Business Lodge, Ashram, Trust, Satram
 * Homestays: Homestay, Guest House, Serviced Apartments, Family Homestay
 */
export function mapPropertyTypeToCategory(propertyType: string | undefined | null): ListingCategory {
  if (!propertyType) return 'Hotels';
  const clean = propertyType.toLowerCase().trim();

  // Homestays: Homestay, Guest House, Serviced Apartments, Family Homestay
  if (
    clean.includes('serviced apartment') ||
    clean.includes('family homestay') ||
    clean.includes('homestay') ||
    clean.includes('guest house') ||
    clean.includes('guesthouse')
  ) {
    return 'Homestays';
  }

  // Ashram/Trust/Satram -> Lodges
  if (
    clean.includes('ashram') ||
    clean.includes('trust') ||
    clean.includes('satram') ||
    clean.includes('dharamsala') ||
    clean.includes('choultry')
  ) {
    return 'Lodges';
  }

  // Lodges: Lodge, Budget, Transit, Economy, Business Lodge
  if (
    clean.includes('lodge') ||
    clean.includes('transit') ||
    clean.includes('economy') ||
    clean.includes('budget')
  ) {
    return 'Lodges';
  }

  // Hotels: Hotel, Resort, Boutique, Premium, 3-Star, State Tourism, Heritage
  return 'Hotels';
}

/**
 * Checks if a listing's category matches the user's selected filter chip.
 */
export function matchesCategoryFilter(
  listingCategory: string | undefined | null,
  selectedCategory: string | undefined | null
): boolean {
  if (!selectedCategory || selectedCategory === 'all') return true;
  const normListing = normalizeToPublicCategory(listingCategory);
  const normSelected = normalizeToPublicCategory(selectedCategory);
  return normListing === normSelected;
}

/**
 * Checks if a listing category is an accommodation stay (Hotels, Lodges, Homestays).
 */
export function isAccommodationCategory(category: string | undefined | null): boolean {
  const norm = normalizeToPublicCategory(category);
  return norm === 'Hotels' || norm === 'Lodges' || norm === 'Homestays';
}

/**
 * Returns a high-quality WebP placeholder image when a property has no image or a broken URL.
 */
export function getCategoryPlaceholderImage(
  category: string | undefined | null,
  zones?: string[] | null
): string {
  const norm = normalizeToPublicCategory(category);
  const zoneStr = (zones || []).join(' ').toLowerCase();

  if (norm === 'Taxi / Cab Services') {
    return '/assets/images/cab-travel.webp';
  }

  if (norm === 'Homestays') {
    return '/assets/images/stay-ashram.webp';
  }

  if (norm === 'Lodges') {
    return '/assets/images/stay-cottage.webp';
  }

  if (zoneStr.includes('temple') || zoneStr.includes('arunachaleswarar')) {
    return '/assets/images/stay-temple-view.webp';
  }

  if (zoneStr.includes('girivalam')) {
    return '/assets/images/stay-cottage.webp';
  }

  return '/assets/images/stay-resort.webp';
}

/**
 * Canonical zone labels mapping. Converts internal slugs to full descriptive labels.
 */
export const ZONE_LABELS: Record<string, string> = {
  'near-arunachaleswarar-temple': 'Arunachaleswarar Temple & Car Street',
  'near-temple': 'Arunachaleswarar Temple & Car Street',
  'near-ramanasramam': 'Sri Ramanasramam & Chengam Road',
  'girivalam-road': 'Girivalam Path & Outer Ring Road',
  'near-railway-station-bus-stand': 'Railway Station & Central Bus Stand',
  'near-transit': 'Railway Station & Central Bus Stand',
  'budget': 'Transit / Budget Lodges'
};

/**
 * Resolves a zone slug or alias into its human-readable public label.
 */
export function getZoneLabel(zoneSlug: string | undefined | null): string {
  if (!zoneSlug) return 'Tiruvannamalai';
  const clean = zoneSlug.trim().toLowerCase();
  if (ZONE_LABELS[clean]) {
    return ZONE_LABELS[clean];
  }
  // Keyword-based fallback
  if (clean.includes('temple') || clean.includes('arunachaleswarar') || clean.includes('gopuram')) {
    return 'Arunachaleswarar Temple & Car Street';
  }
  if (clean.includes('ramana') || clean.includes('chengam') || clean.includes('ashram')) {
    return 'Sri Ramanasramam & Chengam Road';
  }
  if (clean.includes('girivalam') || clean.includes('outer ring')) {
    return 'Girivalam Path & Outer Ring Road';
  }
  if (clean.includes('railway') || clean.includes('bus') || clean.includes('transit') || clean.includes('station')) {
    return 'Railway Station & Central Bus Stand';
  }
  return zoneSlug;
}
