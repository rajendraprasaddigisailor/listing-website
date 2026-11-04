import type { Metadata } from 'next';
import { CabsClient } from './CabsClient';
import { SITE_URL } from '@/config/siteConfig';

export const metadata: Metadata = {
  title: 'Cab Services & Taxi Booking in Tiruvannamalai | TVM Yatri',
  description:
    'Book verified airport transfers from Chennai (MAA) & Bangalore, outstation cabs, and local auto rickshaws in Tiruvannamalai.',
  alternates: {
    canonical: `${SITE_URL}/cabs/`,
  },
  openGraph: {
    title: 'Cab Services & Taxi Booking in Tiruvannamalai | TVM Yatri',
    description:
      'Book verified airport transfers from Chennai (MAA) & Bangalore, outstation cabs, and local auto rickshaws in Tiruvannamalai.',
    url: `${SITE_URL}/cabs/`,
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

export default function CabsPage() {
  return <CabsClient />;
}
