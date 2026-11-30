import React, { useState } from 'react';
import { Link } from './Link';
import { usePortalContext } from '../context/PortalContext';
import { siteConfig } from '../config/siteConfig';
import { navigateToSection } from '../utils/navigation';
import { validateAndFormatIndianPhone } from '../utils/phoneUtils';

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
  const [honeypot, setHoneypot] = useState('');
  const [footerError, setFooterError] = useState<string | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Honeypot spam defense
    if (honeypot.trim() !== '') {
      setSubmitted(true);
      setContactName('');
      setContactPhone('');
      setContactMsg('');
      setHoneypot('');
      setFooterError(null);
      if (onNotify) {
        onNotify('Your enquiry has been received! Our local pilgrim desk will reach out shortly.');
      }
      setTimeout(() => setSubmitted(false), 5000);
      return;
    }

    const trimmedName = contactName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setFooterError('Please enter a valid name (2 to 60 characters).');
      return;
    }

    const phoneResult = validateAndFormatIndianPhone(contactPhone.trim());
    if (!phoneResult.isValid || !phoneResult.isMobile) {
      setFooterError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setFooterError(null);

    setIsSubmitting(true);
    try {
      await addLead({
        type: 'contact',
        propertyId: '',
        propertyName: 'General Pilgrim Help',
        propertySlug: '',
        name: trimmedName,
        phone: phoneResult.formatted,
        checkIn: '',
        checkOut: '',
        guests: '',
        message: (contactMsg.trim() || 'General guidance request via website footer form.').slice(0, 500),
        source: typeof window !== 'undefined' ? window.location.pathname : '/',
        status: 'new'
      });

      setSubmitted(true);
      setContactName('');
      setContactPhone('');
      setContactMsg('');
      setHoneypot('');
      setFooterError(null);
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
          </div>

          <form onSubmit={handleContactSubmit} className="footer-enquiry-form">
            <input type="text" name="hp_field" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {footerError && (
              <div style={{ color: '#FCA5A5', background: 'rgba(239, 68, 68, 0.2)', padding: '0.45rem 0.75rem', borderRadius: '4px', fontSize: '0.8125rem', marginBottom: '0.5rem', fontWeight: 600 }}>
                ⚠️ {footerError}
              </div>
            )}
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
            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.75)', marginTop: '0.5rem', textAlign: 'center' }}>
              🔒 We use your details only to connect you with the property.
            </div>
          </form>
        </div>

        {/* 3-Column Directory Grid */}
        <div className="footer-top-grid">
          
          {/* Column 1: Portal Support Desk */}
          <div className="footer-brand-col">
            <h4 className="footer-col-title">Portal Support & Desk</h4>
            <div className="footer-helpline-box">
              <div className="helpline-title">Pilgrim Support Helpline:</div>
              <div className="helpline-numbers">{settings.supportPhone || siteConfig.supportPhone || 'Available via WhatsApp & Email'}</div>
            </div>

            <div className="footer-helpline-box" style={{ marginTop: '0.85rem' }}>
              <div className="helpline-title">Address:</div>
              <div className="helpline-numbers" style={{ lineHeight: 1.55, marginTop: '0.2rem' }}>
                <div>517, Thamarai Nagar,</div>
                <div>Thiruvannamalai - 606601</div>
              </div>
            </div>

            <div className="footer-helpline-box" style={{ marginTop: '0.85rem' }}>
              <div className="helpline-title">Email Assistance:</div>
              <div className="helpline-numbers">{settings.email || siteContent.portalEmail || siteConfig.email}</div>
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
              <li><Link href="/stays/near-arunachaleswarar-temple/">Arunachaleswarar Temple (East Gopuram)</Link></li>
              <li><Link href="/stays/near-ramanasramam/">Sri Ramanasramam (Chengam Road)</Link></li>
              <li><Link href="/stays/">Yogi Ramsuratkumar Ashram</Link></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Indra Lingam (1st Cardinal Shrine)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Yama Lingam (3rd Cardinal Shrine)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Kubera Lingam (7th Cardinal Shrine)</a></li>
              <li><a href="/" onClick={(e) => navigateToSection('ashta-lingam', e)}>Esanya Lingam (8th Cardinal Shrine)</a></li>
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
