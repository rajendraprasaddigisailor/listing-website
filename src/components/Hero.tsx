import React from 'react';
import { usePortalContext } from '../context/PortalContext';
import { navigateToSection } from '../utils/navigation';

interface HeroProps {
  onExploreStaysClick?: () => void;
  onPlanGirivalamClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreStaysClick, onPlanGirivalamClick }) => {
  const { siteContent } = usePortalContext();

  return (
    <section className="hero-section" id="hero" aria-label="Tiruvannamalai Spiritual Portal">
      <div className="hero-bg-wrapper">
        <picture>
          <source srcSet="/assets/images/hero-arunachala.webp" type="image/webp" />
          <img 
            src="/assets/images/hero-arunachala.jpg" 
            alt="Majestic Arunachaleswarar Temple Rajagopuram with Mount Arunachala at Sunset" 
            className="hero-bg-image" 
            fetchPriority="high"
            decoding="async"
            width={1920}
            height={1080}
          />
        </picture>
        <div className="hero-overlay"></div>
      </div>

      <div className="container hero-content">
        <div className="hero-column">
          {/* Dynamic Festival / Emergency Alert Banner */}
        {siteContent.festivalBannerActive && siteContent.festivalBannerText && (
          <div className="hero-festival-alert" role="status">
            <span className="hero-alert-pulse" aria-hidden="true"></span>
            <span>
              {/direct verification|guaranteed booking assistance/i.test(siteContent.festivalBannerText)
                ? 'Karthigai Deepam 2026: book stays 3-4 weeks in advance.'
                : siteContent.festivalBannerText}
            </span>
          </div>
        )}

        {/* Location & District Badge */}
        <div className="hero-location-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>Tiruvannamalai • Tamil Nadu, India</span>
        </div>

        <h1 className="hero-heading">
          Stays, cabs and Girivalam help for <span className="hero-title-accent">Tiruvannamalai</span>
        </h1>
        <div className="hero-tamil-subtitle" lang="ta">
          திருவண்ணாமலை
        </div>

        <p className="hero-subheading">
          Where to stay, how to get here, and when Pournami begins, in one place.
        </p>

        <div className="hero-cta-group">
          <a
            href="/"
            className="btn-primary"
            onClick={(e) => {
              e.preventDefault();
              if (onExploreStaysClick) {
                onExploreStaysClick();
              } else {
                navigateToSection('stays', e);
              }
            }}
          >
            <span>Explore Stays</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </a>
          <button className="btn-secondary" onClick={onPlanGirivalamClick}>
            <span>Girivalam Calendar & Guide</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </button>
        </div>

        {/* Authentic Local Key Guides */}
        <div className="hero-guide-strip" aria-label="Key pilgrim facts">
          <div className="hero-guide-item">
            <span className="guide-label">Agni Stalam</span>
            <span className="guide-val">Pancha Bhoota Shiva Shrine</span>
          </div>
          <span className="hero-guide-sep" aria-hidden="true">•</span>
          <div className="hero-guide-item">
            <span className="guide-label">14 km Pradakshina</span>
            <span className="guide-val">Sacred Girivalam Trail</span>
          </div>
          <span className="hero-guide-sep" aria-hidden="true">•</span>
          <div className="hero-guide-item">
            <span className="guide-label">8 Cardinal Lingams</span>
            <span className="guide-val">Directional Shrines</span>
          </div>
          <span className="hero-guide-sep" aria-hidden="true">•</span>
          <div className="hero-guide-item">
            <span className="guide-label">Sri Ramanasramam</span>
            <span className="guide-val">Chengam Road Sanctuary</span>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
};
