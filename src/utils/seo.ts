import { absoluteUrl } from '../lib/urls';

export interface PageMetaOptions {
  title: string;
  description: string;
  canonicalPath: string;
}

/**
 * Updates document <title>, <meta name="description">, <link rel="canonical">,
 * and Open Graph / Twitter URLs for the active route.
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

  const canonicalUrl = absoluteUrl(canonicalPath);

  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);

  const twUrl = document.querySelector('meta[name="twitter:url"]');
  if (twUrl) twUrl.setAttribute('content', canonicalUrl);
}
