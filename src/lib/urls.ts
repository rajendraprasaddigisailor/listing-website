import { SITE_URL } from '../config/siteConfig';

/**
 * Normalizes a URL path by removing any trailing slash, except for the root '/'.
 */
export function stripTrailingSlash(path: string): string {
  if (!path) return '/';
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === '/') return '/';
  return normalized.replace(/\/+$/, '') || '/';
}

/**
 * Builds an absolute canonical URL on https://tvmyatri.com without a trailing slash
 * (except for the home page 'https://tvmyatri.com/').
 */
export function absoluteUrl(path: string): string {
  const base = SITE_URL.replace(/\/+$/, '');
  const cleanPath = stripTrailingSlash(path);
  return `${base}${cleanPath}`;
}
