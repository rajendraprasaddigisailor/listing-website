import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from './Link';
import { navigateToSection } from '../utils/navigation';
import './Header.css';

interface HeaderProps {
  onOpenPournamiModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPournamiModal }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  const isHome = pathname === '/' || pathname === '';

  useEffect(() => {
    if (!isHome) {
      setScrolled(false);
      return;
    }

    const heroEl = document.getElementById('hero');
    if (!heroEl || typeof IntersectionObserver === 'undefined') {
      setScrolled(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setScrolled(!entry.isIntersecting);
        }
      },
      { threshold: 0, rootMargin: '-84px 0px 0px 0px' }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, [isHome]);

  const isNavActive = (targetPath: string): boolean => {
    if (targetPath === '/') {
      return pathname === '/' || pathname === '';
    }
    const cleanTarget = targetPath.endsWith('/') ? targetPath.slice(0, -1) : targetPath;
    if (targetPath === '/stays/') {
      return pathname === cleanTarget || pathname.startsWith('/stays/') || pathname.startsWith('/hotels/');
    }
    if (targetPath === '/cabs/') {
      return pathname === cleanTarget || pathname.startsWith('/cabs/') || pathname.startsWith('/travels/');
    }
    return pathname === cleanTarget || pathname === targetPath || pathname.startsWith(targetPath);
  };

  const handleNavClick = (sectionId: string, e: React.MouseEvent) => {
    navigateToSection(sectionId, e);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
  };

  const openMobileMenu = () => {
    setMobileMenuOpen(true);
    document.body.style.overflow = 'hidden';
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMobileMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className={`site-header ${isHome ? 'is-home' : 'is-inner'} ${scrolled ? 'scrolled' : ''}`} id="siteHeader">
        <div className="container header-container">
          
          {/* Brand Logo */}
          <Link href="/" className="brand-link" aria-label="TVM Yatri home">
            <img 
              src="/tvm-yatri-logo-transparent.png" 
              alt="TVM Yatri - Tiruvannamalai Stays & Travel Desk" 
              className="brand-logo-img"
              width={64}
              height={66}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-nav" aria-label="Main Navigation">
            <ul className="nav-menu">
              <li>
                <Link 
                  href="/" 
                  className={`nav-link ${isNavActive('/') ? 'active' : ''}`}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link 
                  href="/listings/" 
                  className={`nav-link ${isNavActive('/listings/') ? 'active' : ''}`}
                >
                  Listings
                </Link>
              </li>
              <li>
                <Link 
                  href="/stays/" 
                  className={`nav-link ${isNavActive('/stays/') ? 'active' : ''}`}
                >
                  Stays
                </Link>
              </li>
              <li>
                <Link 
                  href="/cabs/" 
                  className={`nav-link ${isNavActive('/cabs/') ? 'active' : ''}`}
                >
                  Cabs
                </Link>
              </li>
              <li>
                <Link 
                  href="/girivalam-calendar/" 
                  className={`nav-link ${isNavActive('/girivalam-calendar/') ? 'active' : ''}`}
                >
                  Girivalam Calendar
                </Link>
              </li>
              <li>
                <Link 
                  href="/ashta-lingam/" 
                  className={`nav-link ${isNavActive('/ashta-lingam/') ? 'active' : ''}`}
                >
                  Ashta Lingam
                </Link>
              </li>
              <li>
                <Link 
                  href="/pournami-pass/" 
                  className={`nav-link ${isNavActive('/pournami-pass/') ? 'active' : ''}`}
                >
                  Pournami Pass
                </Link>
              </li>
              <li>
                <Link 
                  href="/contact/" 
                  className={`nav-link ${isNavActive('/contact/') ? 'active' : ''}`}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          {/* Header Action CTA */}
          <div className="header-actions">
            <button className="btn-pournami" onClick={onOpenPournamiModal} aria-label="Book Pournami Stay">
              <span className="pulse-dot"></span>
              <span>Book Pournami Stay</span>
            </button>

            <button className="mobile-toggle" onClick={openMobileMenu} aria-label="Open Mobile Menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <div className={`mobile-nav-overlay ${mobileMenuOpen ? 'open' : ''}`} onClick={closeMobileMenu} aria-hidden={!mobileMenuOpen}>
        <div className="mobile-nav-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="mobile-nav-header">
            <Link href="/" className="brand-link" onClick={closeMobileMenu} aria-label="TVM Yatri home">
              <img 
                src="/tvm-yatri-logo-transparent.png" 
                alt="TVM Yatri - Tiruvannamalai Stays & Travel Desk" 
                className="brand-logo-img mobile-brand-logo"
                width={44}
                height={45}
              />
            </Link>
            <button className="mobile-close-btn" onClick={closeMobileMenu} aria-label="Close menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <ul className="mobile-nav-list">
            <li className="mobile-nav-item mobile-nav-cta-item">
              <button
                className="btn-pournami mobile-drawer-pournami-btn"
                onClick={() => {
                  closeMobileMenu();
                  onOpenPournamiModal();
                }}
              >
                <span className="pulse-dot"></span>
                <span>Book Pournami Stay</span>
              </button>
            </li>
            <li className="mobile-nav-item">
              <Link href="/" onClick={closeMobileMenu}>
                Home
              </Link>
            </li>
            <li className="mobile-nav-item">
              <Link href="/listings/" onClick={closeMobileMenu}>
                City Directory Listings
              </Link>
            </li>
            <li className="mobile-nav-item">
              <Link href="/stays/" onClick={closeMobileMenu}>
                Stays & Ashrams
              </Link>
            </li>
            <li className="mobile-nav-item">
              <Link href="/cabs/" onClick={closeMobileMenu}>
                Taxi & Cabs
              </Link>
            </li>
            <li className="mobile-nav-item">
              <Link href="/girivalam-calendar/" onClick={closeMobileMenu}>
                Girivalam Calendar
              </Link>
            </li>
            <li className="mobile-nav-item">
              <Link href="/ashta-lingam/" onClick={closeMobileMenu}>
                Ashta Lingams & Rasi
              </Link>
            </li>
            <li className="mobile-nav-item">
              <Link href="/pournami-pass/" onClick={closeMobileMenu}>
                Annual Pournami Pass
              </Link>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('about', e); }}>
                Why Use This Portal
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('faq', e); }}>
                Pilgrim Travel Guide & FAQ
              </a>
            </li>
            <li className="mobile-nav-item">
              <Link href="/contact/" onClick={closeMobileMenu}>
                Contact & Helplines
              </Link>
            </li>
          </ul>

          <div className="mobile-nav-footer">
            <button 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => {
                closeMobileMenu();
                onOpenPournamiModal();
              }}
            >
              Book Pournami Stay
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
