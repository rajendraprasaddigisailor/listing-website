import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { 
  getActiveHotelDetails, 
  getHotelBySlug, 
  getMatchingHubs, 
  getRelatedHotels 
} from '@/data/listingDetails';
import { ListingDetailPage } from '@/components/ListingDetailPage';
import { SITE_URL } from '@/config/siteConfig';

export const dynamicParams = false;

export async function generateStaticParams() {
  const activeHotels = await getActiveHotelDetails();
  return activeHotels.map((hotel) => ({
    slug: hotel.slug,
  }));
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await getHotelBySlug(slug);

  if (!hotel) {
    return {
      title: 'Hotel Not Found | TVM Yatri',
    };
  }

  const isIndexable = hotel.status === 'Active';
  const canonicalUrl = `${SITE_URL}/hotels/${slug}/`;
  const title = `${hotel.name} - ${hotel.locality}, Tiruvannamalai | TVM Yatri`;
  const description = hotel.description.length > 155
    ? `${hotel.description.substring(0, 155)}...`
    : hotel.description;

  const imageUrl = hotel.image.startsWith('http')
    ? hotel.image
    : `${SITE_URL}${hotel.image}`;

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
          alt: hotel.name,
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

export default async function HotelDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const hotel = await getHotelBySlug(slug);

  if (!hotel) {
    notFound();
  }

  const matchingHubs = getMatchingHubs(hotel.zones, 'stay');
  const primaryHub = matchingHubs.length > 0 ? matchingHubs[0] : null;
  const relatedListings = await getRelatedHotels(hotel.slug, hotel.zones);

  const imageUrl = hotel.image.startsWith('http')
    ? hotel.image
    : `${SITE_URL}${hotel.image}`;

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
      name: 'Stays',
      item: `${SITE_URL}/stays/`,
    },
  ];

  if (primaryHub) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: primaryHub.h1,
      item: `${SITE_URL}/stays/${primaryHub.slug}/`,
    });
  }

  breadcrumbItems.push({
    '@type': 'ListItem',
    position: primaryHub ? 4 : 3,
    name: hotel.name,
    item: `${SITE_URL}/hotels/${hotel.slug}/`,
  });

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
      {
        '@type': 'LodgingBusiness',
        name: hotel.name,
        description: hotel.description,
        image: imageUrl,
        priceRange: hotel.price,
        telephone: hotel.phone,
        address: {
          '@type': 'PostalAddress',
          addressLocality: hotel.locality,
          addressRegion: 'Tamil Nadu',
          postalCode: '606601',
          addressCountry: 'IN',
        },
        url: `${SITE_URL}/hotels/${hotel.slug}/`,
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
        listing={hotel}
        primaryHub={primaryHub}
        matchingHubs={matchingHubs}
        relatedListings={relatedListings}
      />
    </>
  );
}

