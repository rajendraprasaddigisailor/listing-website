import React from 'react';
import { usePortalContext } from '../context/PortalContext';

interface AnnualPournamiPassProps {
  onOpenPassModal: () => void;
  isHomePage?: boolean;
}

export const AnnualPournamiPass: React.FC<AnnualPournamiPassProps> = ({ onOpenPassModal, isHomePage = false }) => {
  const { siteContent } = usePortalContext();

  return (
    <section className="annual-pass-section" id="annual-pass" aria-label="Annual Pournami Pilgrimage Desk">
      <div className="container">
        
        <div className="annual-pass-card">
          {/* Header */}
          <div className="annual-pass-header">
            <span className="annual-pass-tag">
              Monthly Girivalam Facilitation
            </span>

            <h2 className="annual-pass-title">
              Annual Pournami Pilgrimage Desk
            </h2>
            <div className="annual-pass-tamil">
              வருடாந்திர பௌர்ணமி கிரிவல முன்பதிவு உதவி மையம்
            </div>

            <p className="annual-pass-description">
              Designed for regular devotees who visit Tiruvannamalai for monthly Full Moon Girivalam pradakshina. 
              Our on-ground facilitation desk assists with advance accommodation reservations during peak rush dates, 
              airport/railway transit coordination, and local pilgrimage guidance.
            </p>
          </div>

          {/* 3 Real Service Pillars */}
          <div className="annual-services-grid">
            
            <div className="annual-service-card">
              <div className="service-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </div>
              <h3 className="service-card-title">Advance Stay Coordination</h3>
              <p className="service-card-desc">
                Advance room reservation coordination across {isHomePage ? 'local hotels and guest houses' : 'verified hotels and guest houses'} for all 12 Pournami nights of the year, including during the grand Karthigai Deepam festival.
              </p>
            </div>

            <div className="annual-service-card">
              <div className="service-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="1" y="3" width="15" height="13"></rect>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                  <circle cx="5.5" cy="18.5" r="2.5"></circle>
                  <circle cx="18.5" cy="18.5" r="2.5"></circle>
                </svg>
              </div>
              <h3 className="service-card-title">Scheduled Transit Connections</h3>
              <p className="service-card-desc">
                Dedicated airport pickup coordination from Chennai (MAA) or Bangalore (BLR), or Katpadi (Vellore) railway station directly to your accommodation in Tiruvannamalai.
              </p>
            </div>

            <div className="annual-service-card">
              <div className="service-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 14 14"></polyline>
                </svg>
              </div>
              <h3 className="service-card-title">Local Devotee Assistance</h3>
              <p className="service-card-desc">
                Round-the-clock local WhatsApp contact for accurate temple darshan timings, panchangam updates, satvik dining suggestions, and emergency medical support.
              </p>
            </div>

          </div>

          {/* Action Row */}
          <div className="annual-pass-cta-box">
            <div className="annual-price-badge">
              <span className="price-label">Annual Devotee Package</span>
              <span className="price-amount">{siteContent.pournamiPassPrice}</span>
            </div>
            
            <button 
              className="btn-pass-action" 
              onClick={onOpenPassModal}
              aria-label="Enquire about Annual Pournami Pass"
            >
              <span>Enquire with Pilgrimage Desk</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>

            <span className="annual-pass-disclaimer">
              Applications are reviewed individually to ensure confirmed accommodation availability on requested dates.
            </span>
          </div>

        </div>

      </div>
    </section>
  );
};
