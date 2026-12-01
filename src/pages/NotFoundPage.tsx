import React, { useEffect } from 'react';
import { Link } from '../components/Link';

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Page Not Found | TVM Yatri';
  }, []);
  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#ffffff',
      }}
    >
      <Link href="/" aria-label="TVM Yatri home" style={{ display: 'inline-block', marginBottom: '1.5rem' }}>
        <img
          src="/tvm-yatri-logo.png"
          alt="TVM Yatri - Tiruvannamalai Stays & Travel Desk"
          width={64}
          height={66}
          style={{ height: '64px', width: 'auto', objectFit: 'contain' }}
        />
      </Link>
      <h1
        style={{
          fontSize: '3rem',
          fontWeight: 800,
          color: '#0F172A',
          marginBottom: '1rem',
        }}
      >
        404 - Page Not Found
      </h1>
      <p
        style={{
          fontSize: '1.1rem',
          color: '#64748B',
          maxWidth: '500px',
          marginBottom: '2rem',
          lineHeight: 1.6,
        }}
      >
        The sacred path you are looking for does not exist or has moved. Return to the portal home or explore verified stays.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          to="/"
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: 'var(--primary-color, #E11D48)',
            color: '#FFFFFF',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Return Home
        </Link>
        <Link
          to="/stays/"
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            border: '1px solid #CBD5E1',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Browse Stays
        </Link>
        <Link
          to="/cabs/"
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            border: '1px solid #CBD5E1',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Browse Cabs
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

