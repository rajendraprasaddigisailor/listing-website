import React, { useState } from 'react';
import { RASI_SIGNS } from '../data/portalData';
import { usePortalContext } from '../context/PortalContext';

interface AshtaLingamProps {
  onOpenLingamModal: (lingamName: string) => void;
}

export const AshtaLingam: React.FC<AshtaLingamProps> = ({ onOpenLingamModal }) => {
  const { lingams } = usePortalContext();
  const [selectedRasi, setSelectedRasi] = useState<string | null>(null);

  const handleRasiClick = (rasiId: string) => {
    if (selectedRasi === rasiId) {
      setSelectedRasi(null);
    } else {
      setSelectedRasi(rasiId);
    }
  };

  const selectedRasiObj = RASI_SIGNS.find((r) => r.id === selectedRasi);

  return (
    <section className="ashta-lingam-section" id="ashta-lingam">
      <div className="container">
        
        <div className="section-header">
          <span className="section-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            8 Cardinal Shrines
          </span>
          <h2 className="section-title">Explore the Sacred Ashta Lingams</h2>
          <p className="section-subtitle">
            The eight sacred Lingams consecrated along the 14 km Girivalam circumambulation around holy Mount Arunachala.
          </p>
        </div>

        {/* Zodiac / Rasi Selector Container */}
        <div className="zodiac-selector-container">
          <div className="zodiac-bar-header">
            <div className="zodiac-header-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a10 10 0 0 0 0 20"></path></svg>
              <span>
                {selectedRasiObj 
                  ? `Presiding Lingam for ${selectedRasiObj.englishName} (${selectedRasiObj.tamilName})`
                  : 'Select your Rasi (Moon Sign) to highlight your presiding Lingam'}
              </span>
            </div>
            {selectedRasi && (
              <button className="zodiac-reset-btn" onClick={() => setSelectedRasi(null)}>
                Reset Selection
              </button>
            )}
          </div>

          <div className="zodiac-pills-grid">
            {RASI_SIGNS.map((rasi) => (
              <button
                key={rasi.id}
                className={`zodiac-chip ${selectedRasi === rasi.id ? 'active' : ''}`}
                onClick={() => handleRasiClick(rasi.id)}
              >
                <span>{rasi.englishName}</span>
                <span className="rasi-tamil">{rasi.tamilName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 8 Lingams Cards Grid */}
        <div className="ashta-lingam-grid">
          {lingams.map((lingam) => {
            const isHighlighted = selectedRasi ? lingam.rasis.includes(selectedRasi) : false;

            return (
              <article 
                key={lingam.id} 
                className={`lingam-card ${isHighlighted ? 'highlighted' : ''}`}
                id={`lingam-${lingam.id}`}
              >
                <div className="lingam-header">
                  <span className="lingam-direction-badge">{lingam.direction} ({lingam.tamilDirection})</span>
                  <span className="lingam-order">{lingam.order}</span>
                </div>
                <h3 className="lingam-title">{lingam.name}</h3>
                <div className="lingam-distance">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  {lingam.distance}
                </div>
                <p className="lingam-desc">
                  {lingam.description}
                </p>
                <div className="lingam-rasi-info">
                  <strong>Governing Rasi:</strong> {lingam.governingText}
                </div>
                <button 
                  className="btn-explore-lingam"
                  onClick={() => onOpenLingamModal(lingam.name)}
                >
                  <span>Explore Shrine Details</span> →
                </button>
              </article>
            );
          })}
        </div>

        <div className="section-cta-center">
          <button className="btn-outline-lg" onClick={() => onOpenLingamModal('Ashta Lingams Darshan')}>
            <span>Discover All Ashta Lingams & Darshan Timings</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

      </div>
    </section>
  );
};
