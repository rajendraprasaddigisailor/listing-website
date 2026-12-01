const SITE_ORIGIN = 'https://tvmyatri.com';

export interface PageMetaOptions {
  title: string;
  description: string;
  canonicalPath: string;
}

/**
 * Updates document <title>, <meta name="description">, and <link rel="canonical">
 * for the active route.
 */
export function updatePageMeta({ title, description, canonicalPath }: PageMetaOptions): void {
  if (typeof document === 'undefined') return;

  document.title = title;

  let descMeta = document.querySelector('meta[name="description"]');
  if (!descMeta) {
    descMeta = document.createElement('meta');
    descMeta.setAttribute('name', 'description');
    document.head.appendChild(descMeta);
  }
  descMeta.setAttribute('content', description);

  const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);
}
