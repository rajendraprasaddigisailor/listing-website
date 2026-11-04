import type { Metadata } from 'next';
import Script from 'next/script';
import '@/index.css';
import '@/App.css';
import '@/components/DockNavigation.css';
import '@/components/GirivalamCalendar.css';
import '@/components/PournamiModal.css';
import { Providers } from './providers';
import { SITE_URL } from '@/config/siteConfig';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'TVM Yatri - Tiruvannamalai Stays, Cabs & Darshan Portal',
  description:
    'Official pilgrimage directory for Tiruvannamalai. Discover peaceful stays, verified cab services, Pournami Girivalam calendar dates, and Ashta Lingam spiritual guides around Mount Arunachala.',
  icons: {
    icon: '/tvm-yatri-logo.png',
    apple: '/tvm-yatri-logo.png',
  },
  openGraph: {
    title: 'TVM Yatri - Tiruvannamalai Stays, Cabs & Darshan Portal',
    description:
      'Official pilgrimage directory for Tiruvannamalai. Discover peaceful stays, verified cab services, Pournami Girivalam calendar dates, and Ashta Lingam spiritual guides around Mount Arunachala.',
    url: SITE_URL,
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
  twitter: {
    card: 'summary_large_image',
    title: 'TVM Yatri - Tiruvannamalai Stays, Cabs & Darshan Portal',
    description:
      'Official pilgrimage directory for Tiruvannamalai. Discover peaceful stays, verified cab services, Pournami Girivalam calendar dates, and Ashta Lingam spiritual guides around Mount Arunachala.',
    images: ['/tvm-yatri-logo.png'],
  },
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'TVM Yatri',
  description:
    'Official pilgrimage directory for Tiruvannamalai offering verified stays, cab services, Pournami Girivalam calendar dates, and spiritual guides around Mount Arunachala.',
  url: SITE_URL,
  telephone: '+919840012345',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '517, Thamarai Nagar',
    addressLocality: 'Tiruvannamalai',
    addressRegion: 'Tamil Nadu',
    postalCode: '606601',
    addressCountry: 'IN',
  },
  hasMap: 'https://www.google.com/maps/search/?api=1&query=517+Thamarai+Nagar+Tiruvannamalai+606601',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Rozha+One&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>

        {/* Google Analytics 4 Script */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-WFS6DNQS4P"
        />
        <Script
          id="ga4-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-WFS6DNQS4P', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
      </body>
    </html>
  );
}

