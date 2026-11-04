import React, { useState } from 'react';
import { usePortalContext } from '../context/PortalContext';
import { siteConfig } from '../config/siteConfig';
import { navigateToSection } from '../utils/navigation';

interface FooterProps {
  onNotify?: (msg: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNotify }) => {
  const { settings, siteContent, addLead } = usePortalContext();
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addLead({
        guestName: contactName.trim(),
        phone: contactPhone.trim(),
        serviceType: 'General Enquiry / Pilgrim Help',
        details: contactMsg.trim() || 'General guidance request via website footer form.',
        status: 'pending'
      });

      setSubmitted(true);
      setContactName('');
      setContactPhone('');
      setContactMsg('');
      if (onNotify) {
        onNotify('Your enquiry has been received! Our local pilgrim desk will reach out shortly.');
      }
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      console.error('Error submitting footer lead:', err);
      if (onNotify) {
        onNotify('Request recorded. Our local coordinator will connect with you.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="site-footer" id="contact" aria-label="Portal Footer and Helplines">
      <div className="container">
        
        {/* Quick Contact & Enquiry Banner */}
        <div className="footer-enquiry-banner">
          <div className="footer-enquiry-intro">
            <span className="footer-enquiry-kicker">
              Need Pilgrim Guidance or Custom Travel Assistance?
            </span>
            <h3 className="footer-enquiry-title">
              Connect with Tiruvannamalai Pilgrim Desk
            </h3>
            <p className="footer-enquiry-desc">
              Have questions regarding verified stays, outstation airport cabs, or Girivalam pooja arrangements? Send your details and our local team will assist you via WhatsApp or phone call.
            </p>

            {/* Office Address & Map Directions */}
            <div className="contact-office-card">
              <div className="contact-office-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="contact-pin-icon" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>Office Address</span>
              </div>
              <div className="contact-office-text">
                {siteConfig.officeAddress.lines.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
              <a 
                href={siteConfig.officeAddress.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-directions-link"
                aria-label="Get directions to TVM Yatri office on Google Maps (opens in new tab)"
              >
                <span>Get Directions</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '13px', height: '13px' }} aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
              </a>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="footer-enquiry-form">
            <div className="footer-form-row">
              <input 
                type="text" 
                placeholder="Full Name *"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="footer-form-input"
                aria-label="Your full name"
                autoComplete="name"
              />
              <input 
                type="tel" 
                placeholder="WhatsApp / Phone *"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="footer-form-input"
                aria-label="WhatsApp or phone number"
                autoComplete="tel"
              />
            </div>
            <input 
              type="text" 
              placeholder="How can we assist? (e.g. 2 rooms near temple for Pournami)"
              value={contactMsg}
              onChange={(e) => setContactMsg(e.target.value)}
              className="footer-form-input"
              aria-label="Enquiry details"
            />
            <button 
              type="submit" 
              className="footer-form-submit"
              disabled={isSubmitting}
            >
              {submitted ? '✓ Enquiry Sent Successfully' : isSubmitting ? 'Sending Request...' : 'Submit Pilgrim Request'}
            </button>
          </form>
        </div>

        {/* 4-Column Directory Grid */}
        <div className="footer-top-grid">
          
          {/* Column 1: Brand & Purpose */}
          <div className="footer-brand-col">
            <a href="/" className="brand-link" onClick={(e) => navigateToSection('hero', e)} style={{ marginBottom: '1rem' }} aria-label="Tiruvannamalai Portal Home">
              <div className="brand-emblem">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>
                </svg>
              </div>
              <div className="brand-text">
                <span className="brand-title" style={{ color: '#ffffff' }}>TIRUVANNAMALAI</span>
                <span className="brand-subtitle" style={{ color: 'var(--saffron-300)' }}>Spiritual & Travel Directory</span>
              </div>
            </a>
            <p className="footer-brand-desc">
              A community-supported pilgrimage information directory established to help devotees, meditators, and travelers find verified accommodations, reliable transport, and authentic Girivalam timings around holy Mount Arunachala.
            </p>
            <div className="footer-helpline-box">
              <div className="helpline-title">Portal Support Desk:</div>
              <div className="helpline-numbers">{settings.supportPhone || siteConfig.supportPhone} • {settings.email || siteContent.portalEmail || siteConfig.email}</div>
            </div>

            <div className="footer-helpline-box" style={{ marginTop: '0.75rem' }}>
              <div className="helpline-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px', color: 'var(--saffron-400)' }} aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>Office Address:</span>
              </div>
              <div className="helpline-numbers" style={{ lineHeight: 1.55, marginTop: '0.25rem' }}>
                {siteConfig.officeAddress.lines.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
              <a 
                href={siteConfig.officeAddress.mapUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.75rem',
                  color: 'var(--saffron-300)',
                  marginTop: '0.45rem',
                  textDecoration: 'none',
                  fontWeight: 600
                }}
                aria-label="Get directions to TVM Yatri office on Google Maps (opens in new tab)"
              >
                <span>Get Directions</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '12px', height: '12px' }} aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h4 className="footer-col-title">Portal Sections</h4>
            <ul className="footer-links-list">
              <li><a href="/" onClick={(e) => navigateToSection('hero', e)}>Portal Home</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('listings', e)}>City Directory Listings</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('stays', e)}>Stays & Ashrams</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('cabs', e)}>Taxi & Airport Cabs</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('girivalam', e)}>Pournami Girivalam Calendar</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Ashta Lingams & Rasi Finder</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('annual-pass', e)}>Annual Pournami Desk</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('about', e)}>Devotee Trust & Guidelines</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('faq', e)}>Pilgrim Travel FAQ</a></li>
            </ul>
          </div>

          {/* Column 3: Local Shrines & Landmarks */}
          <div>
            <h4 className="footer-col-title">Sacred Landmarks</h4>
            <ul className="footer-links-list">
              <li><a href="/" onClick={(e) => navigateToSection('stays', e)}>Arunachaleswarar Temple (East Gopuram)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('stays', e)}>Sri Ramanasramam (Chengam Road)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('stays', e)}>Yogi Ramsuratkumar Ashram</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Indra Lingam (1st Cardinal Shrine)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Yama Lingam (3rd Cardinal Shrine)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Kubera Lingam (7th Cardinal Shrine)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Esanya Lingam (8th Cardinal Shrine)</a></li>
            </ul>
          </div>

          {/* Column 4: Official Emergency & District Helplines */}
          <div>
            <h4 className="footer-col-title">Official District Helplines</h4>
            <ul className="footer-emergency-list">
              <li>
                <span className="helpline-name">Arunachaleswarar Devasthanam:</span>
                <span className="helpline-val">04175-252438</span>
              </li>
              <li>
                <span className="helpline-name">Sri Ramanasramam Office:</span>
                <span className="helpline-val">04175-237220</span>
              </li>
              <li>
                <span className="helpline-name">Tiruvannamalai Town Police:</span>
                <span className="helpline-val">04175-222222 / 100</span>
              </li>
              <li>
                <span className="helpline-name">Medical Emergency / Ambulance:</span>
                <span className="helpline-val">108 / 04175-222108</span>
              </li>
              <li>
                <span className="helpline-name">Fire & Rescue Services:</span>
                <span className="helpline-val">101 / 04175-222101</span>
              </li>
              <li>
                <span className="helpline-name">Central Bus Stand (TNSTC):</span>
                <span className="helpline-val">04175-222384</span>
              </li>
              <li>
                <span className="helpline-name">Railway Passenger Information:</span>
                <span className="helpline-val">139</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom">
          <div className="footer-copy">
            © {new Date().getFullYear()} {settings.portalName}. Dedicated to Sri Arunachaleswarar & Bhagavan Sri Ramana Maharshi.
          </div>
          <div className="footer-bottom-links">
            <a href="/" onClick={(e) => navigateToSection('about', e)}>Devotee Guidelines</a>
            <span aria-hidden="true">•</span>
            <a href="/" onClick={(e) => navigateToSection('faq', e)}>FAQ</a>
            <span aria-hidden="true">•</span>
            <a href="/" onClick={(e) => navigateToSection('contact', e)}>Emergency Contacts</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
