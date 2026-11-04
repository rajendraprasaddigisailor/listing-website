import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { 
  getActiveTravelDetails, 
  getTravelBySlug, 
  getMatchingHubs, 
  getRelatedTravels 
} from '@/data/listingDetails';
import { ListingDetailPage } from '@/components/ListingDetailPage';
import { SITE_URL } from '@/config/siteConfig';

export const dynamicParams = false;

export async function generateStaticParams() {
  const activeTravels = await getActiveTravelDetails();
  return activeTravels.map((travel) => ({
    slug: travel.slug,
  }));
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const travel = await getTravelBySlug(slug);

  if (!travel) {
    return {
      title: 'Travel Service Not Found | TVM Yatri',
    };
  }

  const isIndexable = travel.status === 'Active';
  const canonicalUrl = `${SITE_URL}/travels/${slug}/`;
  const title = `${travel.name} - ${travel.locality}, Tiruvannamalai | TVM Yatri`;
  const description = travel.description.length > 155
    ? `${travel.description.substring(0, 155)}...`
    : travel.description;

  const imageUrl = travel.image.startsWith('http')
    ? travel.image
    : `${SITE_URL}${travel.image}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: isIndexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'TVM Yatri',
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 600,
          alt: travel.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function TravelDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const travel = await getTravelBySlug(slug);

  if (!travel) {
    notFound();
  }

  const matchingHubs = getMatchingHubs(travel.zones, 'cab');
  const primaryHub = matchingHubs.length > 0 ? matchingHubs[0] : null;
  const relatedListings = await getRelatedTravels(travel.slug, travel.zones);

  const imageUrl = travel.image.startsWith('http')
    ? travel.image
    : `${SITE_URL}${travel.image}`;

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: SITE_URL,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Cabs',
      item: `${SITE_URL}/cabs/`,
    },
  ];

  if (primaryHub) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: primaryHub.h1,
      item: `${SITE_URL}/cabs/${primaryHub.slug}/`,
    });
  }

  breadcrumbItems.push({
    '@type': 'ListItem',
    position: primaryHub ? 4 : 3,
    name: travel.name,
    item: `${SITE_URL}/travels/${travel.slug}/`,
  });

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
      {
        '@type': 'TaxiService',
        name: travel.name,
        description: travel.description,
        image: imageUrl,
        telephone: travel.phone,
        areaServed: 'Tiruvannamalai',
        provider: {
          '@type': 'LocalBusiness',
          name: travel.name,
          telephone: travel.phone,
          address: {
            '@type': 'PostalAddress',
            addressLocality: travel.locality,
            addressRegion: 'Tamil Nadu',
            addressCountry: 'IN',
          },
        },
        url: `${SITE_URL}/travels/${travel.slug}/`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ListingDetailPage
        listing={travel}
        primaryHub={primaryHub}
        matchingHubs={matchingHubs}
        relatedListings={relatedListings}
      />
    </>
  );
}

