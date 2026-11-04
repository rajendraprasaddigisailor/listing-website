import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { STAY_HUBS, getStaticHubListings } from '@/data/hubConfig';
import { HubPage } from '@/components/HubPage';
import { SITE_URL } from '@/config/siteConfig';

export const dynamicParams = false;

export async function generateStaticParams() {
  return Object.keys(STAY_HUBS).map((slug) => ({
    slug,
  }));
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hub = STAY_HUBS[slug];

  if (!hub) {
    return {
      title: 'Not Found | TVM Yatri',
    };
  }

  const listings = getStaticHubListings(hub.filterRule, 'stay');
  const hasListings = listings.length > 0;
  const canonicalUrl = `${SITE_URL}/stays/${slug}/`;

  return {
    title: hub.metaTitle,
    description: hub.metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: hasListings
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: hub.metaTitle,
      description: hub.metaDescription,
      url: canonicalUrl,
      siteName: 'TVM Yatri',
      images: [
        {
          url: `${SITE_URL}/tvm-yatri-logo.png`,
          width: 512,
          height: 512,
          alt: 'TVM Yatri Logo',
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: hub.metaTitle,
      description: hub.metaDescription,
      images: [`${SITE_URL}/tvm-yatri-logo.png`],
    },
  };
}

export default async function StayHubPage({ params }: PageProps) {
  const { slug } = await params;
  const hub = STAY_HUBS[slug];

  if (!hub) {
    notFound();
  }

  const initialListings = getStaticHubListings(hub.filterRule, 'stay');
  const relatedHubs = hub.relatedHubSlugs
    .map((s) => STAY_HUBS[s])
    .filter(Boolean);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: hub.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HubPage
        hub={hub}
        hubType="stay"
        initialListings={initialListings}
        relatedHubs={relatedHubs}
      />
    </>
  );
}
