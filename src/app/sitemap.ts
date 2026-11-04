import type { MetadataRoute } from 'next';
import { STAY_HUBS, CAB_HUBS, getStaticHubListings } from '@/data/hubConfig';
import { SITE_URL } from '@/config/siteConfig';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/stays/`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/cabs/`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  for (const [slug, hub] of Object.entries(STAY_HUBS)) {
    const listings = getStaticHubListings(hub.filterRule, 'stay');
    // Task 3: include only hubs that have at least 1 listing
    if (listings.length > 0) {
      entries.push({
        url: `${baseUrl}/stays/${slug}/`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  for (const [slug, hub] of Object.entries(CAB_HUBS)) {
    const listings = getStaticHubListings(hub.filterRule, 'cab');
    // Task 3: include only hubs that have at least 1 listing
    if (listings.length > 0) {
      entries.push({
        url: `${baseUrl}/cabs/${slug}/`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  return entries;
}
