import React, { useState, useEffect } from 'react';
import { Link } from './Link';
import { navigateToSection } from '../utils/navigation';

interface HeaderProps {
  onOpenPournamiModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPournamiModal }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      
      if (windowHeight + scrollY >= docHeight - 90) {
        setActiveSection('contact');
        return;
      }

      const sections = ['hero', 'listings', 'stays', 'cabs', 'girivalam', 'ashta-lingam', 'annual-pass', 'about', 'faq', 'contact'];
      const scrollPosition = scrollY + 220;

      for (let i = sections.length - 1; i >= 0; i--) {
        const sectionId = sections[i];
        const el = document.getElementById(sectionId);
        if (el && scrollPosition >= el.offsetTop) {
          if (sectionId === 'faq') {
            setActiveSection('about');
          } else {
            setActiveSection(sectionId);
          }
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string, e: React.MouseEvent) => {
    setActiveSection(sectionId);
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
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`} id="siteHeader">
        <div className="container header-container">
          
          {/* Brand Logo */}
          <Link href="/" className="brand-link" onClick={(e) => handleNavClick('hero', e)} aria-label="TVM Yatri home">
            <img 
              src="/tvm-yatri-logo-transparent.png" 
              alt="TVM Yatri - Tiruvannamalai Stays & Travel Desk" 
              className="brand-logo-img"
              width={56}
              height={58}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-nav" aria-label="Main Navigation">
            <ul className="nav-menu">
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'hero' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('hero', e)}
                >
                  Home
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'listings' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('listings', e)}
                >
                  Listings
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'stays' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('stays', e)}
                >
                  Stays
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'cabs' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('cabs', e)}
                >
                  Cabs
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'girivalam' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('girivalam', e)}
                >
                  Girivalam Calendar
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'ashta-lingam' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('ashta-lingam', e)}
                >
                  Ashta Lingam
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'annual-pass' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('annual-pass', e)}
                >
                  Pournami Pass
                </a>
              </li>
              <li>
                <a 
                  href="/" 
                  className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('contact', e)}
                >
                  Contact
                </a>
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
            <Link href="/" className="brand-link" onClick={(e) => { closeMobileMenu(); handleNavClick('hero', e); }} aria-label="TVM Yatri home">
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
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('hero', e); }}>
                Home
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('listings', e); }}>
                City Directory Listings
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('stays', e); }}>
                Stays & Ashrams
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('cabs', e); }}>
                Taxi & Cabs
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('girivalam', e); }}>
                Girivalam Calendar
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('ashta-lingam', e); }}>
                Ashta Lingams & Rasi
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('annual-pass', e); }}>
                Annual Pournami Pass
              </a>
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
              <a href="/" onClick={(e) => { closeMobileMenu(); handleNavClick('contact', e); }}>
                Contact & Helplines
              </a>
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
