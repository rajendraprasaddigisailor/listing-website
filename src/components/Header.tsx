import React, { useState, useEffect } from 'react';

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
          <a href="#" className="brand-link" onClick={(e) => handleNavClick('hero', e)} aria-label="Tiruvannamalai Portal Home">
            <div className="brand-emblem">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-title">TIRUVANNAMALAI</span>
              <span className="brand-subtitle">Spiritual & Travel Portal</span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="desktop-nav" aria-label="Main Navigation">
            <ul className="nav-menu">
              <li>
                <a 
                  href="#" 
                  className={`nav-link ${activeSection === 'hero' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('hero', e)}
                >
                  Home
                </a>
              </li>
              <li>
                <a 
                  href="#listings" 
                  className={`nav-link ${activeSection === 'listings' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('listings', e)}
                >
                  Listings
                </a>
              </li>
              <li>
                <a 
                  href="#stays" 
                  className={`nav-link ${activeSection === 'stays' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('stays', e)}
                >
                  Stays
                </a>
              </li>
              <li>
                <a 
                  href="#cabs" 
                  className={`nav-link ${activeSection === 'cabs' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('cabs', e)}
                >
                  Cabs
                </a>
              </li>
              <li>
                <a 
                  href="#girivalam" 
                  className={`nav-link ${activeSection === 'girivalam' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('girivalam', e)}
                >
                  Girivalam Calendar
                </a>
              </li>
              <li>
                <a 
                  href="#ashta-lingam" 
                  className={`nav-link ${activeSection === 'ashta-lingam' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('ashta-lingam', e)}
                >
                  Ashta Lingam
                </a>
              </li>
              <li>
                <a 
                  href="#annual-pass" 
                  className={`nav-link ${activeSection === 'annual-pass' ? 'active' : ''}`}
                  onClick={(e) => handleNavClick('annual-pass', e)}
                >
                  Pournami Pass
                </a>
              </li>
              <li>
                <a 
                  href="#contact" 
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
            <div className="brand-text">
              <span className="brand-title">Tiruvannamalai</span>
              <span className="brand-subtitle">Directory Portal</span>
            </div>
            <button className="mobile-close-btn" onClick={closeMobileMenu} aria-label="Close menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <ul className="mobile-nav-list">
            <li className="mobile-nav-item">
              <a href="#" onClick={(e) => { closeMobileMenu(); handleNavClick('hero', e); }}>
                Home
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#listings" onClick={(e) => { closeMobileMenu(); handleNavClick('listings', e); }}>
                City Directory Listings
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#stays" onClick={(e) => { closeMobileMenu(); handleNavClick('stays', e); }}>
                Stays & Ashrams
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#cabs" onClick={(e) => { closeMobileMenu(); handleNavClick('cabs', e); }}>
                Taxi & Cabs
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#girivalam" onClick={(e) => { closeMobileMenu(); handleNavClick('girivalam', e); }}>
                Girivalam Calendar
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#ashta-lingam" onClick={(e) => { closeMobileMenu(); handleNavClick('ashta-lingam', e); }}>
                Ashta Lingams & Rasi
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#annual-pass" onClick={(e) => { closeMobileMenu(); handleNavClick('annual-pass', e); }}>
                Annual Pournami Pass
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#about" onClick={(e) => { closeMobileMenu(); handleNavClick('about', e); }}>
                Why Use This Portal
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#faq" onClick={(e) => { closeMobileMenu(); handleNavClick('faq', e); }}>
                Pilgrim Travel Guide & FAQ
              </a>
            </li>
            <li className="mobile-nav-item">
              <a href="#contact" onClick={(e) => { closeMobileMenu(); handleNavClick('contact', e); }}>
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
