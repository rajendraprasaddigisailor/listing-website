import React, { useState, useMemo, useEffect } from 'react';
import { usePortalContext } from '../context/PortalContext';
import type { PournamiDate } from '../types';
import './GirivalamCalendar.css';

interface GirivalamCalendarProps {
  onOpenPournamiModal: () => void;
  isAuthorizedAdmin?: boolean;
  isHomePage?: boolean;
}

interface EventModalState {
  open: boolean;
  item: PournamiDate | null;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const GirivalamCalendar: React.FC<GirivalamCalendarProps> = ({ 
  onOpenPournamiModal,
  isAuthorizedAdmin = false,
  isHomePage = false
}) => {
  const { events, addEvent, updateEvent, deleteEvent } = usePortalContext();

  const today = useMemo(() => new Date(), []);
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();

  // Helper to determine optimal initial month (either month with upcoming verified Pournami, or current month)
  const initialYearMonth = useMemo(() => {
    const currentMonthShort = MONTH_SHORT[todayMonth].toLowerCase();
    const hasCurrentMonthEvent = events.some(ev => {
      const m = (ev.month || '').trim().toLowerCase();
      return m === currentMonthShort || m.startsWith(currentMonthShort);
    });

    if (hasCurrentMonthEvent) {
      return { year: todayYear, month: todayMonth };
    }

    if (events.length > 0) {
      for (const ev of events) {
        const mStr = (ev.month || '').trim().toLowerCase();
        const foundIdx = MONTH_SHORT.findIndex(s => s.toLowerCase() === mStr || mStr.startsWith(s.toLowerCase()));
        if (foundIdx !== -1) {
          const eventYear = foundIdx >= todayMonth ? todayYear : todayYear + 1;
          return { year: eventYear, month: foundIdx };
        }
      }
    }

    return { year: todayYear, month: todayMonth };
  }, [events, todayYear, todayMonth]);

  const [viewDate, setViewDate] = useState<{ year: number; month: number }>(initialYearMonth);
  const [selectedDay, setSelectedDay] = useState<number>(todayDate);
  const [filterMode, setFilterMode] = useState<'all' | 'pournami'>('all');

  // Admin Management Modal & Toast States
  const [eventModal, setEventModal] = useState<EventModalState>({ open: false, item: null });
  const [toastMessage, setToastMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  const showNotification = (text: string, isError = false) => {
    setToastMessage({ text, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filter events belonging to the currently viewed month
  const monthEvents = useMemo(() => {
    const shortMonth = MONTH_SHORT[viewDate.month].toLowerCase();
    const fullMonth = MONTH_NAMES[viewDate.month].toLowerCase();
    return events.filter(ev => {
      const m = (ev.month || '').trim().toLowerCase();
      return m === shortMonth || m === fullMonth || m.startsWith(shortMonth);
    });
  }, [events, viewDate.month]);

  // Map day numbers to verified Pournami events for fast lookup
  const eventsByDay = useMemo(() => {
    const map = new Map<number, PournamiDate>();
    monthEvents.forEach(ev => {
      const d = parseInt((ev.day || '').trim(), 10);
      if (!isNaN(d)) {
        map.set(d, ev);
      }
    });
    return map;
  }, [monthEvents]);

  // When viewDate changes, set selectedDay to first event of the month if available, or today / 1st
  useEffect(() => {
    if (monthEvents.length > 0) {
      const firstEventDay = parseInt((monthEvents[0].day || '').trim(), 10);
      if (!isNaN(firstEventDay)) {
        setSelectedDay(firstEventDay);
        return;
      }
    }
    if (viewDate.year === todayYear && viewDate.month === todayMonth) {
      setSelectedDay(todayDate);
    } else {
      setSelectedDay(1);
    }
  }, [viewDate, monthEvents, todayYear, todayMonth, todayDate]);

  // Calendar calculations
  const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewDate.year, viewDate.month, 1).getDay();

  // Navigation handlers
  const handlePrevMonth = () => {
    setViewDate(prev => {
      const prevMonth = prev.month === 0 ? 11 : prev.month - 1;
      const prevYear = prev.month === 0 ? prev.year - 1 : prev.year;
      return { year: prevYear, month: prevMonth };
    });
  };

  const handleNextMonth = () => {
    setViewDate(prev => {
      const nextMonth = prev.month === 11 ? 0 : prev.month + 1;
      const nextYear = prev.month === 11 ? prev.year + 1 : prev.year;
      return { year: nextYear, month: nextMonth };
    });
  };

  const handleJumpToday = () => {
    setViewDate({ year: todayYear, month: todayMonth });
    setSelectedDay(todayDate);
  };

  const handleSelectDay = (dayNum: number) => {
    setSelectedDay(dayNum);
    const targetCard = document.getElementById(`daily-card-${dayNum}`);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  // Admin Event Handlers (Secured by Firestore Rules & isAuthorizedAdmin check)
  const handleSaveEvent = async (eventData: Omit<PournamiDate, 'id'>) => {
    try {
      if (eventModal.item && eventModal.item.id) {
        await updateEvent(eventModal.item.id, eventData);
        showNotification('Pournami schedule updated in Firestore.');
      } else {
        await addEvent(eventData);
        showNotification('New Pournami schedule added to Firestore.');
      }
      setEventModal({ open: false, item: null });
    } catch (err: any) {
      console.error('Error saving calendar event to Firestore:', err);
      showNotification(`Failed to save event: ${err?.message || 'Access denied or network error.'}`, true);
    }
  };

  const handleDeleteEvent = async (ev: PournamiDate) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${ev.name}" from the Girivalam Calendar in Firestore?`);
    if (!confirmed) return;

    try {
      await deleteEvent(ev.id);
      showNotification(`"${ev.name}" successfully deleted from Firestore.`);
    } catch (err: any) {
      console.error('Error deleting event from Firestore:', err);
      showNotification(`Failed to delete event: ${err?.message || 'Access denied.'}`, true);
    }
  };

  // Determine list of days to display on the left
  const daysToDisplay = useMemo(() => {
    const allDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    if (filterMode === 'pournami') {
      return allDays.filter(d => eventsByDay.has(d));
    }
    return allDays;
  }, [daysInMonth, filterMode, eventsByDay]);

  const isCurrentMonthActive = viewDate.year === todayYear && viewDate.month === todayMonth;

  return (
    <section className="girivalam-calendar-page" id="girivalam">
      
      {/* ====================================================================
          1. FULL-WIDTH DEEP MAROON INTRODUCTION SECTION
          ==================================================================== */}
      <div className="girivalam-intro-banner">
        <div className="girivalam-banner-container">
          <div className="girivalam-banner-tag">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M12 2a7 7 0 1 0 7 7"></path>
            </svg>
            Sacred Full Moon Pradakshina
          </div>

          <h1 className="girivalam-banner-title">Girivalam Calendar</h1>
          <div className="girivalam-banner-tamil-subtitle">
            திருவண்ணாமலை கிரிவல நாட்காட்டி • Sacred Arunachala Full Moon Schedule
          </div>

          <p className="girivalam-banner-desc">
            Circumambulate the sacred Arunachala hill along the 14-kilometer pathway during auspicious Pournami (Full Moon) tithi periods. 
            View {isHomePage ? 'official pradakshina timings' : 'official verified pradakshina timings'}, traditional Tamil lunar months, and plan your stay with ease.
          </p>

          <div className="girivalam-banner-pills">
            <div className="girivalam-banner-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
              14 km Outer Circumambulation Path
            </div>
            <div className="girivalam-banner-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              {isHomePage ? 'Panchangam Tithi Timings' : 'Verified Tithi Timings'}
            </div>
            <div className="girivalam-banner-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"></path>
              </svg>
              Clockwise (Pradakshina) Tradition
            </div>
            <div className="girivalam-banner-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              8 Sacred Ashta Lingams
            </div>
          </div>

          {/* Admin Mode Badge (Only visible to authenticated & authorized admin) */}
          {isAuthorizedAdmin && (
            <div style={{ marginTop: '1.25rem' }}>
              <div className="admin-status-badge">
                <span className="admin-dot-pulse"></span>
                <span>Administrator Active • Verified Access</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          2. MAIN TWO-COLUMN CALENDAR CONTENT
          ==================================================================== */}
      <div className="girivalam-main-container">
        <div className="girivalam-layout-grid">
          
          {/* ================================================================
              LEFT COLUMN: Selected Month's Daily Calendar Entries (~70%)
              ================================================================ */}
          <div className="girivalam-daily-column">
            
            {/* Daily Column Header with Month, Filter Toggle & Admin Controls */}
            <div className="daily-column-header">
              <div className="daily-column-title-group">
                <h2>Daily Pilgrimage Schedule</h2>
                <p>
                  Day-by-day auspiciousness and pradakshina details for {MONTH_NAMES[viewDate.month]} {viewDate.year}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div className="daily-filter-group">
                  <button
                    type="button"
                    className={`daily-filter-btn ${filterMode === 'all' ? 'active' : ''}`}
                    onClick={() => setFilterMode('all')}
                  >
                    All Days ({daysInMonth})
                  </button>
                  <button
                    type="button"
                    className={`daily-filter-btn ${filterMode === 'pournami' ? 'active' : ''}`}
                    onClick={() => setFilterMode('pournami')}
                  >
                    🌕 Pournami Dates ({monthEvents.length})
                  </button>
                </div>

                {/* Add Event Button (Strictly restricted to authorized administrator) */}
                {isAuthorizedAdmin && (
                  <button
                    type="button"
                    className="btn-admin-add-event"
                    onClick={() => setEventModal({
                      open: true,
                      item: {
                        id: '',
                        name: '',
                        month: MONTH_SHORT[viewDate.month],
                        day: '15',
                        tamilMonth: '',
                        tithiStart: `${MONTH_SHORT[viewDate.month]} 15 at 06:00 AM`,
                        tithiEnd: `${MONTH_SHORT[viewDate.month]} 16 at 07:30 AM`,
                        isFeatured: false
                      }
                    })}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Add Pournami Event
                  </button>
                )}
              </div>
            </div>

            {/* Stack of Daily Cards */}
            <div className="daily-cards-stack">
              {daysToDisplay.length === 0 ? (
                <div className="daily-empty-state">
                  <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🌕</div>
                  <h3>No Pournami Dates in {MONTH_NAMES[viewDate.month]} {viewDate.year}</h3>
                  <p style={{ maxWidth: '460px', margin: '0 auto 1.25rem', lineHeight: '1.5' }}>
                    There are no verified Pournami (Full Moon) tithi dates recorded for this month. 
                    You can switch to “All Days” to view daily pradakshina entries or use month navigation to view upcoming Pournami months.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="daily-filter-btn active"
                      onClick={() => setFilterMode('all')}
                    >
                      View All Days ({daysInMonth})
                    </button>
                    {isAuthorizedAdmin && (
                      <button
                        type="button"
                        className="btn-admin-add-event"
                        onClick={() => setEventModal({
                          open: true,
                          item: {
                            id: '',
                            name: '',
                            month: MONTH_SHORT[viewDate.month],
                            day: '15',
                            tamilMonth: '',
                            tithiStart: `${MONTH_SHORT[viewDate.month]} 15 at 06:00 AM`,
                            tithiEnd: `${MONTH_SHORT[viewDate.month]} 16 at 07:30 AM`,
                            isFeatured: false
                          }
                        })}
                      >
                        + Add Pournami for {MONTH_NAMES[viewDate.month]}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                daysToDisplay.map((dayNum) => {
                  const ev = eventsByDay.get(dayNum);
                  const isPournami = Boolean(ev);
                  const isSelected = selectedDay === dayNum;
                  const dateObj = new Date(viewDate.year, viewDate.month, dayNum);
                  const weekdayShort = WEEKDAY_SHORT[dateObj.getDay()];
                  const weekdayFull = WEEKDAY_FULL[dateObj.getDay()];

                  return (
                    <article
                      key={dayNum}
                      id={`daily-card-${dayNum}`}
                      className={`daily-entry-card ${isPournami ? 'is-pournami' : ''} ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedDay(dayNum)}
                    >
                      {/* Left Date Badge */}
                      <div className="daily-card-date-badge">
                        <span className="daily-card-day-num">{dayNum}</span>
                        <span className="daily-card-weekday-text">{weekdayShort}</span>
                      </div>

                      {/* Right Card Content */}
                      <div className="daily-card-content">
                        
                        <div className="daily-card-header-row">
                          <span className="daily-card-full-date">
                            {weekdayFull}, {MONTH_NAMES[viewDate.month]} {dayNum}, {viewDate.year}
                          </span>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {isPournami ? (
                              <span className="pournami-pill-tag">
                                🌕 Auspicious Pournami
                              </span>
                            ) : (
                              <span className="regular-day-tag">
                                Girivalam Pradakshina Day
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Verified Pournami Festival Details */}
                        {isPournami && ev && (
                          <>
                            <div className="pournami-festival-name">
                              <span>{ev.name}</span>
                              {ev.tamilMonth && (
                                <span className="tamil-month-chip">{ev.tamilMonth}</span>
                              )}
                            </div>

                            {/* Official Verified Tithi Box */}
                            <div className="tithi-timing-box">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                              </svg>
                              <div>
                                <strong>Official Tithi:</strong> Begins {ev.tithiStart} • Ends {ev.tithiEnd}
                              </div>
                            </div>

                            <div className="daily-card-action-bar">
                              <button
                                type="button"
                                className="btn-card-pournami"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenPournamiModal();
                                }}
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                  <line x1="16" y1="2" x2="16" y2="6"></line>
                                  <line x1="8" y1="2" x2="8" y2="6"></line>
                                  <line x1="3" y1="10" x2="21" y2="10"></line>
                                </svg>
                                Reserve Pournami Stay
                              </button>

                              {/* Admin Edit & Delete Controls (Only shown to authorized administrator) */}
                              {isAuthorizedAdmin && (
                                <div className="daily-card-admin-controls">
                                  <button
                                    type="button"
                                    className="btn-admin-card-edit"
                                    title="Edit Pournami Schedule"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEventModal({ open: true, item: ev });
                                    }}
                                  >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                    </svg>
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-admin-card-delete"
                                    title="Delete Pournami Schedule"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteEvent(ev);
                                    }}
                                  >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <polyline points="3 6 5 6 21 6"></polyline>
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    </svg>
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </>
                        )}

                        {/* Regular Day Details (Admin shortcut only) */}
                        {!isPournami && isAuthorizedAdmin && (
                          <div style={{ marginTop: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn-admin-card-edit"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEventModal({
                                  open: true,
                                  item: {
                                    id: '',
                                    name: '',
                                    month: MONTH_SHORT[viewDate.month],
                                    day: String(dayNum),
                                    tamilMonth: '',
                                    tithiStart: `${MONTH_SHORT[viewDate.month]} ${dayNum} at 08:00 AM`,
                                    tithiEnd: `${MONTH_SHORT[viewDate.month]} ${dayNum} at 09:00 PM`,
                                    isFeatured: false
                                  }
                                });
                              }}
                            >
                              + Set Special Tithi on {MONTH_SHORT[viewDate.month]} {dayNum}
                            </button>
                          </div>
                        )}

                      </div>
                    </article>
                  );
                })
              )}
            </div>

          </div>

          {/* ================================================================
              RIGHT COLUMN: Compact Monthly Calendar Grid (Sticky, ~30%)
              ================================================================ */}
          <div className="girivalam-sidebar-column">
            <div className="sidebar-sticky-wrap">
              
              {/* Monthly Calendar Grid Card */}
              <div className="monthly-calendar-card">
                
                {/* Calendar Month Header & Switcher */}
                <div className="cal-header">
                  <button
                    type="button"
                    className="cal-nav-btn"
                    onClick={handlePrevMonth}
                    aria-label="Previous Month"
                    title="Previous Month"
                  >
                    ‹
                  </button>

                  <div className="cal-month-title">
                    {MONTH_NAMES[viewDate.month]} {viewDate.year}
                  </div>

                  <button
                    type="button"
                    className="cal-nav-btn"
                    onClick={handleNextMonth}
                    aria-label="Next Month"
                    title="Next Month"
                  >
                    ›
                  </button>
                </div>

                {/* Quick Navigation Action (Jump to Today if viewing different month) */}
                {!isCurrentMonthActive && (
                  <div className="cal-quick-actions">
                    <button
                      type="button"
                      className="cal-quick-btn"
                      onClick={handleJumpToday}
                    >
                      ← Jump to Current Month ({MONTH_SHORT[todayMonth]} {todayYear})
                    </button>
                  </div>
                )}

                {/* Weekday Labels (Sun - Sat) */}
                <div className="cal-weekdays-row">
                  {WEEKDAY_SHORT.map((w, idx) => (
                    <div key={w} className={`cal-weekday-cell ${idx === 0 ? 'sunday' : ''}`}>
                      {w}
                    </div>
                  ))}
                </div>

                {/* Calendar Days 7-Column Grid */}
                <div className="cal-days-grid">
                  {/* Leading empty cells before the 1st of the month */}
                  {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="cal-day-cell empty" />
                  ))}

                  {/* Day cells 1 to daysInMonth */}
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
                    const isToday =
                      viewDate.year === todayYear &&
                      viewDate.month === todayMonth &&
                      dayNum === todayDate;
                    const isPournami = eventsByDay.has(dayNum);
                    const isSelected = selectedDay === dayNum;

                    return (
                      <button
                        key={`cell-${dayNum}`}
                        type="button"
                        className={`cal-day-cell ${isToday ? 'is-today' : ''} ${isPournami ? 'is-pournami' : ''} ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleSelectDay(dayNum)}
                        title={
                          isPournami
                            ? `🌕 Pournami: ${eventsByDay.get(dayNum)?.name}`
                            : `${MONTH_NAMES[viewDate.month]} ${dayNum}, ${viewDate.year}`
                        }
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>

                {/* Calendar Legend */}
                <div className="cal-legend">
                  <div className="legend-item">
                    <span className="legend-dot pournami"></span>
                    <span>Pournami (🌕)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot selected"></span>
                    <span>Selected</span>
                  </div>
                  <div className="legend-item">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#D97706', display: 'inline-block' }}></span>
                    <span>Today</span>
                  </div>
                </div>

              </div>

              {/* Month Verified Pournami Summary Card */}
              <div className="month-summary-card">
                <div className="month-summary-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 2a7 7 0 1 0 7 7"></path>
                  </svg>
                  <span>Verified Pournami This Month ({monthEvents.length})</span>
                </div>

                {monthEvents.length > 0 ? (
                  monthEvents.map((ev) => (
                    <div key={ev.id} className="summary-event-item">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div className="summary-event-title">
                          {ev.name}
                        </div>
                        {isAuthorizedAdmin && (
                          <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                            <button
                              type="button"
                              className="btn-admin-card-edit"
                              style={{ padding: '0.15rem 0.45rem', fontSize: '0.7rem' }}
                              onClick={() => setEventModal({ open: true, item: ev })}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-admin-card-delete"
                              style={{ padding: '0.15rem 0.45rem', fontSize: '0.7rem' }}
                              onClick={() => handleDeleteEvent(ev)}
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="summary-event-meta">
                        <div>📅 {MONTH_NAMES[viewDate.month]} {ev.day}, {viewDate.year} ({ev.tamilMonth})</div>
                        <div style={{ color: '#EA580C', fontWeight: 600, marginTop: '3px' }}>
                          ⏰ Tithi: {ev.tithiStart} – {ev.tithiEnd}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '0.84rem', color: '#78716C', padding: '0.5rem 0', lineHeight: '1.5' }}>
                    No official Pournami tithi falls in {MONTH_NAMES[viewDate.month]}. Regular daily circumambulation is observed with peaceful darshan.
                  </div>
                )}
              </div>

              {/* Essential Pilgrim Etiquette Side Card */}
              <div className="pilgrim-etiquette-card">
                <h4>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                  Essential Girivalam Rules
                </h4>

                <div className="etiquette-list">
                  <div className="etiquette-item">
                    <span className="etiquette-num">1</span>
                    <div>
                      <strong>Clockwise (Pradakshina):</strong> Always keep holy Mount Arunachala to your right side as you walk.
                    </div>
                  </div>
                  <div className="etiquette-item">
                    <span className="etiquette-num">2</span>
                    <div>
                      <strong>Barefoot & Silent:</strong> Tradition recommends walking without footwear in silent contemplation or reciting <em>Om Arunachala</em>.
                    </div>
                  </div>
                  <div className="etiquette-item">
                    <span className="etiquette-num">3</span>
                    <div>
                      <strong>14 km Circuit:</strong> Offer worship at all 8 sacred directional Ashta Lingam shrines along the pathway.
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1.15rem', paddingTop: '0.85rem', borderTop: '1px solid #E5E7EB' }}>
                  <button
                    type="button"
                    className="btn-card-pournami"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={onOpenPournamiModal}
                  >
                    Reserve Stay for Girivalam
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* ====================================================================
          ADMIN EVENT MODAL (Only opened when authorized admin edits/adds)
          ==================================================================== */}
      {isAuthorizedAdmin && eventModal.open && (
        <CalendarEventModal
          item={eventModal.item}
          onClose={() => setEventModal({ open: false, item: null })}
          onSave={handleSaveEvent}
        />
      )}

      {/* Admin Notification Toast */}
      {toastMessage && (
        <div className={`calendar-toast ${toastMessage.isError ? 'error' : ''}`}>
          <span>{toastMessage.isError ? '⚠️' : '✓'}</span>
          <span>{toastMessage.text}</span>
        </div>
      )}

    </section>
  );
};

/* ==========================================================================
   SUB-COMPONENT: Calendar Event Form Modal for Authorized Admins
   ========================================================================== */
interface CalendarEventModalProps {
  item: PournamiDate | null;
  onClose: () => void;
  onSave: (event: Omit<PournamiDate, 'id'>) => Promise<void>;
}

function CalendarEventModal({ item, onClose, onSave }: CalendarEventModalProps) {
  const [name, setName] = useState(item?.name || '');
  const [month, setMonth] = useState(item?.month || 'Nov');
  const [day, setDay] = useState(item?.day || '23');
  const [tamilMonth, setTamilMonth] = useState(item?.tamilMonth || '');
  const [tithiStart, setTithiStart] = useState(item?.tithiStart || '');
  const [tithiEnd, setTithiEnd] = useState(item?.tithiEnd || '');
  const [isFeatured, setIsFeatured] = useState(item?.isFeatured || false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !month.trim() || !day.trim()) return;
    setIsSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        month: month.trim(),
        day: day.trim(),
        tamilMonth: tamilMonth.trim(),
        tithiStart: tithiStart.trim(),
        tithiEnd: tithiEnd.trim(),
        isFeatured
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="calendar-modal-overlay" onClick={onClose}>
      <div className="calendar-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="calendar-modal-header">
          <h3 className="calendar-modal-title">
            {item && item.id ? 'Edit Pournami Schedule' : 'Add New Pournami Event'}
          </h3>
          <button type="button" className="calendar-modal-close" onClick={onClose} aria-label="Close modal">✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="calendar-modal-body">
            <div className="calendar-form-group">
              <label>Occasion / Pournami Name *</label>
              <input
                type="text"
                className="calendar-form-input"
                required
                placeholder="e.g. Karthigai Deepam Pournami"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="calendar-form-grid">
              <div className="calendar-form-group">
                <label>Month (3 letters) *</label>
                <select
                  className="calendar-form-input"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                >
                  {MONTH_SHORT.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="calendar-form-group">
                <label>Day of Month (1-31) *</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  className="calendar-form-input"
                  required
                  placeholder="e.g. 23"
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                />
              </div>
            </div>

            <div className="calendar-form-group">
              <label>Tamil Lunar Month / Spiritual Context</label>
              <input
                type="text"
                className="calendar-form-input"
                placeholder="e.g. Karthigai Month / Maha Deepam"
                value={tamilMonth}
                onChange={(e) => setTamilMonth(e.target.value)}
              />
            </div>

            <div className="calendar-form-grid">
              <div className="calendar-form-group">
                <label>Tithi Begins *</label>
                <input
                  type="text"
                  className="calendar-form-input"
                  required
                  placeholder="e.g. Nov 23 at 08:15 AM"
                  value={tithiStart}
                  onChange={(e) => setTithiStart(e.target.value)}
                />
              </div>
              <div className="calendar-form-group">
                <label>Tithi Ends *</label>
                <input
                  type="text"
                  className="calendar-form-input"
                  required
                  placeholder="e.g. Nov 24 at 09:40 AM"
                  value={tithiEnd}
                  onChange={(e) => setTithiEnd(e.target.value)}
                />
              </div>
            </div>

            <div className="calendar-form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Feature as Major Annual Festival (e.g. Karthigai Deepam, Chitra Pournami)</span>
              </label>
            </div>
          </div>

          <div className="calendar-modal-footer">
            <button
              type="button"
              className="btn-cal-modal-cancel"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-cal-modal-save"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving to Firestore...' : (item && item.id ? 'Save Schedule' : 'Add Event')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
