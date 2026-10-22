import React, { useState } from 'react';

interface DiscoveryPanelProps {
  onSearchStays: (location: string, type: string) => void;
  onOpenCabModal: (route: string) => void;
  onJumpToGirivalam: () => void;
}

export const DiscoveryPanel: React.FC<DiscoveryPanelProps> = ({
  onSearchStays,
  onOpenCabModal,
  onJumpToGirivalam
}) => {
  const [activeTab, setActiveTab] = useState<'stays' | 'cabs' | 'girivalam'>('stays');
  const [stayLocation, setStayLocation] = useState('all');
  const [stayType, setStayType] = useState('any');
  const [cabPickup, setCabPickup] = useState('chennai');

  const handleStaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchStays(stayLocation, stayType);
    const element = document.getElementById('stays');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cityMap: Record<string, string> = {
      chennai: 'Chennai Airport to Tiruvannamalai',
      bangalore: 'Bangalore to Tiruvannamalai',
      pondicherry: 'Pondicherry to Tiruvannamalai',
      vellore: 'Katpadi/Vellore to Tiruvannamalai'
    };
    onOpenCabModal(cityMap[cabPickup] || 'Outstation Cab to Tiruvannamalai');
  };

  return (
    <section className="discovery-section" id="discovery" aria-label="Quick Search and Discovery">
      <div className="container">
        <div className="discovery-card-panel">
          
          {/* Discovery Options Tabs */}
          <div className="discovery-tabs" role="tablist">
            <button 
              className={`discovery-tab-btn ${activeTab === 'stays' ? 'active' : ''}`}
              onClick={() => setActiveTab('stays')}
              role="tab" 
              aria-selected={activeTab === 'stays'}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
              <div>
                <span className="tab-btn-title">1. Find a Stay</span>
                <span className="tab-btn-desc">Ashrams, hotels & resorts</span>
              </div>
            </button>

            <button 
              className={`discovery-tab-btn ${activeTab === 'cabs' ? 'active' : ''}`}
              onClick={() => setActiveTab('cabs')}
              role="tab" 
              aria-selected={activeTab === 'cabs'}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
              <div>
                <span className="tab-btn-title">2. Book a Cab</span>
                <span className="tab-btn-desc">Airport & outstation travel</span>
              </div>
            </button>

            <button 
              className={`discovery-tab-btn ${activeTab === 'girivalam' ? 'active' : ''}`}
              onClick={() => setActiveTab('girivalam')}
              role="tab" 
              aria-selected={activeTab === 'girivalam'}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <div>
                <span className="tab-btn-title">3. Girivalam Calendar</span>
                <span className="tab-btn-desc">Pournami dates & tithi</span>
              </div>
            </button>
          </div>

          {/* Tab 1: Stays Search */}
          {activeTab === 'stays' && (
            <div className="discovery-pane active">
              <form className="search-form-grid" onSubmit={handleStaySubmit}>
                <div className="form-field-group">
                  <label>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>
                    Location / Zone
                  </label>
                  <select 
                    className="form-select" 
                    value={stayLocation} 
                    onChange={(e) => setStayLocation(e.target.value)}
                  >
                    <option value="all">All Tiruvannamalai Areas</option>
                    <option value="temple">Near Arunachaleswarar Temple</option>
                    <option value="girivalam">On Girivalam Outer Ring Rd</option>
                    <option value="ashram">Near Sri Ramanasramam</option>
                    <option value="resort">Chengam Road (Resorts)</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label>Check-in Date</label>
                  <input type="date" className="form-input" />
                </div>

                <div className="form-field-group">
                  <label>Check-out Date</label>
                  <input type="date" className="form-input" />
                </div>

                <div className="form-field-group">
                  <label>Accommodation Type</label>
                  <select 
                    className="form-select" 
                    value={stayType} 
                    onChange={(e) => setStayType(e.target.value)}
                  >
                    <option value="any">Any Accommodation</option>
                    <option value="ashram">Spiritual Ashram / Guest House</option>
                    <option value="resort">Peaceful Eco-Resort</option>
                    <option value="temple">Boutique Hotel Near Temple</option>
                  </select>
                </div>

                <button type="submit" className="form-submit-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  Find Stays
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Cabs Search */}
          {activeTab === 'cabs' && (
            <div className="discovery-pane active">
              <form className="search-form-grid" onSubmit={handleCabSubmit}>
                <div className="form-field-group">
                  <label>Pickup City / Airport</label>
                  <select 
                    className="form-select"
                    value={cabPickup}
                    onChange={(e) => setCabPickup(e.target.value)}
                  >
                    <option value="chennai">Chennai Airport (MAA) — 185 km</option>
                    <option value="bangalore">Bangalore (BLR / City) — 210 km</option>
                    <option value="pondicherry">Pondicherry — 110 km</option>
                    <option value="vellore">Katpadi / Vellore Junction — 85 km</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label>Drop Destination</label>
                  <input type="text" className="form-input" value="Tiruvannamalai (Any Hotel/Ashram)" readOnly style={{ background: 'var(--cream-100)' }} />
                </div>

                <div className="form-field-group">
                  <label>Vehicle Type</label>
                  <select className="form-select">
                    <option value="sedan">Sedan (Dzire/Etios) 4-Seater</option>
                    <option value="ertiga">Ertiga AC 6-Seater</option>
                    <option value="innova">Innova Crysta Premium</option>
                    <option value="tempo">Tempo Traveller 12-14 Seater</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label>Travel Date</label>
                  <input type="date" className="form-input" />
                </div>

                <button type="submit" className="form-submit-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"></path><path d="M12 5l7 7-7 7"></path></svg>
                  Check Taxi Fares
                </button>
              </form>
            </div>
          )}

          {/* Tab 3: Girivalam Quick View */}
          {activeTab === 'girivalam' && (
            <div className="discovery-pane active">
              <div className="quick-action-strip">
                <div className="quick-action-info">
                  <div className="quick-action-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a7 7 0 1 0 7 7"></path></svg>
                  </div>
                  <div className="quick-action-text">
                    <h4>Upcoming Auspicious Pournami Dates & Timings</h4>
                    <p>Check authentic temple tithi starting and ending hours before setting out for barefoot pradakshina.</p>
                  </div>
                </div>
                <button className="btn-primary" onClick={onJumpToGirivalam} style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem' }}>
                  View Calendar Preview
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  );
};
