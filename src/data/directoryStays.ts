import type { ListingItem } from '../types';

/**
 * ============================================================================
 * TVM Yatri — Source of Truth for Directory Stays
 * ============================================================================
 * Imported records derived from data/tvm-yatri-stays.csv.
 * Real stays are managed here and hydrated into Firestore via scripts/seed-firestore.mjs
 * or added dynamically through the Admin Portal.
 * 
 * When empty, the portal displays genuine empty states ("coming soon") rather
 * than fabricated demo hotels or fake contact numbers.
 * ============================================================================
 */
export const DIRECTORY_STAYS: ListingItem[] = [];

export default DIRECTORY_STAYS;
