import React, { useState, useEffect } from 'react';
import type { StayItem, CabRoute, ListingItem } from '../types';
import { usePortalContext } from '../context/PortalContext';
import { 
  buildTelLink, 
  buildWhatsAppLink, 
  formatPhoneDisplay, 
  validateAndFormatIndianPhone 
} from '../utils/phoneUtils';
import { trackClickEvent, trackEvent, trackAndFollowLink } from '../services/analyticsService';
import './PournamiModal.css';

interface ModalsProps {
  isPournamiOpen: boolean;
  onClosePournami: () => void;
  selectedStay: StayItem | null;
  onCloseStay: () => void;
  selectedListing?: ListingItem | null;
  onCloseListing?: () => void;
  selectedRoute: CabRoute | null;
  onCloseRoute: () => void;
  selectedLingam: string | null;
  onCloseLingam: () => void;
  isPassOpen?: boolean;
  onClosePass?: () => void;
  onSubmitSuccess: (message: string) => void;
}

export const Modals: React.FC<ModalsProps> = ({
  isPournamiOpen,
  onClosePournami,
  selectedStay,
  onCloseStay,
  selectedListing,
  onCloseListing,
  selectedRoute,
  onCloseRoute,
  selectedLingam,
  onCloseLingam,
  isPassOpen,
  onClosePass,
  onSubmitSuccess
}) => {
  const { addLead, siteContent } = usePortalContext();

  // Form states
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [pournamiMonth, setPournamiMonth] = useState('Karthigai Deepam (Nov 2026)');
  const [stayCategory, setStayCategory] = useState('Any Verified Stay');
  const [numGuests, setNumGuests] = useState('2 Guests (Double Bed)');
  const [nights, setNights] = useState('2 Nights (Recommended)');
  const [specialReq, setSpecialReq] = useState('');
  const [isPournamiSubmitting, setIsPournamiSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Lock background page scroll & handle Escape key when Pournami modal is open
  useEffect(() => {
    if (!isPournamiOpen) return;

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClosePournami();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPournamiOpen, onClosePournami]);

  // Cab specific form states
  const [vehicleType, setVehicleType] = useState('Sedan (Dzire/Etios)');
  const [tripType, setTripType] = useState('One-Way Drop');
  const [pickupDateTime, setPickupDateTime] = useState('');

  const resetCommonFields = () => {
    setGuestName('');
    setGuestPhone('');
    setSpecialReq('');
    setPickupDateTime('');
    setHoneypot('');
    setFormError(null);
  };

  // Helper validation for Name & Phone
  const validateFormInputs = (name: string, phone: string): { valid: boolean; normalizedPhone: string; error?: string } => {
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      return { valid: false, normalizedPhone: '', error: 'Please enter a valid name (2 to 60 characters).' };
    }
    const phoneRes = validateAndFormatIndianPhone(phone.trim());
    if (!phoneRes.isValid || !phoneRes.isMobile) {
      return { valid: false, normalizedPhone: '', error: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    return { valid: true, normalizedPhone: phoneRes.formatted };
  };

  // 1. Submit Pournami Stay
  const handlePournamiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPournamiSubmitting) return;

    // Honeypot spam defense
    if (honeypot.trim() !== '') {
      onClosePournami();
      onSubmitSuccess('Pournami Stay Enquiry Sent! Our local team will contact you via WhatsApp / Phone.');
      resetCommonFields();
      return;
    }

    const validation = validateFormInputs(guestName, guestPhone);
    if (!validation.valid) {
      setFormError(validation.error || 'Please check the required fields.');
      return;
    }
    setFormError(null);

    setIsPournamiSubmitting(true);
    try {
      await addLead({
        type: 'pournami',
        propertyId: '',
        propertyName: `Pournami Stay: ${pournamiMonth}`,
        propertySlug: '',
        name: guestName.trim(),
        phone: validation.normalizedPhone,
        checkIn: pournamiMonth,
        checkOut: nights,
        guests: numGuests,
        message: `${stayCategory} • ${numGuests} • ${nights}${specialReq.trim() ? ` • Note: ${specialReq.trim()}` : ''}`.slice(0, 500),
        source: typeof window !== 'undefined' ? window.location.pathname : '/',
        status: 'new'
      });
      onClosePournami();
      onSubmitSuccess('Pournami Stay Enquiry Sent! Our local team will contact you via WhatsApp / Phone.');
      resetCommonFields();
    } catch (err) {
      console.error('Error submitting Pournami Stay enquiry:', err);
      onSubmitSuccess('Notice: Request submitted. Our local coordinator will connect with you.');
      onClosePournami();
      resetCommonFields();
    } finally {
      setIsPournamiSubmitting(false);
    }
  };

  // 2. Submit Stay / Property Enquiry
  const handleStaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStay) return;

    // Honeypot spam defense
    if (honeypot.trim() !== '') {
      onCloseStay();
      onSubmitSuccess(`Enquiry sent for ${selectedStay.name}! We will check live availability and contact you.`);
      resetCommonFields();
      return;
    }

    const validation = validateFormInputs(guestName, guestPhone);
    if (!validation.valid) {
      setFormError(validation.error || 'Please check the required fields.');
      return;
    }
    setFormError(null);

    trackClickEvent({
      listing_id: selectedStay.id,
      listing_name: selectedStay.name,
      listing_type: 'stay',
      event_type: 'book_click'
    });

    const leadData = {
      type: 'stay' as const,
      propertyId: selectedStay.id,
      propertyName: selectedStay.name,
      propertySlug: selectedStay.slug || '',
      name: guestName.trim(),
      phone: validation.normalizedPhone,
      checkIn: '',
      checkOut: '',
      guests: '',
      message: specialReq.trim() ? specialReq.trim().slice(0, 500) : `Enquiry for ${selectedStay.name} (${selectedStay.category})`,
      source: typeof window !== 'undefined' ? window.location.pathname : `/hotels/${selectedStay.slug || ''}`,
      status: 'new' as const
    };

    try {
      await addLead(leadData);
    } catch (err) {
      console.error('Lead write notice (proceeding with WhatsApp & confirmation):', err);
    }

    // Never block visitor: open WhatsApp if available and display confirmation
    const contactNumber = selectedStay.whatsappNumber || selectedStay.phone;
    if (contactNumber) {
      try {
        const waText = `Vanakkam, I am inquiring for ${selectedStay.name} via TVM Yatri. Devotee Name: ${guestName.trim()}${specialReq.trim() ? `, Details: ${specialReq.trim()}` : ''}`;
        const waUrl = buildWhatsAppLink(contactNumber, waText);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } catch (e) {
        console.warn('WhatsApp window open notice:', e);
      }
    }

    onCloseStay();
    onSubmitSuccess(`Enquiry sent for ${selectedStay.name}! We will check live availability and contact you.`);
    resetCommonFields();
  };

  // 3. Submit Listing Enquiry
  const handleListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing || !onCloseListing) return;

    // Honeypot spam defense
    if (honeypot.trim() !== '') {
      onCloseListing();
      onSubmitSuccess(`Enquiry submitted for ${selectedListing.name}! Directory manager will connect with you.`);
      resetCommonFields();
      return;
    }

    const validation = validateFormInputs(guestName, guestPhone);
    if (!validation.valid) {
      setFormError(validation.error || 'Please check the required fields.');
      return;
    }
    setFormError(null);

    const isCab = selectedListing.category === 'Taxi / Cab Services';
    trackClickEvent({
      listing_id: selectedListing.id,
      listing_name: selectedListing.name,
      listing_type: isCab ? 'cab' : 'stay',
      event_type: 'book_click'
    });

    const leadData = {
      type: isCab ? ('cab' as const) : ('stay' as const),
      propertyId: selectedListing.id,
      propertyName: selectedListing.name,
      propertySlug: selectedListing.slug || '',
      name: guestName.trim(),
      phone: validation.normalizedPhone,
      checkIn: '',
      checkOut: '',
      guests: '',
      message: specialReq.trim() ? specialReq.trim().slice(0, 500) : `Enquiry for ${selectedListing.name}`,
      source: typeof window !== 'undefined' ? window.location.pathname : '/',
      status: 'new' as const
    };

    try {
      await addLead(leadData);
    } catch (err) {
      console.error('Lead write notice:', err);
    }

    const contactNumber = selectedListing.whatsappNumber || selectedListing.phone || selectedListing.contactNumber;
    if (contactNumber) {
      try {
        const waText = `Vanakkam, I am contacting ${selectedListing.name} via TVM Yatri. Devotee Name: ${guestName.trim()}${specialReq.trim() ? `, Details: ${specialReq.trim()}` : ''}`;
        const waUrl = buildWhatsAppLink(contactNumber, waText);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } catch (e) {
        console.warn('WhatsApp window open notice:', e);
      }
    }

    onCloseListing();
    onSubmitSuccess(`Enquiry submitted for ${selectedListing.name}! Directory manager will connect with you.`);
    resetCommonFields();
  };

  // 4. Submit Cab Route
  const handleCabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoute) return;

    // Honeypot spam defense
    if (honeypot.trim() !== '') {
      onCloseRoute();
      onSubmitSuccess(`Cab enquiry submitted for ${selectedRoute.title}! Driver details & fare confirmation will be shared.`);
      resetCommonFields();
      return;
    }

    const validation = validateFormInputs(guestName, guestPhone);
    if (!validation.valid) {
      setFormError(validation.error || 'Please check the required fields.');
      return;
    }
    setFormError(null);

    trackClickEvent({
      listing_id: selectedRoute.id,
      listing_name: selectedRoute.title,
      listing_type: 'cab',
      event_type: 'book_click',
      property_slug: selectedRoute.slug || '',
      category: 'Taxi / Cab Services',
      zone: 'Transit Hub',
    });

    trackEvent('cab_enquiry_click', {
      property_id: selectedRoute.id,
      property_name: selectedRoute.title,
      property_slug: selectedRoute.slug || '',
      category: 'Taxi / Cab Services',
      source_page: typeof window !== 'undefined' ? window.location.pathname : '/cabs'
    });

    const leadData = {
      type: 'cab' as const,
      propertyId: selectedRoute.id,
      propertyName: selectedRoute.title,
      propertySlug: selectedRoute.slug || '',
      name: guestName.trim(),
      phone: validation.normalizedPhone,
      checkIn: pickupDateTime || '',
      checkOut: tripType,
      guests: vehicleType,
      message: `${vehicleType} • ${tripType} • Pickup: ${pickupDateTime || 'As scheduled'} • Distance: ${selectedRoute.distance}`.slice(0, 500),
      source: typeof window !== 'undefined' ? window.location.pathname : (selectedRoute.slug ? `/cabs/${selectedRoute.slug}` : '/cabs'),
      status: 'new' as const
    };

    try {
      await addLead(leadData);
    } catch (err) {
      console.error('Lead write notice:', err);
    }

    const contactNumber = selectedRoute.whatsappNumber || selectedRoute.phone;
    if (contactNumber) {
      try {
        const waText = `Vanakkam, I am booking a cab for ${selectedRoute.title} (${selectedRoute.distance}) via TVM Yatri. Pickup: ${pickupDateTime || 'As scheduled'}, Vehicle: ${vehicleType}. Passenger Name: ${guestName.trim()}`;
        const waUrl = buildWhatsAppLink(contactNumber, waText);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } catch (e) {
        console.warn('WhatsApp window open notice:', e);
      }
    }

    onCloseRoute();
    onSubmitSuccess(`Cab enquiry submitted for ${selectedRoute.title}! Driver details & fare confirmation will be shared.`);
    resetCommonFields();
  };

  // 5. Submit Annual Pournami Pass
  const handlePassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onClosePass) return;

    // Honeypot spam defense
    if (honeypot.trim() !== '') {
      onClosePass();
      onSubmitSuccess('Annual Pournami Pass Application Submitted! Priority coordinator will reach out within 24 hours.');
      resetCommonFields();
      return;
    }

    const validation = validateFormInputs(guestName, guestPhone);
    if (!validation.valid) {
      setFormError(validation.error || 'Please check the required fields.');
      return;
    }
    setFormError(null);

    const leadData = {
      type: 'pournami' as const,
      propertyId: 'annual-pass',
      propertyName: 'Annual Pournami Pass',
      propertySlug: 'annual-pass',
      name: guestName.trim(),
      phone: validation.normalizedPhone,
      checkIn: '12-Month Girivalam Pass',
      checkOut: '',
      guests: numGuests,
      message: `12-Month Girivalam Pass Application (${siteContent.pournamiPassPrice}) • Guests: ${numGuests}${specialReq.trim() ? ` • Note: ${specialReq.trim()}` : ''}`.slice(0, 500),
      source: typeof window !== 'undefined' ? window.location.pathname : '/',
      status: 'new' as const
    };

    try {
      await addLead(leadData);
    } catch (err) {
      console.error('Lead write notice:', err);
    }

    onClosePass();
    onSubmitSuccess('Annual Pournami Pass Application Submitted! Priority coordinator will reach out within 24 hours.');
    resetCommonFields();
  };

  return (
    <>
      {/* 1. Pournami Advance Booking Modal */}
      {isPournamiOpen && (
        <div 
          className="pournami-modal-overlay" 
          onClick={onClosePournami}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pournami-modal-title"
        >
          <div 
            className="pournami-modal-container" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header (Fixed at top) */}
            <div className="pournami-modal-header">
              <div className="pournami-modal-header-content">
                <div className="pournami-modal-badge">
                  <span className="pulse-dot" />
                  <span>Girivalam Pilgrimage</span>
                </div>
                <h3 id="pournami-modal-title" className="pournami-modal-title">
                  Book Your Pournami Stay
                </h3>
                <p className="pournami-modal-subtitle">
                  Reserve verified accommodation & ashram stays for sacred Full Moon Darshan
                </p>
              </div>
              <button 
                type="button" 
                className="pournami-modal-close-btn" 
                onClick={onClosePournami} 
                aria-label="Close dialog"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* Modal Form */}
            <form className="pournami-modal-form" onSubmit={handlePournamiSubmit}>
              <input type="text" name="hp_field" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
              {/* Scrollable Content */}
              <div className="pournami-modal-body pournami-modal-scroll">
                {formError && (
                  <div style={{ color: '#DC2626', background: '#FEE2E2', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-sm, 6px)', fontSize: '0.8125rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                    ⚠️ {formError}
                  </div>
                )}
                {/* High Demand Notice */}
                <div className="pournami-modal-alert" role="status">
                  <div className="pournami-alert-icon-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <div className="pournami-alert-content">
                    <strong className="pournami-alert-heading">High Demand Period:</strong>
                    <span>Stays during Pournami (Full Moon) and festival dates book out early. Submitting your details helps our team check verified availability promptly.</span>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="pournami-form-grid">
                  {/* Select Pournami Month */}
                  <div className="pournami-field-group">
                    <label htmlFor="pournami-select-month">
                      Select Pournami Month <span className="field-required">*</span>
                    </label>
                    <div className="pournami-select-wrapper">
                      <select 
                        id="pournami-select-month"
                        className="pournami-field-control" 
                        required 
                        value={pournamiMonth}
                        onChange={(e) => setPournamiMonth(e.target.value)}
                      >
                        <option value="Karthigai Deepam (Nov 2026)">Karthigai Deepam (Nov 2026) - Grand Festival</option>
                        <option value="Margazhi Pournami (Dec 2026)">Margazhi Pournami (Dec 2026)</option>
                        <option value="Thai Poosam (Jan 2027)">Thai Poosam (Jan 2027)</option>
                        <option value="Masi Magam (Feb 2027)">Masi Magam (Feb 2027)</option>
                        <option value="Panguni Uthiram (Mar 2027)">Panguni Uthiram (Mar 2027)</option>
                        <option value="Chithirai Pournami (Apr 2027)">Chithirai Pournami (Apr 2027)</option>
                      </select>
                    </div>
                  </div>

                  {/* Preferred Stay Category */}
                  <div className="pournami-field-group">
                    <label htmlFor="pournami-select-category">
                      Preferred Stay Category <span className="field-required">*</span>
                    </label>
                    <div className="pournami-select-wrapper">
                      <select 
                        id="pournami-select-category"
                        className="pournami-field-control" 
                        value={stayCategory}
                        onChange={(e) => setStayCategory(e.target.value)}
                      >
                        <option value="Any Verified Stay">Any Verified Stay</option>
                        <option value="Near Temple (Walking Distance)">Walking Distance to Temple</option>
                        <option value="On the Girivalam Path">On the Girivalam Path</option>
                        <option value="Peaceful Eco-Resort">Peaceful Eco-Resort</option>
                        <option value="Spiritual Ashram / Guest House">Spiritual Ashram / Guest House</option>
                      </select>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="pournami-field-group">
                    <label htmlFor="pournami-input-name">
                      Full Name <span className="field-required">*</span>
                    </label>
                    <input 
                      id="pournami-input-name"
                      type="text" 
                      className="pournami-field-control" 
                      placeholder="e.g. Ramesh Sundaram" 
                      value={guestName} 
                      onChange={(e) => setGuestName(e.target.value)} 
                      required 
                      autoComplete="name"
                    />
                  </div>

                  {/* WhatsApp / Phone Number */}
                  <div className="pournami-field-group">
                    <label htmlFor="pournami-input-phone">
                      WhatsApp / Phone Number <span className="field-required">*</span>
                    </label>
                    <input 
                      id="pournami-input-phone"
                      type="tel" 
                      className="pournami-field-control" 
                      placeholder="e.g. +91 98765 43210" 
                      value={guestPhone} 
                      onChange={(e) => setGuestPhone(e.target.value)} 
                      required 
                      autoComplete="tel"
                    />
                  </div>

                  {/* Number of Pilgrims */}
                  <div className="pournami-field-group">
                    <label htmlFor="pournami-select-guests">
                      Number of Pilgrims <span className="field-required">*</span>
                    </label>
                    <div className="pournami-select-wrapper">
                      <select 
                        id="pournami-select-guests"
                        className="pournami-field-control" 
                        value={numGuests}
                        onChange={(e) => setNumGuests(e.target.value)}
                      >
                        <option value="1 Pilgrim (Single Room)">1 Pilgrim (Single Room)</option>
                        <option value="2 Guests (Double Bed)">2 Guests (Double Bed)</option>
                        <option value="3 - 4 Guests (Family Suite)">3 - 4 Guests (Family Suite)</option>
                        <option value="5+ Group / Dormitory">5+ Group / Dormitory</option>
                      </select>
                    </div>
                  </div>

                  {/* Expected Nights */}
                  <div className="pournami-field-group">
                    <label htmlFor="pournami-select-nights">
                      Expected Nights <span className="field-required">*</span>
                    </label>
                    <div className="pournami-select-wrapper">
                      <select 
                        id="pournami-select-nights"
                        className="pournami-field-control" 
                        value={nights}
                        onChange={(e) => setNights(e.target.value)}
                      >
                        <option value="1 Night (Pournami Night)">1 Night (Pournami Night)</option>
                        <option value="2 Nights (Recommended)">2 Nights (Recommended)</option>
                        <option value="3 Nights or more">3 Nights or more</option>
                      </select>
                    </div>
                  </div>

                  {/* Special Requirements (Optional) */}
                  <div className="pournami-field-group pournami-field-full">
                    <label htmlFor="pournami-input-special">
                      Special Requirements <span className="field-optional">(Optional)</span>
                    </label>
                    <input 
                      id="pournami-input-special"
                      type="text" 
                      className="pournami-field-control" 
                      placeholder="e.g. Ground floor for elderly parents, near Ramana Ashram" 
                      value={specialReq}
                      onChange={(e) => setSpecialReq(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Modal Sticky Footer */}
              <div className="pournami-modal-footer">
                <button 
                  type="submit" 
                  className="pournami-submit-btn" 
                  disabled={isPournamiSubmitting}
                  aria-busy={isPournamiSubmitting}
                >
                  {isPournamiSubmitting ? (
                    <>
                      <span className="pournami-btn-spinner" aria-hidden="true" />
                      <span>Submitting Stay Request...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Pournami Stay Request</span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </>
                  )}
                </button>
                <div className="pournami-footer-note">
                  🔒 We use your details only to connect you with the property. Direct response via WhatsApp / Phone.
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Individual Property / Stay Details Modal */}
      {selectedStay && (
        <div className="modal-overlay open" onClick={onCloseStay}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selectedStay.name}</h3>
              <button className="modal-close-btn" onClick={onCloseStay} aria-label="Close dialog">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.25rem', height: '240px' }}>
                <img src={selectedStay.image} alt={selectedStay.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--saffron-700)', textTransform: 'uppercase', background: 'var(--saffron-100)', padding: '0.25rem 0.6rem', borderRadius: 'var(--radius-full)' }}>
                    {selectedStay.category}
                  </span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--charcoal-900)' }}>
                    {selectedStay.price} <small style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--charcoal-500)' }}>/ night</small>
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--charcoal-600)', margin: '0.4rem 0' }}>
                  📍 {selectedStay.locality} • <strong>{selectedStay.distance}</strong>
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--charcoal-700)', lineHeight: '1.6', marginTop: '0.75rem' }}>
                  {selectedStay.description}
                </p>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--charcoal-800)', marginBottom: '0.6rem' }}>
                  Key Amenities & Facilities:
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {selectedStay.amenities.map((amenity, idx) => (
                    <span key={idx} className="amenity-tag">✓ {amenity}</span>
                  ))}
                </div>
              </div>

              {/* Quick Call & WhatsApp Buttons */}
              {selectedStay.phone && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', margin: '1rem 0' }}>
                  <a
                    href={buildTelLink(selectedStay.phone)}
                    onClick={(e) => {
                      const href = buildTelLink(selectedStay.phone);
                      const p = trackClickEvent({
                        listing_id: selectedStay.id,
                        listing_name: selectedStay.name,
                        listing_type: 'stay',
                        event_type: 'call_click'
                      });
                      void trackAndFollowLink(e, href, '_self', p);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      padding: '0.6rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      border: '1.5px solid #BFDBFE',
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    title={`Call ${selectedStay.name}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                    <span>Call ({formatPhoneDisplay(selectedStay.phone)})</span>
                  </a>
                  <a
                    href={buildWhatsAppLink(selectedStay.whatsappNumber || selectedStay.phone, selectedStay.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      const href = buildWhatsAppLink(selectedStay.whatsappNumber || selectedStay.phone, selectedStay.name);
                      const p = trackClickEvent({
                        listing_id: selectedStay.id,
                        listing_name: selectedStay.name,
                        listing_type: 'stay',
                        event_type: 'whatsapp_click'
                      });
                      void trackAndFollowLink(e, href, '_blank', p);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      padding: '0.6rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      backgroundColor: '#F0FDF4',
                      color: '#15803D',
                      border: '1.5px solid #BBF7D0',
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    title={`WhatsApp message for ${selectedStay.name}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                    <span>WhatsApp</span>
                  </a>
                </div>
              )}
              <form className="modal-form" onSubmit={handleStaySubmit}>
                <input type="text" name="hp_field" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {formError && (
                  <div style={{ color: '#DC2626', background: '#FEE2E2', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-sm, 6px)', fontSize: '0.8125rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                    ⚠️ {formError}
                  </div>
                )}
                <div className="modal-form-grid">
                  <div className="form-field-group">
                    <label>Your Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Name" 
                      value={guestName} 
                      onChange={(e) => setGuestName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-field-group">
                    <label>WhatsApp Number</label>
                    <input 
                      type="tel" 
                      className="form-input" 
                      placeholder="+91..." 
                      value={guestPhone} 
                      onChange={(e) => setGuestPhone(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-field-group">
                  <label>Booking Dates or Enquiry Details</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. 2 guests, check-in next Friday" 
                    value={specialReq}
                    onChange={(e) => setSpecialReq(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Send Enquiry for {selectedStay.name}
                </button>
                <div style={{ fontSize: '0.75rem', color: 'var(--charcoal-500)', marginTop: '0.65rem', textAlign: 'center' }}>
                  🔒 We use your details only to connect you with the property.
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 2b. General Listing Details Modal */}
      {selectedListing && onCloseListing && (
        <div className="modal-overlay open" onClick={onCloseListing}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selectedListing.name}</h3>
              <button className="modal-close-btn" onClick={onCloseListing} aria-label="Close dialog">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.25rem', height: '240px' }}>
                <img src={selectedListing.image} alt={selectedListing.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--saffron-700)', textTransform: 'uppercase', background: 'var(--saffron-100)', padding: '0.25rem 0.6rem', borderRadius: 'var(--radius-full)' }}>
                    {selectedListing.category}
                  </span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--charcoal-900)' }}>
                    {selectedListing.price}
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--charcoal-600)', margin: '0.4rem 0' }}>
                  📍 {selectedListing.location} • <strong>{selectedListing.address}</strong>
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--charcoal-700)', lineHeight: '1.6', marginTop: '0.75rem' }}>
                  {selectedListing.description}
                </p>
                {selectedListing.contactNumber && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--charcoal-800)', marginTop: '0.5rem', fontWeight: 600 }}>
                    📞 Direct Helpline: {selectedListing.contactNumber}
                  </p>
                )}

                {/* Direct Call & WhatsApp Action Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', margin: '1rem 0' }}>
                  <a
                    href={buildTelLink(selectedListing.phone || selectedListing.contactNumber)}
                    onClick={(e) => {
                      const href = buildTelLink(selectedListing.phone || selectedListing.contactNumber);
                      const p = trackClickEvent({
                        listing_id: selectedListing.id,
                        listing_name: selectedListing.name,
                        listing_type: selectedListing.category === 'Taxi / Cab Services' ? 'cab' : 'stay',
                        event_type: 'call_click'
                      });
                      void trackAndFollowLink(e, href, '_self', p);
                    }}
                    className="btn-listing-action btn-listing-call"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      padding: '0.65rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      border: '1.5px solid #BFDBFE',
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    title={`Call ${selectedListing.name}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    <span>Call ({formatPhoneDisplay(selectedListing.phone || selectedListing.contactNumber)})</span>
                  </a>

                  <a
                    href={buildWhatsAppLink(selectedListing.whatsappNumber || selectedListing.phone || selectedListing.contactNumber, selectedListing.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      const href = buildWhatsAppLink(selectedListing.whatsappNumber || selectedListing.phone || selectedListing.contactNumber, selectedListing.name);
                      const p = trackClickEvent({
                        listing_id: selectedListing.id,
                        listing_name: selectedListing.name,
                        listing_type: selectedListing.category === 'Taxi / Cab Services' ? 'cab' : 'stay',
                        event_type: 'whatsapp_click'
                      });
                      void trackAndFollowLink(e, href, '_blank', p);
                    }}
                    className="btn-listing-action btn-listing-whatsapp"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.45rem',
                      padding: '0.65rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      backgroundColor: '#F0FDF4',
                      color: '#15803D',
                      border: '1.5px solid #BBF7D0',
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    title={`WhatsApp message for ${selectedListing.name}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
              <form className="modal-form" onSubmit={handleListingSubmit}>
                <input type="text" name="hp_field" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {formError && (
                  <div style={{ color: '#DC2626', background: '#FEE2E2', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-sm, 6px)', fontSize: '0.8125rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                    ⚠️ {formError}
                  </div>
                )}
                <div className="modal-form-grid">
                  <div className="form-field-group">
                    <label>Your Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Name" 
                      value={guestName} 
                      onChange={(e) => setGuestName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-field-group">
                    <label>WhatsApp / Phone Number</label>
                    <input 
                      type="tel" 
                      className="form-input" 
                      placeholder="+91..." 
                      value={guestPhone} 
                      onChange={(e) => setGuestPhone(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-field-group">
                  <label>Message / Dates Required</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Looking for room booking or service details" 
                    value={specialReq}
                    onChange={(e) => setSpecialReq(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Send Enquiry to {selectedListing.name}
                </button>
                <div style={{ fontSize: '0.75rem', color: 'var(--charcoal-500)', marginTop: '0.65rem', textAlign: 'center' }}>
                  🔒 We use your details only to connect you with the property.
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3. Cab Route Enquiry Modal */}
      {selectedRoute && (
        <div className="modal-overlay open" onClick={onCloseRoute}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Book Taxi: {selectedRoute.title}</h3>
              <button className="modal-close-btn" onClick={onCloseRoute} aria-label="Close dialog">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-alert">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <div>
                  <strong>Transparent Pilgrim Cab Booking:</strong> Verified courteous drivers, clean AC vehicles, and toll-inclusive quotes.
                </div>
              </div>
              <form className="modal-form" onSubmit={handleCabSubmit}>
                <input type="text" name="hp_field" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {formError && (
                  <div style={{ color: '#DC2626', background: '#FEE2E2', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-sm, 6px)', fontSize: '0.8125rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                    ⚠️ {formError}
                  </div>
                )}
                <div className="form-field-group">
                  <label>Selected Route</label>
                  <input type="text" className="form-input" value={`${selectedRoute.title} (${selectedRoute.distance})`} readOnly style={{ background: 'var(--cream-100)', fontWeight: 600 }} />
                </div>
                <div className="modal-form-grid">
                  <div className="form-field-group">
                    <label>Vehicle Preference</label>
                    <select 
                      className="form-select" 
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                    >
                      <option value="Sedan (Dzire/Etios)">Sedan (Dzire/Etios) - Up to 4 Passengers</option>
                      <option value="Ertiga AC">Ertiga AC - Up to 6 Passengers</option>
                      <option value="Innova Crysta">Innova Crysta - Premium Family Comfort</option>
                      <option value="Tempo Traveller">Tempo Traveller (12/14 Seater)</option>
                    </select>
                  </div>
                  <div className="form-field-group">
                    <label>Trip Type</label>
                    <select 
                      className="form-select" 
                      value={tripType}
                      onChange={(e) => setTripType(e.target.value)}
                    >
                      <option value="One-Way Drop">One-Way Drop</option>
                      <option value="Round-Trip with Sightseeing">Round-Trip with Sightseeing</option>
                    </select>
                  </div>
                </div>
                <div className="modal-form-grid">
                  <div className="form-field-group">
                    <label>Pickup Date & Time</label>
                    <input 
                      type="datetime-local" 
                      className="form-input" 
                      value={pickupDateTime}
                      onChange={(e) => setPickupDateTime(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-field-group">
                    <label>WhatsApp / Phone Number</label>
                    <input 
                      type="tel" 
                      className="form-input" 
                      placeholder="+91 98..." 
                      value={guestPhone} 
                      onChange={(e) => setGuestPhone(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-field-group">
                  <label>Your Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Enter your name" 
                    value={guestName} 
                    onChange={(e) => setGuestName(e.target.value)} 
                    required 
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                  Get Instant Fare Quote
                </button>
                <div style={{ fontSize: '0.75rem', color: 'var(--charcoal-500)', marginTop: '0.65rem', textAlign: 'center' }}>
                  🔒 We use your details only to connect you with the property.
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 4. Ashta Lingam Detail Modal */}
      {selectedLingam && (
        <div className="modal-overlay open" onClick={onCloseLingam}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selectedLingam} Exploration</h3>
              <button className="modal-close-btn" onClick={onCloseLingam} aria-label="Close dialog">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.25rem', height: '220px' }}>
                <img src="/assets/images/ashta-lingam.jpg" alt={selectedLingam || 'Ashta Lingam'} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <p style={{ fontSize: '0.9375rem', color: 'var(--charcoal-700)', lineHeight: '1.6', marginBottom: '1.25rem' }}>
                The Ashta Lingams around Arunachala Hill are visited during the 14-km sacred Girivalam pradakshina. Each shrine is sanctified with special deepam worship and bilva offerings throughout day and night on Pournami.
              </p>
              <div className="modal-alert">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <div>
                  <strong>Darshan Timings:</strong> All 8 Lingam shrines remain open continuously throughout Full Moon (Pournami) nights. On regular days, darshan is open 6:00 AM – 12:00 PM and 4:30 PM – 8:30 PM.
                </div>
              </div>
              <button 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
                onClick={onCloseLingam}
              >
                Close Lingam Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Annual Pournami Pass Modal */}
      {isPassOpen && onClosePass && (
        <div className="modal-overlay open" onClick={onClosePass}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Annual Pournami Pass Registration</h3>
              <button className="modal-close-btn" onClick={onClosePass} aria-label="Close dialog">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-alert" style={{ background: 'var(--saffron-100)', borderColor: 'var(--saffron-300)' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 0 0 20"/></svg>
                <div>
                  <strong>All-Inclusive Spiritual Pass:</strong> {siteContent.pournamiPassDescription}
                  <div style={{ marginTop: '0.4rem', fontWeight: 800, color: 'var(--saffron-800)' }}>
                    Membership Tariff: {siteContent.pournamiPassPrice}
                  </div>
                </div>
              </div>

              <form className="modal-form" onSubmit={handlePassSubmit}>
                <input type="text" name="hp_field" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {formError && (
                  <div style={{ color: '#DC2626', background: '#FEE2E2', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-sm, 6px)', fontSize: '0.8125rem', marginBottom: '0.75rem', fontWeight: 600 }}>
                    ⚠️ {formError}
                  </div>
                )}
                <div className="modal-form-grid">
                  <div className="form-field-group">
                    <label>Devotee / Primary Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Your full name" 
                      value={guestName} 
                      onChange={(e) => setGuestName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-field-group">
                    <label>WhatsApp / Mobile Number</label>
                    <input 
                      type="tel" 
                      className="form-input" 
                      placeholder="+91..." 
                      value={guestPhone} 
                      onChange={(e) => setGuestPhone(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-field-group">
                  <label>Pilgrim Party Size</label>
                  <select 
                    className="form-select" 
                    value={numGuests}
                    onChange={(e) => setNumGuests(e.target.value)}
                  >
                    <option value="Single Devotee">Individual Pilgrim (1 Person)</option>
                    <option value="Couple / 2 Devotees">Couple / 2 Devotees</option>
                    <option value="Family Package (3-4 Devotees)">Family Package (3-4 Devotees)</option>
                  </select>
                </div>
                <div className="form-field-group">
                  <label>Preferred Base Location / Special Request</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Near Ramanasramam or Eastern Gopuram" 
                    value={specialReq}
                    onChange={(e) => setSpecialReq(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                  Submit Pass Application
                </button>
                <div style={{ fontSize: '0.75rem', color: 'var(--charcoal-500)', marginTop: '0.65rem', textAlign: 'center' }}>
                  🔒 We use your details only to connect you with the property.
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
