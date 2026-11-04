import type { MetadataRoute } from 'next';
import { STAY_HUBS, CAB_HUBS, getStaticHubListings } from '@/data/hubConfig';
import { getActiveHotelDetails, getActiveTravelDetails } from '@/data/listingDetails';
import { SITE_URL } from '@/config/siteConfig';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  // 1. Active Stays Hubs
  for (const [slug, hub] of Object.entries(STAY_HUBS)) {
    const listings = getStaticHubListings(hub.filterRule, 'stay');
    if (listings.length > 0) {
      entries.push({
        url: `${baseUrl}/stays/${slug}/`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  // 2. Active Cabs Hubs
  for (const [slug, hub] of Object.entries(CAB_HUBS)) {
    const listings = getStaticHubListings(hub.filterRule, 'cab');
    if (listings.length > 0) {
      entries.push({
        url: `${baseUrl}/cabs/${slug}/`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  // 3. Active Hotel Detail Pages
  const activeHotels = await getActiveHotelDetails();
  for (const hotel of activeHotels) {
    entries.push({
      url: `${baseUrl}/hotels/${hotel.slug}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  // 4. Active Travels Detail Pages
  const activeTravels = await getActiveTravelDetails();
  for (const travel of activeTravels) {
    entries.push({
      url: `${baseUrl}/travels/${travel.slug}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  return entries;
}
