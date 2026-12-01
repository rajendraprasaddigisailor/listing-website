import React, { useEffect, useRef, useState } from 'react';
import { navigateToSection } from '../utils/navigation';
import './Hero.css';

interface HeroProps {
  onExploreStaysClick?: () => void;
  onPlanGirivalamClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreStaysClick, onPlanGirivalamClick }) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const [isHeroInView, setIsHeroInView] = useState(true);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsHeroInView(entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="hero-section" id="hero" ref={heroRef} aria-label="Tiruvannamalai Spiritual Portal">
      <div className={`hero-bg-wrapper ${isHeroInView ? '' : 'hero-bg-hidden'}`}>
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
        <div className="hero-overlay" aria-hidden="true"></div>
        <div className="hero-overlay-bottom" aria-hidden="true"></div>
        <div className="hero-overlay-top" aria-hidden="true"></div>
      </div>

      <div className="container hero-content">
        <div className="hero-column">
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
        </div>
      </div>
    </section>
  );
};
