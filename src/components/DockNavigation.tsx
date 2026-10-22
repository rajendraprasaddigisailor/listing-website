import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dock, DockIcon, DockSeparator, DockTooltip } from './ui/dock';
import './DockNavigation.css';

interface DockNavigationProps {
  onOpenPournamiModal?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  ariaLabel: string;
  image: string;
  imageAlt: string;
  fallbackIcon: React.ReactNode;
}

export const DockNavigation: React.FC<DockNavigationProps> = ({ onOpenPournamiModal }) => {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [viewportWidth, setViewportWidth] = useState<number>(() => 
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = viewportWidth < 768;
  const isSmallMobile = viewportWidth <= 414;
  const isUltraSmallMobile = viewportWidth <= 340;

  const iconSize = isUltraSmallMobile ? 30 : isSmallMobile ? 34 : isMobile ? 38 : 42;
  const dockMagnification = isSmallMobile ? (isUltraSmallMobile ? 36 : 42) : (isMobile ? 48 : 58);
  const dockDistance = isSmallMobile ? 70 : 130;

  // Track active section as user scrolls through the portal
  useEffect(() => {
    const sections = [
      'hero',
      'listings',
      'stays',
      'cabs',
      'girivalam',
      'ashta-lingam',
      'annual-pass',
      'about',
      'faq',
      'contact',
    ];

    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      if (windowHeight + scrollY >= docHeight - 100) {
        setActiveSection('contact');
        return;
      }

      const scrollPosition = scrollY + 240;
      for (let i = sections.length - 1; i >= 0; i--) {
        const sectionId = sections[i];
        const el = document.getElementById(sectionId);
        if (el && scrollPosition >= el.offsetTop) {
          if (sectionId === 'about' || sectionId === 'faq') {
            setActiveSection('listings');
          } else {
            setActiveSection(sectionId);
          }
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveSection(sectionId);

    if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
    window.history.pushState(null, '', `#${sectionId}`);
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.style.display = 'none';
    const parent = e.currentTarget.parentElement;
    if (parent) {
      const fallback = parent.querySelector('.dock-thumb-fallback-icon') as HTMLElement;
      if (fallback) fallback.style.opacity = '1';
    }
  };

  const navItems: NavItem[] = [
    {
      id: 'hero',
      label: 'Home',
      href: '#hero',
      ariaLabel: 'Navigate to Home — Arunachaleswarar Temple',
      image: '/assets/images/thumb-hero-arunachala.webp',
      imageAlt: 'Tiruvannamalai Arunachaleswarar Temple exterior with Rajagopuram and sacred hill',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      id: 'listings',
      label: 'Listings',
      href: '#listings',
      ariaLabel: 'Navigate to City Directory and Local Places',
      image: '/assets/images/nav-listings.jpg',
      imageAlt: 'Authentic Tiruvannamalai temple street with traditional flower stalls and Rajagopuram',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'stays',
      label: 'Stays',
      href: '#stays',
      ariaLabel: 'Navigate to Pilgrim Stays and Accommodations',
      image: '/assets/images/thumb-stay-temple-view.webp',
      imageAlt: 'Rooftop hotel accommodation overlooking illuminated temple towers',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18" />
          <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
          <path d="M9 9h1" />
          <path d="M9 13h1" />
          <path d="M9 17h1" />
          <path d="M14 9h1" />
          <path d="M14 13h1" />
          <path d="M14 17h1" />
        </svg>
      ),
    },
    {
      id: 'cabs',
      label: 'Cabs',
      href: '#cabs',
      ariaLabel: 'Navigate to Cab & Taxi Services',
      image: '/assets/images/thumb-cab-travel.webp',
      imageAlt: 'Outstation tourist cab traveling toward Mount Arunachala',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 16H9m10 0h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1.5l-2.5-4H7L4.5 9H3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1" />
          <circle cx="6.5" cy="16.5" r="2.5" />
          <circle cx="16.5" cy="16.5" r="2.5" />
        </svg>
      ),
    },
    {
      id: 'girivalam',
      label: 'Girivalam',
      href: '#girivalam',
      ariaLabel: 'Navigate to Girivalam Path & Dates',
      image: '/assets/images/thumb-girivalam-path.webp',
      imageAlt: 'Devotees walking on the sacred 14 km Girivalam path around Mount Arunachala',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a9 9 0 0 0 0 18 9 9 0 0 1 0-18z" fill="currentColor" fillOpacity="0.25" />
        </svg>
      ),
    },
    {
      id: 'ashta-lingam',
      label: 'Ashta Lingam',
      href: '#ashta-lingam',
      ariaLabel: 'Navigate to Ashta Lingam & Spiritual Places',
      image: '/assets/images/thumb-ashta-lingam.webp',
      imageAlt: 'Authentic sacred Shiva Lingam sanctum shrine with traditional oil lamps',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
    },
    {
      id: 'annual-pass',
      label: 'Tour Packages',
      href: '#annual-pass',
      ariaLabel: 'Navigate to Travel and Tour Packages',
      image: '/assets/images/thumb-route-pondicherry.webp',
      imageAlt: 'Scenic highway route connecting heritage pilgrimage tour circuits',
      fallbackIcon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
    },
  ];

  return (
    <Dock
      magnification={dockMagnification}
      distance={dockDistance}
      ariaLabel="Floating Portal Quick Navigation"
    >
      {/* 1 to 7: Primary Section Navigation Links with Image Thumbnails */}
      {navItems.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <DockTooltip key={item.id} label={item.label}>
            <DockIcon size={iconSize} magnification={dockMagnification} distance={dockDistance}>
              <motion.a
                href={item.href}
                className={`magic-dock-action ${isActive ? 'active' : ''}`}
                onClick={(e) => handleNavClick(item.id, e)}
                aria-label={item.ariaLabel}
                aria-current={isActive ? 'page' : undefined}
                whileTap={{ scale: 0.92 }}
              >
                <div className="dock-thumb-wrapper">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="dock-thumb-img"
                    loading="lazy"
                    decoding="async"
                    onError={handleImageError}
                  />
                  <span className="dock-thumb-overlay" />
                  <span className="dock-thumb-fallback-icon" aria-hidden="true">
                    {item.fallbackIcon}
                  </span>
                </div>
                {isActive && <span className="magic-dock-dot" aria-hidden="true" />}
              </motion.a>
            </DockIcon>
          </DockTooltip>
        );
      })}

      {/* Sleek Vertical Divider */}
      <DockSeparator />

      {/* 8. Sacred Experiences — Book Pournami Stay & Temple Darshan */}
      {onOpenPournamiModal && (
        <DockTooltip label="Sacred Experiences">
          <DockIcon size={iconSize} magnification={dockMagnification} distance={dockDistance}>
            <motion.button
              type="button"
              className="magic-dock-action action-cta"
              onClick={onOpenPournamiModal}
              aria-label="Sacred Experiences — Book Pournami Stay and Temple Darshan"
              whileTap={{ scale: 0.92 }}
            >
              <div className="dock-thumb-wrapper">
                <img
                  src="/assets/images/nav-deepam.jpg"
                  alt="Karthigai Maha Deepam sacred flame burning atop Mount Arunachala"
                  className="dock-thumb-img"
                  loading="lazy"
                  decoding="async"
                  onError={handleImageError}
                />
                <span className="dock-thumb-overlay" />
                <span className="dock-thumb-fallback-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                  </svg>
                </span>
              </div>
            </motion.button>
          </DockIcon>
        </DockTooltip>
      )}

      {/* 9. Contact & Helplines */}
      <DockTooltip label="Contact">
        <DockIcon size={iconSize} magnification={dockMagnification} distance={dockDistance}>
          <motion.a
            href="#contact"
            className={`magic-dock-action ${activeSection === 'contact' ? 'active' : ''}`}
            onClick={(e) => handleNavClick('contact', e)}
            aria-label="Navigate to Customer Support and Contact Helplines"
            aria-current={activeSection === 'contact' ? 'page' : undefined}
            whileTap={{ scale: 0.92 }}
          >
            <div className="dock-thumb-wrapper">
              <img
                src="/assets/images/nav-contact.jpg"
                alt="Pilgrimage tourism customer support coordinator at information desk"
                className="dock-thumb-img"
                loading="lazy"
                decoding="async"
                onError={handleImageError}
              />
              <span className="dock-thumb-overlay" />
              <span className="dock-thumb-fallback-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
            </div>
            {activeSection === 'contact' && <span className="magic-dock-dot" aria-hidden="true" />}
          </motion.a>
        </DockIcon>
      </DockTooltip>
    </Dock>
  );
};
