/**
 * TIRUVANNAMALAI PORTAL — HOMEPAGE JAVASCRIPT
 * Handles navigation, discovery tabs, category filtering,
 * Ashta Lingam zodiac matcher, FAQ accordion, modals & forms.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initDiscoveryTabs();
  initStaysFilter();
  initZodiacSelector();
  initAccordion();
  initModals();
  initForms();
  initBackToTop();
});

/* --------------------------------------------------------------------------
 * 1. Header & Navigation
 * -------------------------------------------------------------------------- */
function initHeader() {
  const header = document.querySelector('.site-header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // ScrollSpy for Nav Links
    let currentId = '';
    const scrollPosition = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
 * 2. Mobile Menu Drawer
 * -------------------------------------------------------------------------- */
function initMobileMenu() {
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileOverlay = document.getElementById('mobileNavOverlay');
  const mobileCloseBtn = document.getElementById('mobileNavClose');
  const mobileLinks = document.querySelectorAll('.mobile-nav-item a');

  function openMenu() {
    mobileOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openMenu);
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', closeMenu);

  if (mobileOverlay) {
    mobileOverlay.addEventListener('click', (e) => {
      if (e.target === mobileOverlay) closeMenu();
    });
  }

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileOverlay && mobileOverlay.classList.contains('open')) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
 * 3. Quick Discovery Tabs
 * -------------------------------------------------------------------------- */
function initDiscoveryTabs() {
  const tabButtons = document.querySelectorAll('.discovery-tab-btn');
  const tabPanes = document.querySelectorAll('.discovery-pane');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const activePane = document.getElementById(targetTab);
      if (activePane) {
        activePane.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
 * 4. Stays Filter Bar
 * -------------------------------------------------------------------------- */
function initStaysFilter() {
  const filterChips = document.querySelectorAll('.filter-chip');
  const stayCards = document.querySelectorAll('.stay-card');

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const filterValue = chip.getAttribute('data-filter');

      stayCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (filterValue === 'all' || cardCategory.includes(filterValue)) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.3s ease';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
 * 5. Ashta Lingam Zodiac (Rasi) Matcher
 * -------------------------------------------------------------------------- */
function initZodiacSelector() {
  const zodiacChips = document.querySelectorAll('.zodiac-chip');
  const resetBtn = document.getElementById('resetZodiac');
  const lingamCards = document.querySelectorAll('.lingam-card');
  const activeZodiacText = document.getElementById('activeZodiacText');

  zodiacChips.forEach(chip => {
    chip.addEventListener('click', () => {
      zodiacChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const rasi = chip.getAttribute('data-rasi');
      const rasiName = chip.querySelector('span:first-child').innerText;

      if (activeZodiacText) {
        activeZodiacText.innerText = `Presiding Lingam for ${rasiName}`;
      }

      lingamCards.forEach(card => {
        const cardRasis = card.getAttribute('data-rasi') || '';
        if (cardRasis.includes(rasi)) {
          card.classList.add('highlighted');
          // Smooth scroll towards the highlighted lingam if not in direct view
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          card.classList.remove('highlighted');
        }
      });
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      zodiacChips.forEach(c => c.classList.remove('active'));
      lingamCards.forEach(card => card.classList.remove('highlighted'));
      if (activeZodiacText) {
        activeZodiacText.innerText = 'Select your Rasi (Moon Sign) to find your governing Lingam';
      }
    });
  }
}

/* --------------------------------------------------------------------------
 * 6. FAQ Accordion
 * -------------------------------------------------------------------------- */
function initAccordion() {
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(item => {
    const trigger = item.querySelector('.accordion-trigger');
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close other items
      accordionItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('open');
          otherItem.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isOpen) {
        item.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* --------------------------------------------------------------------------
 * 7. Modals (Pournami Stay & Details)
 * -------------------------------------------------------------------------- */
const staysData = {
  'sparsa': {
    name: 'Sparsa Eco-Resort Tiruvannamalai',
    category: 'Eco-Luxury Resort',
    locality: 'Chengam Road, Near Ramanasramam',
    distance: '3.5 km from Arunachaleswarar Temple (1.2 km from Ramanasramam)',
    price: '₹5,800',
    image: 'assets/images/stay-resort.jpg',
    amenities: ['Mount Arunachala View', 'Pure Veg Restaurant', 'Yoga & Meditation Hall', 'Swimming Pool', 'Ayurveda Spa', 'Free Wi-Fi', 'Solar Heated Water'],
    description: 'A tranquil eco-friendly spiritual retreat surrounded by pristine nature with unobstructed views of holy Mount Arunachala. Built with traditional terracotta tiles, natural stone, and serene courtyards.'
  },
  'arunachala-ramana': {
    name: 'Arunachala Ramana Heritage Residency',
    category: 'Spiritual Heritage Guest House',
    locality: 'Mettu Street, Near Ramanasramam',
    distance: '850 m from Sri Ramanasramam (2.8 km from Main Temple)',
    price: '₹1,950',
    image: 'assets/images/stay-ashram.jpg',
    amenities: ['Spiritual Atmosphere', 'Courtyard Meditation Space', 'Filtered RO Water', 'Air Conditioning', 'Sattvic Meals Available', 'Silent Reading Room'],
    description: 'A traditional Tamil heritage guesthouse featuring antique wooden columns, central sunlight atrium courtyard, and spotless comfortable rooms designed for meditators and devotees.'
  },
  'annamalaivar': {
    name: 'Annamalai Heights Temple View Hotel',
    category: 'Boutique Pilgrim Hotel',
    locality: 'Big Street, East Gopuram',
    distance: '350 m from Arunachaleswarar Rajagopuram',
    price: '₹2,650',
    image: 'assets/images/stay-temple-view.jpg',
    amenities: ['Rooftop Temple Gopuram View', 'Walking Distance to Sanctum', '24/7 Hot Water', 'Lift Access', 'Vegetarian Dining', 'Travel Desk'],
    description: 'Strategically located within minutes of the grand Eastern Rajagopuram entrance. The rooftop terrace provides mesmerizing illuminated views of all four towers during evening deeparadhana.'
  },
  'shanti-garden': {
    name: 'Shanti Niketan Garden Cottages',
    category: 'Pilgrim Garden Cottage',
    locality: 'Girivalam Outer Ring Road',
    distance: 'Directly on the 14 km Girivalam Path (Near Yama Lingam)',
    price: '₹1,600',
    image: 'assets/images/stay-cottage.jpg',
    amenities: ['Direct Girivalam Path Access', 'Lush Tropical Garden', 'Peaceful Silence Zone', 'Hammocks & Verandah', 'Clean Attached Bath', 'Tea & Coffee Kitchen'],
    description: 'Charming stone cottages in a blooming garden setting directly on the sacred Girivalam pradakshina trail. Ideal for devotees who wish to walk Girivalam at dawn or during auspicious Pournami nights.'
  }
};

function initModals() {
  const modalOverlay = document.getElementById('modalOverlay');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const pournamiTriggers = document.querySelectorAll('.open-pournami-modal');
  const stayDetailTriggers = document.querySelectorAll('.open-stay-modal');
  const cabTriggers = document.querySelectorAll('.open-cab-modal');

  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalDynamicContent');

  function openModal(title, htmlContent) {
    modalTitle.innerHTML = title;
    modalBody.innerHTML = htmlContent;
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });

  // Pournami Booking Modal
  pournamiTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const content = `
        <div class="modal-alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div>
            <strong>High Demand Notice:</strong> Pournami stays fill up 3 to 4 weeks in advance. Direct verification and enquiry submitted here receives priority response.
          </div>
        </div>
        <form class="modal-form" id="pournamiBookingForm" onsubmit="handleFormSubmit(event, 'Pournami Stay Enquiry Sent! Our local team will contact you via WhatsApp / Phone.')">
          <div class="modal-form-grid">
            <div class="form-field-group">
              <label>Select Pournami Month</label>
              <select class="form-select" required>
                <option value="">Choose Month</option>
                <option value="karthigai">Karthigai Deepam (Nov 2026) - Grand Festival</option>
                <option value="chithirai">Chithirai Pournami</option>
                <option value="vaikasi">Vaikasi Pournami</option>
                <option value="aani">Aani Pournami</option>
                <option value="aadi">Aadi Pournami</option>
                <option value="avani">Avani Pournami</option>
                <option value="purattasi">Purattasi Pournami</option>
                <option value="aippasi">Aippasi Pournami (Anna Abhishekam)</option>
                <option value="margazhi">Margazhi Pournami</option>
                <option value="thai">Thai Poosam Pournami</option>
                <option value="masi">Masi Magam Pournami</option>
                <option value="panguni">Panguni Uthiram Pournami</option>
              </select>
            </div>
            <div class="form-field-group">
              <label>Preferred Stay Category</label>
              <select class="form-select">
                <option value="any">Any Verified Stay</option>
                <option value="near-temple">Walking Distance to Temple</option>
                <option value="girivalam-path">On the Girivalam Path</option>
                <option value="resort">Peaceful Eco-Resort</option>
                <option value="ashram">Spiritual Ashram / Guest House</option>
              </select>
            </div>
          </div>
          <div class="modal-form-grid">
            <div class="form-field-group">
              <label>Full Name</label>
              <input type="text" class="form-input" placeholder="e.g. Ramesh Sundaram" required />
            </div>
            <div class="form-field-group">
              <label>WhatsApp / Phone Number</label>
              <input type="tel" class="form-input" placeholder="+91 98765 43210" required />
            </div>
          </div>
          <div class="modal-form-grid">
            <div class="form-field-group">
              <label>Number of Pilgrims</label>
              <select class="form-select">
                <option value="1">1 Pilgrim (Single Room)</option>
                <option value="2" selected>2 Guests (Double Bed)</option>
                <option value="3-4">3 - 4 Guests (Family Suite)</option>
                <option value="5+">5+ Group / Dormitory</option>
              </select>
            </div>
            <div class="form-field-group">
              <label>Expected Nights</label>
              <select class="form-select">
                <option value="1">1 Night (Pournami Night)</option>
                <option value="2" selected>2 Nights (Recommended)</option>
                <option value="3">3 Nights or more</option>
              </select>
            </div>
          </div>
          <div class="form-field-group">
            <label>Special Requirements (Optional)</label>
            <input type="text" class="form-input" placeholder="e.g. Ground floor for elderly parents, temple view" />
          </div>
          <button type="submit" class="btn-primary" style="width:100%; justify-content:center; margin-top:0.5rem;">
            Submit Pournami Stay Request
          </button>
        </form>
      `;
      openModal('Book Your Pournami Stay', content);
    });
  });

  // Stay Detail Quick View Modal
  stayDetailTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const stayId = btn.getAttribute('data-stay-id');
      const data = staysData[stayId];
      if (!data) return;

      const amenitiesHtml = data.amenities.map(a => `<span class="amenity-tag">✓ ${a}</span>`).join(' ');

      const content = `
        <div style="border-radius:var(--radius-md); overflow:hidden; margin-bottom:1.25rem; height:240px;">
          <img src="${data.image}" alt="${data.name}" style="width:100%; height:100%; object-fit:cover;" />
        </div>
        <div style="margin-bottom:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
            <span style="font-size:0.75rem; font-weight:700; color:var(--saffron-700); text-transform:uppercase; background:var(--saffron-100); padding:0.25rem 0.6rem; border-radius:var(--radius-full);">${data.category}</span>
            <span style="font-size:1.35rem; font-weight:800; color:var(--charcoal-900);">${data.price} <small style="font-size:0.8rem; font-weight:500; color:var(--charcoal-500);">/ night</small></span>
          </div>
          <h3 style="font-family:var(--font-heading); font-size:1.35rem; font-weight:700; color:var(--charcoal-900);">${data.name}</h3>
          <p style="font-size:0.8125rem; color:var(--charcoal-600); margin:0.4rem 0;">📍 ${data.locality} • <strong>${data.distance}</strong></p>
          <p style="font-size:0.875rem; color:var(--charcoal-700); line-height:1.6; margin-top:0.75rem;">${data.description}</p>
        </div>
        <div style="margin-bottom:1.5rem;">
          <h4 style="font-size:0.875rem; font-weight:700; color:var(--charcoal-800); margin-bottom:0.6rem;">Key Amenities & Facilities:</h4>
          <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
            ${amenitiesHtml}
          </div>
        </div>
        <form class="modal-form" onsubmit="handleFormSubmit(event, 'Enquiry sent for ${data.name}! We will check availability.')">
          <div class="modal-form-grid">
            <div class="form-field-group">
              <label>Your Name</label>
              <input type="text" class="form-input" placeholder="Name" required />
            </div>
            <div class="form-field-group">
              <label>WhatsApp Number</label>
              <input type="tel" class="form-input" placeholder="+91..." required />
            </div>
          </div>
          <button type="submit" class="btn-primary" style="width:100%; justify-content:center;">
            Enquire for Dates at ${data.name}
          </button>
        </form>
      `;
      openModal(data.name, content);
    });
  });

  // Cab Route Modal
  cabTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const route = btn.getAttribute('data-route') || 'Tiruvannamalai Cab Transfer';
      const distance = btn.getAttribute('data-distance') || 'Direct Highway';

      const content = `
        <div class="modal-alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div>
            <strong>Transparent Pilgrim Cab Booking:</strong> Verified courteous drivers, clean AC vehicles, and toll-inclusive quotes.
          </div>
        </div>
        <form class="modal-form" onsubmit="handleFormSubmit(event, 'Cab enquiry submitted for ${route}! Driver details & fare confirmation will be shared.')">
          <div class="form-field-group">
            <label>Selected Route</label>
            <input type="text" class="form-input" value="${route} (${distance})" readonly style="background:var(--cream-100); font-weight:600;" />
          </div>
          <div class="modal-form-grid">
            <div class="form-field-group">
              <label>Vehicle Preference</label>
              <select class="form-select">
                <option value="sedan">Sedan (Dzire/Etios) - Up to 4 Passengers</option>
                <option value="ertiga">Ertiga AC - Up to 6 Passengers</option>
                <option value="innova">Innova Crysta - Premium Family Comfort</option>
                <option value="tempo">Tempo Traveller (12/14 Seater)</option>
              </select>
            </div>
            <div class="form-field-group">
              <label>Trip Type</label>
              <select class="form-select">
                <option value="oneway">One-Way Drop</option>
                <option value="roundtrip">Round-Trip with Sightseeing</option>
              </select>
            </div>
          </div>
          <div class="modal-form-grid">
            <div class="form-field-group">
              <label>Pickup Date & Time</label>
              <input type="datetime-local" class="form-input" required />
            </div>
            <div class="form-field-group">
              <label>WhatsApp / Phone Number</label>
              <input type="tel" class="form-input" placeholder="+91 98..." required />
            </div>
          </div>
          <button type="submit" class="btn-primary" style="width:100%; justify-content:center; margin-top:0.5rem;">
            Get Instant Fare Quote
          </button>
        </form>
      `;
      openModal(`Book Taxi: ${route}`, content);
    });
  });
}

/* --------------------------------------------------------------------------
 * 8. Form Submission Feedback (Toast)
 * -------------------------------------------------------------------------- */
function initForms() {
  window.handleFormSubmit = function(e, message) {
    e.preventDefault();
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
      modalOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
    showToast(message || 'Enquiry successfully submitted! Our team will contact you shortly.');
  };
}

function showToast(message) {
  let toast = document.getElementById('toastNotice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
    <span>${message}</span>
  `;

  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}

/* --------------------------------------------------------------------------
 * 9. Back To Top Button
 * -------------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
