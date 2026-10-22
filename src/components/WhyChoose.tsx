import React from 'react';

export const WhyChoose: React.FC = () => {
  return (
    <section className="why-section" id="about" aria-label="Devotee Trust and Pilgrim Advisory">
      <div className="container">
        
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">
            Devotee Trust & Local Advisory
          </span>
          <h2 className="section-title">Guiding Pilgrims & Visitors in Tiruvannamalai</h2>
          <p className="section-subtitle">
            An authentic, verified, community-first portal built to assist devotees, meditators, and travelers with truthful on-ground information.
          </p>
        </div>

        {/* 4 Authentic Core Pillars */}
        <div className="trust-pillars-grid">
          
          <div className="trust-pillar-card">
            <div className="pillar-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <polyline points="9 12 11 14 15 10"></polyline>
              </svg>
            </div>
            <h3 className="pillar-title">On-Ground Verification</h3>
            <p className="pillar-desc">
              Every ashram, heritage residency, and hotel in our directory is physically verified in Tiruvannamalai to confirm accurate distances to Arunachaleswarar Temple and the Girivalam path.
            </p>
          </div>

          <div className="trust-pillar-card">
            <div className="pillar-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <h3 className="pillar-title">Panchangam-Verified Schedules</h3>
            <p className="pillar-desc">
              Girivalam Pournami (Full Moon) start and end timings are synchronized directly with traditional Tamil panchangam and Sri Arunachaleswarar Devasthanam calendar announcements.
            </p>
          </div>

          <div className="trust-pillar-card">
            <div className="pillar-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="1" y="3" width="15" height="13"></rect>
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                <circle cx="5.5" cy="18.5" r="2.5"></circle>
                <circle cx="18.5" cy="18.5" r="2.5"></circle>
              </svg>
            </div>
            <h3 className="pillar-title">Dedicated Local Taxi Network</h3>
            <p className="pillar-desc">
              Connecting pilgrims with trusted local drivers for Chennai (MAA), Bangalore (BLR), and Pondicherry outstation routes, experienced with midnight arrivals and early morning darshan schedules.
            </p>
          </div>

          <div className="trust-pillar-card">
            <div className="pillar-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27 8.91 8.26 12 2"></path>
              </svg>
            </div>
            <h3 className="pillar-title">Zero Middleman Surcharges</h3>
            <p className="pillar-desc">
              We provide direct contact details and transparent tariff estimates without hidden commission markups, supporting local hospitality operators and pilgrim families alike.
            </p>
          </div>

        </div>

        {/* Essential Pilgrim Guidelines Panel */}
        <div className="pilgrim-guidelines-panel">
          <div className="guidelines-header">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <h3 className="guidelines-title">Essential Guidelines for Pilgrims Visiting Mount Arunachala</h3>
          </div>
          
          <div className="guidelines-grid">
            <div className="guideline-item">
              <strong>Clockwise Pradakshina:</strong>
              <span>Always walk around the 14 km path keeping the holy hill to your right, starting typically from Raja Gopuram or Indra Lingam.</span>
            </div>
            <div className="guideline-item">
              <strong>Barefoot Tradition:</strong>
              <span>Devotees traditionally walk barefoot. If medical reasons require footwear, please remove them before entering lingam shrines.</span>
            </div>
            <div className="guideline-item">
              <strong>Plastic-Free Sacred Zone:</strong>
              <span>Tiruvannamalai district enforces a strict ban on single-use plastics along the Girivalam path. Please carry reusable water bottles.</span>
            </div>
            <div className="guideline-item">
              <strong>Temple Darshan Attire:</strong>
              <span>Sri Arunachaleswarar Temple observes traditional dress etiquette (dhotis/pyjamas/kurta for men, sarees/churidar for women; no shorts).</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
