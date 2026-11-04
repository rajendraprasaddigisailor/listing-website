import type { Metadata } from 'next';
import { StaysClient } from './StaysClient';
import { SITE_URL } from '@/config/siteConfig';

export const metadata: Metadata = {
  title: 'Accommodations & Stays in Tiruvannamalai | TVM Yatri',
  description:
    'Verified hotels, spiritual ashrams, guest houses and resorts in Tiruvannamalai near temple and Girivalam path.',
  alternates: {
    canonical: `${SITE_URL}/stays/`,
  },
  openGraph: {
    title: 'Accommodations & Stays in Tiruvannamalai | TVM Yatri',
    description:
      'Verified hotels, spiritual ashrams, guest houses and resorts in Tiruvannamalai near temple and Girivalam path.',
    url: `${SITE_URL}/stays/`,
    siteName: 'TVM Yatri',
    images: [
      {
        url: '/tvm-yatri-logo.png',
        width: 512,
        height: 512,
        alt: 'TVM Yatri Logo',
      },
    ],
    type: 'website',
  },
};

export default function StaysPage() {
  return <StaysClient />;
}
