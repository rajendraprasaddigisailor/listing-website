import React, { useState } from 'react';
import { usePortalContext } from '../context/PortalContext';

export const TravelGuideFaq: React.FC = () => {
  const { siteContent } = usePortalContext();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = siteContent.faqs && siteContent.faqs.length > 0 ? siteContent.faqs : [];

  return (
    <section className="faq-section" id="faq">
      <div className="container">
        
        <div className="section-header">
          <span className="section-tag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            Pilgrim Assistance
          </span>
          <h2 className="section-title">Travel Guide & Frequently Asked Questions</h2>
          <p className="section-subtitle">
            Essential answers and practical tips for visitors planning their pilgrimage to Arunachala.
          </p>
        </div>

        <div className="faq-layout-grid">
          
          {/* Left Column: Quick Facts */}
          <div className="faq-left-column">
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', color: 'var(--charcoal-900)', marginBottom: '0.75rem' }}>
              Pilgrim Quick Facts
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--charcoal-600)', lineHeight: '1.6' }}>
              Tiruvannamalai is accessible by road from all major South Indian metros. Follow these quick guidelines:
            </p>

            <ul className="quick-guide-list">
              <li className="quick-guide-item">
                <div className="qg-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                </div>
                <div>
                  <h4>Temple Darshan Timings</h4>
                  <p>Morning: 05:30 AM to 12:30 PM • Evening: 03:30 PM to 09:30 PM (Special poojas on Pournami days).</p>
                </div>
              </li>

              <li className="quick-guide-item">
                <div className="qg-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
                </div>
                <div>
                  <h4>How to Reach</h4>
                  <p>Nearest Airport: Chennai (MAA - 185 km) & Bangalore (BLR - 210 km). Direct trains from Katpadi Junction (KPD) & Villupuram (VM).</p>
                </div>
              </li>

              <li className="quick-guide-item">
                <div className="qg-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                </div>
                <div>
                  <h4>Temple Dress Code</h4>
                  <p>Traditional attire is mandatory. Men: Dhoti/Kurta or Pants. Women: Sarees, Salwar Kameez. Western shorts are strictly prohibited.</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Right Column: Interactive Accordion */}
          <div className="accordion">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;

              return (
                <div key={index} className={`accordion-item ${isOpen ? 'open' : ''}`}>
                  <button 
                    className="accordion-trigger" 
                    onClick={() => toggleAccordion(index)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    <svg className="accordion-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                  <div className="accordion-content">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};
