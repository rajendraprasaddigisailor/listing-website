/**
 * Slug Generation and Validation Utilities
 * 
 * Ensures clean, ASCII-only, URL-safe, hyphenated slugs with collision avoidance.
 */

/**
 * Converts any name or string into a clean lowercase, hyphen-separated ASCII slug.
 */
export function slugify(text: string): string {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')                  // decompose combined graphemes
    .replace(/[\u0300-\u036f]/g, '')   // remove diacritics
    .replace(/[^a-z0-9\s-]/g, '')     // keep only alphanumeric, spaces, hyphens
    .replace(/[\s_-]+/g, '-')          // collapse whitespace and underscores to single hyphen
    .replace(/^-+|-+$/g, '');          // trim leading and trailing hyphens
}

/**
 * Validates whether a slug matches clean URL conventions (lowercase ASCII, numbers, hyphens only).
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/**
 * Generates a guaranteed-unique slug from a name against an existing set of slugs.
 * If the base slug already exists, appends -2, -3, etc.
 */
export function generateUniqueSlug(
  name: string,
  existingSlugs: (string | undefined)[],
  currentId?: string,
  existingItems?: { id: string; slug: string }[]
): string {
  const base = slugify(name) || 'listing';
  
  // If the current item already has this slug, keep it
  if (currentId && existingItems) {
    const existingCurrent = existingItems.find(i => i.id === currentId);
    if (existingCurrent && existingCurrent.slug === base) {
      return base;
    }
  }

  const slugSet = new Set(
    existingSlugs
      .filter((s): s is string => Boolean(s))
      .map(s => s.toLowerCase().trim())
  );

  if (!slugSet.has(base)) {
    return base;
  }

  let counter = 2;
  let candidate = `${base}-${counter}`;
  while (slugSet.has(candidate)) {
    counter++;
    candidate = `${base}-${counter}`;
  }

  return candidate;
}

