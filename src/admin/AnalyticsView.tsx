import React, { useState, useMemo, useEffect } from 'react';
import type { ListingItem, CabRoute } from '../types';
import type { ClickEventDoc } from './AdminDashboard';
import { getZoneLabel } from '../utils/categoryUtils';

interface AnalyticsViewProps {
  listings: ListingItem[];
  cabs: CabRoute[];
  clickEvents: ClickEventDoc[];
  isLoading: boolean;
  dateRange: 'today' | '7days' | '30days';
  onDateRangeChange: (range: 'today' | '7days' | '30days') => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  listings,
  cabs,
  clickEvents,
  isLoading,
  dateRange,
  onDateRangeChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<'name' | 'views' | 'calls' | 'whatsapp' | 'book' | 'directions' | 'total'>('total');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const now = Date.now();

  // Helper to extract timestamp in ms from document
  const getDocTimestamp = (doc: ClickEventDoc): number => {
    if (!doc.createdAt) return 0;
    if (typeof doc.createdAt.toMillis === 'function') return doc.createdAt.toMillis();
    if (doc.createdAt.seconds) return doc.createdAt.seconds * 1000;
    if (doc.createdAt instanceof Date) return doc.createdAt.getTime();
    if (typeof doc.createdAt === 'string' || typeof doc.createdAt === 'number') {
      const parsed = new Date(doc.createdAt).getTime();
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  };

  // 1. Filter events based on selected date range
  const filteredEvents = useMemo(() => {
    const cutoffTime = dateRange === 'today'
      ? new Date().setHours(0, 0, 0, 0)
      : dateRange === '7days'
      ? now - (7 * 24 * 60 * 60 * 1000)
      : now - (30 * 24 * 60 * 60 * 1000);

    return clickEvents.filter(ev => {
      const ts = getDocTimestamp(ev);
      if (!ts) return true; // Include pending server timestamps
      return ts >= cutoffTime;
    });
  }, [clickEvents, dateRange, now]);

  // 2. Events in the last 30 minutes for "Live Now" strip
  const liveNowEvents = useMemo(() => {
    const thirtyMinCutoff = now - (30 * 60 * 1000);
    return clickEvents.filter(ev => {
      const ts = getDocTimestamp(ev);
      return !ts || ts >= thirtyMinCutoff;
    });
  }, [clickEvents, now]);

  const formatRelativeTime = (ts: number): string => {
    if (!ts) return 'Just now';
    const diffSec = Math.max(0, Math.floor((now - ts) / 1000));
    if (diffSec < 45) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHour = Math.floor(diffMin / 60);
    return `${diffHour}h ago`;
  };

  const getEventBadge = (type: string) => {
    switch (type) {
      case 'call_click': return { label: 'Call', color: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE', icon: '📞' };
      case 'whatsapp_click': return { label: 'WhatsApp', color: '#15803D', bg: '#F0FDF4', border: '#BBF7D0', icon: '💬' };
      case 'book_click': return { label: 'Book', color: '#C2410C', bg: '#FFF7ED', border: '#FED7AA', icon: '📅' };
      case 'directions_click': return { label: 'Directions', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', icon: '📍' };
      case 'view_property': return { label: 'View', color: '#0369A1', bg: '#F0F9FF', border: '#BAE6FD', icon: '👁️' };
      default: return { label: type, color: '#475569', bg: '#F1F5F9', border: '#E2E8F0', icon: '⚡' };
    }
  };

  // 3. Overall Summary Counts
  const totalViews = filteredEvents.filter(e => e.type === 'view_property').length;
  const totalCalls = filteredEvents.filter(e => e.type === 'call_click').length;
  const totalWhatsapp = filteredEvents.filter(e => e.type === 'whatsapp_click').length;
  const totalBooks = filteredEvents.filter(e => e.type === 'book_click').length;
  const totalDirections = filteredEvents.filter(e => e.type === 'directions_click').length;

  const timeframeLabel = dateRange === 'today' ? 'Today' :
                         dateRange === '7days' ? 'Last 7 Days' : 'Last 30 Days';

  // 4. Aggregate Top Properties Map
  const propertyRows = useMemo(() => {
    const propMap = new Map<string, {
      id: string;
      name: string;
      zone: string;
      category: string;
      views: number;
      calls: number;
      whatsapp: number;
      book: number;
      directions: number;
      total: number;
    }>();

    // Initialize with active listings
    listings.filter(l => l.status === 'Active').forEach(l => {
      propMap.set(l.id, {
        id: l.id,
        name: l.name,
        zone: l.zones?.[0] || l.location || 'near-temple',
        category: l.category || 'Hotels',
        views: 0,
        calls: 0,
        whatsapp: 0,
        book: 0,
        directions: 0,
        total: 0
      });
    });

    // Initialize cab routes
    cabs.filter(c => c.status !== 'Inactive').forEach(c => {
      if (!propMap.has(c.id)) {
        propMap.set(c.id, {
          id: c.id,
          name: c.title,
          zone: 'near-transit',
          category: 'Taxi / Cab Services',
          views: 0,
          calls: 0,
          whatsapp: 0,
          book: 0,
          directions: 0,
          total: 0
        });
      }
    });

    // Accumulate events
    filteredEvents.forEach(ev => {
      const pId = ev.propertyId || ev.propertyName || 'general';
      let entry = propMap.get(pId);
      if (!entry) {
        for (const item of propMap.values()) {
          if (item.name.toLowerCase() === ev.propertyName.toLowerCase()) {
            entry = item;
            break;
          }
        }
      }
      if (!entry) {
        entry = {
          id: pId,
          name: ev.propertyName || pId,
          zone: ev.zone || 'near-temple',
          category: ev.category || 'Hotels',
          views: 0,
          calls: 0,
          whatsapp: 0,
          book: 0,
          directions: 0,
          total: 0
        };
        propMap.set(pId, entry);
      }

      if (ev.type === 'view_property') entry.views++;
      else if (ev.type === 'call_click') { entry.calls++; entry.total++; }
      else if (ev.type === 'whatsapp_click') { entry.whatsapp++; entry.total++; }
      else if (ev.type === 'book_click') { entry.book++; entry.total++; }
      else if (ev.type === 'directions_click') { entry.directions++; entry.total++; }
    });

    const rows = Array.from(propMap.values()).filter(p => {
      const q = searchTerm.toLowerCase().trim();
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.zone.toLowerCase().includes(q);
    });

    rows.sort((a, b) => {
      let valA: string | number = a.total;
      let valB: string | number = b.total;
      if (sortColumn === 'name') {
        valA = a.name.toLowerCase();
        valB = b.name.toLowerCase();
        return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      if (sortColumn === 'views') { valA = a.views; valB = b.views; }
      else if (sortColumn === 'calls') { valA = a.calls; valB = b.calls; }
      else if (sortColumn === 'whatsapp') { valA = a.whatsapp; valB = b.whatsapp; }
      else if (sortColumn === 'book') { valA = a.book; valB = b.book; }
      else if (sortColumn === 'directions') { valA = a.directions; valB = b.directions; }
      else { valA = a.total; valB = b.total; }

      return sortOrder === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });

    return rows;
  }, [listings, cabs, filteredEvents, searchTerm, sortColumn, sortOrder]);

  const handleSort = (col: typeof sortColumn) => {
    if (sortColumn === col) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(col);
      setSortOrder('desc');
    }
  };

  const exportCSV = () => {
    const headers = ['Property ID', 'Property Name', 'Zone', 'Category', 'Views', 'Call Clicks', 'WhatsApp Clicks', 'Book Clicks', 'Directions Clicks', 'Total Actions'];
    const rows = [
      headers.join(','),
      ...propertyRows.map(r => [
        `"${r.id.replace(/"/g, '""')}"`,
        `"${r.name.replace(/"/g, '""')}"`,
        `"${(getZoneLabel(r.zone) || r.zone).replace(/"/g, '""')}"`,
        `"${r.category.replace(/"/g, '""')}"`,
        r.views,
        r.calls,
        r.whatsapp,
        r.book,
        r.directions,
        r.total
      ].join(','))
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tvm-yatri-analytics-${dateRange}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // 5. Zone & Category Breakdowns
  const { zoneCounts, categoryCounts, maxZoneCount, maxCategoryCount } = useMemo(() => {
    const zCounts: Record<string, number> = {
      'near-temple': 0,
      'near-ramanasramam': 0,
      'girivalam-road': 0,
      'near-transit': 0,
      'other': 0
    };
    const cCounts: Record<string, number> = {
      'Hotels': 0,
      'Lodges': 0,
      'Homestays': 0,
      'Restaurants': 0,
      'Tourist Places': 0,
      'Taxi / Cab Services': 0
    };

    filteredEvents.forEach(ev => {
      const z = (ev.zone || '').toLowerCase();
      if (z.includes('temple')) zCounts['near-temple']++;
      else if (z.includes('ramana') || z.includes('ashram')) zCounts['near-ramanasramam']++;
      else if (z.includes('girivalam')) zCounts['girivalam-road']++;
      else if (z.includes('transit') || z.includes('bus') || z.includes('railway')) zCounts['near-transit']++;
      else zCounts['other']++;

      const cat = ev.category || 'Hotels';
      if (cCounts[cat] !== undefined) {
        cCounts[cat]++;
      } else {
        cCounts['Hotels']++;
      }
    });

    return {
      zoneCounts: zCounts,
      categoryCounts: cCounts,
      maxZoneCount: Math.max(...Object.values(zCounts), 1),
      maxCategoryCount: Math.max(...Object.values(cCounts), 1)
    };
  }, [filteredEvents]);

  // 6. Daily Trend Data
  const { trendDays, maxTrendCount } = useMemo(() => {
    const numDays = dateRange === 'today' ? 1 : dateRange === '7days' ? 7 : 30;
    const days = Array.from({ length: numDays }, (_, i) => {
      const d = new Date(now - (numDays - 1 - i) * 86400000);
      const dateKey = d.toISOString().slice(0, 10);
      const label = dateRange === 'today' ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
      const dayStart = new Date(d).setHours(0, 0, 0, 0);
      const dayEnd = new Date(d).setHours(23, 59, 59, 999);
      const count = filteredEvents.filter(e => {
        const ts = getDocTimestamp(e);
        return ts >= dayStart && ts <= dayEnd;
      }).length;
      return { label, count, dateKey };
    });

    return {
      trendDays: days,
      maxTrendCount: Math.max(...days.map(t => t.count), 1)
    };
  }, [dateRange, filteredEvents, now]);

  // 7. Device Breakdown per UNIQUE SESSION / visitor (using device type of first event in selected range)
  const deviceBreakdown = useMemo(() => {
    const visitorFirstEvent = new Map<string, { ts: number; device: 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown' }>();

    const normalizeDevice = (raw?: string): 'Desktop' | 'Mobile' | 'Tablet' | 'Unknown' => {
      const val = (raw || '').trim().toLowerCase();
      if (val === 'mobile') return 'Mobile';
      if (val === 'tablet') return 'Tablet';
      if (val === 'desktop') return 'Desktop';
      return 'Unknown';
    };

    filteredEvents.forEach((ev, idx) => {
      const visitorKey = (ev.sessionId || '').trim() || `anon_${ev.id || idx}`;
      const ts = getDocTimestamp(ev);
      const device = normalizeDevice(ev.deviceType);
      const existing = visitorFirstEvent.get(visitorKey);

      // Keep the earliest event in the selected range for this unique visitor
      if (!existing || (ts > 0 && (existing.ts === 0 || ts < existing.ts))) {
        visitorFirstEvent.set(visitorKey, { ts, device });
      }
    });

    let desktop = 0;
    let mobile = 0;
    let tablet = 0;
    let unknown = 0;

    visitorFirstEvent.forEach(({ device }) => {
      if (device === 'Desktop') desktop++;
      else if (device === 'Mobile') mobile++;
      else if (device === 'Tablet') tablet++;
      else unknown++;
    });

    const totalVisitors = visitorFirstEvent.size;
    const segments = [
      { key: 'Desktop', label: 'Desktop', count: desktop, color: '#3B82F6' },
      { key: 'Mobile', label: 'Mobile', count: mobile, color: '#EA580C' },
      { key: 'Tablet', label: 'Tablet', count: tablet, color: '#10B981' },
      ...(unknown > 0 ? [{ key: 'Unknown', label: 'Unknown', count: unknown, color: '#94A3B8' }] : [])
    ];

    return {
      totalVisitors,
      desktop,
      mobile,
      tablet,
      unknown,
      segments
    };
  }, [filteredEvents]);

  // 8. Donut draw-in (700ms ease-out) & center visitor count-up (500ms ease-out)
  const [donutProgress, setDonutProgress] = useState(0);
  const [animatedVisitorCount, setAnimatedVisitorCount] = useState(0);

  useEffect(() => {
    const target = deviceBreakdown.totalVisitors;
    if (target === 0) {
      setDonutProgress(0);
      setAnimatedVisitorCount(0);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (nowTs: number) => {
      const elapsed = nowTs - startTime;
      const tDonut = Math.min(1, elapsed / 700);
      const tCount = Math.min(1, elapsed / 500);

      // Cubic ease-out
      const easeDonut = 1 - Math.pow(1 - tDonut, 3);
      const easeCount = 1 - Math.pow(1 - tCount, 3);

      setDonutProgress(easeDonut);
      setAnimatedVisitorCount(Math.round(target * easeCount));

      if (tDonut < 1 || tCount < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [deviceBreakdown.totalVisitors, dateRange]);

  return (
    <div className="view-content-wrapper analytics-view-content">
      {/* Standardized Page Header */}
      <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="page-header-text">
          <h1 className="page-header-title" style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--admin-navy-900)', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span>Live Directory Analytics</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' }}>
              Real-time
            </span>
          </h1>
          <p className="page-header-subtitle" style={{ color: 'var(--admin-text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Real-time pilgrim engagement tracking across detail views, calls, WhatsApp messages, booking inquiries, and directions.
          </p>
        </div>

        {/* Date Filter & CSV Export Controls */}
        <div className="page-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ display: 'inline-flex', padding: '0.25rem', backgroundColor: '#F1F5F9', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => onDateRangeChange('today')}
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8125rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                backgroundColor: dateRange === 'today' ? '#FFFFFF' : 'transparent',
                color: dateRange === 'today' ? 'var(--admin-navy-900)' : '#64748B',
                boxShadow: dateRange === 'today' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => onDateRangeChange('7days')}
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8125rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                backgroundColor: dateRange === '7days' ? '#FFFFFF' : 'transparent',
                color: dateRange === '7days' ? 'var(--admin-navy-900)' : '#64748B',
                boxShadow: dateRange === '7days' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => onDateRangeChange('30days')}
              style={{
                padding: '0.45rem 0.95rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8125rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                backgroundColor: dateRange === '30days' ? '#FFFFFF' : 'transparent',
                color: dateRange === '30days' ? 'var(--admin-navy-900)' : '#64748B',
                boxShadow: dateRange === '30days' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
              }}
            >
              30 Days
            </button>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            className="btn-admin-action btn-admin-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 0.95rem', fontSize: '0.8125rem', fontWeight: 700 }}
            title="Export Top Properties CSV"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* "Live Now" Strip: Events in the last 30 minutes */}
      <div className="analytics-live-strip analytics-fade-rise">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          <span className="live-pulse-dot"></span>
          <strong style={{ color: '#166534', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Live Now</strong>
          <span style={{ color: '#4ADE80', fontSize: '0.85rem' }}>•</span>
          <span style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 600 }}>
            {liveNowEvents.length} events in last 30 mins
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflowX: 'auto', flexGrow: 1, padding: '0.15rem 0' }}>
          {liveNowEvents.length === 0 ? (
            <span style={{ fontSize: '0.8125rem', color: '#15803D', fontStyle: 'italic' }}>
              Waiting for new visitor activity... (live listener connected)
            </span>
          ) : (
            liveNowEvents.slice(0, 7).map(ev => {
              const badge = getEventBadge(ev.type);
              const rel = formatRelativeTime(getDocTimestamp(ev));
              return (
                <span key={ev.id} className="analytics-live-chip">
                  <span>{badge.icon}</span>
                  <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ev.propertyName}
                  </span>
                  <span style={{ fontSize: '0.725rem', color: '#65A30D' }}>({rel})</span>
                </span>
              );
            })
          )}
        </div>
      </div>

      {/* Summary KPI Cards (5 Metrics) */}
      <div className="metrics-grid" style={{ marginBottom: '1.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        {/* Total Views */}
        <div className="metric-card analytics-fade-rise" style={{ animationDelay: '50ms' }}>
          <div className="metric-info">
            <h4>Total Views</h4>
            <div className="metric-value">{totalViews}</div>
            <div className="metric-subtext">Property detail views ({timeframeLabel})</div>
          </div>
          <div className="metric-icon-box blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
          </div>
        </div>

        {/* Call Clicks */}
        <div className="metric-card analytics-fade-rise" style={{ animationDelay: '100ms' }}>
          <div className="metric-info">
            <h4>Call Clicks</h4>
            <div className="metric-value" style={{ color: '#1D4ED8' }}>{totalCalls}</div>
            <div className="metric-subtext">Direct phone calls dialed ({timeframeLabel})</div>
          </div>
          <div className="metric-icon-box blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
          </div>
        </div>

        {/* WhatsApp Clicks */}
        <div className="metric-card analytics-fade-rise" style={{ animationDelay: '150ms' }}>
          <div className="metric-info">
            <h4>WhatsApp Clicks</h4>
            <div className="metric-value" style={{ color: '#15803D' }}>{totalWhatsapp}</div>
            <div className="metric-subtext">WhatsApp chats opened ({timeframeLabel})</div>
          </div>
          <div className="metric-icon-box emerald">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
          </div>
        </div>

        {/* Book Clicks */}
        <div className="metric-card analytics-fade-rise" style={{ animationDelay: '200ms' }}>
          <div className="metric-info">
            <h4>Book Clicks</h4>
            <div className="metric-value" style={{ color: '#EA580C' }}>{totalBooks}</div>
            <div className="metric-subtext">Enquire / Book forms submitted ({timeframeLabel})</div>
          </div>
          <div className="metric-icon-box saffron">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
        </div>

        {/* Directions Clicks */}
        <div className="metric-card analytics-fade-rise" style={{ animationDelay: '250ms' }}>
          <div className="metric-info">
            <h4>Directions</h4>
            <div className="metric-value" style={{ color: '#7C3AED' }}>{totalDirections}</div>
            <div className="metric-subtext">Google Maps directions opened ({timeframeLabel})</div>
          </div>
          <div className="metric-icon-box purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
          </div>
        </div>
      </div>

      {/* Charts Grid: Clicks Per Day & Clicks by Zone/Category */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        
        {/* Chart 1: Clicks Per Day (SVG Line Chart) */}
        <div className="admin-table-card analytics-fade-rise" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--admin-navy-900)' }}>
              Clicks Per Day ({timeframeLabel})
            </h3>
            <span style={{ fontSize: '0.785rem', color: 'var(--admin-text-muted)' }}>
              Total: {filteredEvents.length} events
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--admin-text-muted)', fontSize: '0.9rem' }}>
              No clicks yet for this timeframe
            </div>
          ) : (
            <div style={{ width: '100%', height: '170px', position: 'relative', marginTop: 'auto' }}>
              <svg viewBox="0 0 600 150" style={{ width: '100%', height: '120px', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EA580C" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#EA580C" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid horizontal guidelines */}
                <line x1="0" y1="30" x2="600" y2="30" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="0" y1="75" x2="600" y2="75" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="0" y1="120" x2="600" y2="120" stroke="#E2E8F0" strokeWidth="1" />

                {(() => {
                  const stepX = trendDays.length > 1 ? 560 / (trendDays.length - 1) : 280;
                  const pts = trendDays.map((t, idx) => {
                    const x = 20 + idx * stepX;
                    const y = 120 - (t.count / maxTrendCount) * 95;
                    return { x, y, ...t };
                  });

                  const pathD = pts.reduce((acc, p, idx) => {
                    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
                  }, '');

                  const areaD = pts.length > 0 ? `${pathD} L ${pts[pts.length - 1].x} 120 L ${pts[0].x} 120 Z` : '';

                  return (
                    <>
                      <path d={areaD} fill="url(#trendGrad)" />
                      <path d={pathD} fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      {pts.map((p, idx) => (
                        <g key={idx}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.5" />
                          {p.count > 0 && (
                            <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#EA580C">
                              {p.count}
                            </text>
                          )}
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>

              {/* Labels row at bottom */}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid #E2E8F0', fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>
                {trendDays.map((t, idx) => (
                  <span key={idx} style={{ textAlign: 'center', flex: 1 }}>
                    {t.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chart 2: Clicks by Zone & Category (Bar Charts) */}
        <div className="admin-table-card analytics-fade-rise" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--admin-navy-900)' }}>
              Clicks by Zone & Category
            </h3>
            <span style={{ fontSize: '0.785rem', color: 'var(--admin-text-muted)' }}>
              Relative Distribution
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Zone Breakdown Bars */}
            <div>
              <div style={{ fontSize: '0.785rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                By Pilgrim Zone:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {[
                  { key: 'near-temple', label: 'Arunachaleswarar Temple', count: zoneCounts['near-temple'], color: '#EA580C' },
                  { key: 'near-ramanasramam', label: 'Sri Ramanasramam & Chengam Rd', count: zoneCounts['near-ramanasramam'], color: '#10B981' },
                  { key: 'girivalam-road', label: 'Girivalam Path & Ring Rd', count: zoneCounts['girivalam-road'], color: '#3B82F6' },
                  { key: 'near-transit', label: 'Bus Stand & Railway Station', count: zoneCounts['near-transit'], color: '#8B5CF6' }
                ].map(z => {
                  const pct = Math.round((z.count / maxZoneCount) * 100);
                  return (
                    <div key={z.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.785rem', marginBottom: '0.15rem' }}>
                        <span style={{ color: '#1E293B', fontWeight: 600 }}>{z.label}</span>
                        <strong style={{ color: z.color }}>{z.count}</strong>
                      </div>
                      <div style={{ height: '7px', backgroundColor: '#F1F5F9', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div 
                          className="analytics-bar-animated"
                          style={{ 
                            height: '100%', 
                            width: `${pct}%`, 
                            ['--target-width' as any]: `${pct}%`,
                            backgroundColor: z.color,
                            borderRadius: '9999px'
                          }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Breakdown Bars */}
            <div>
              <div style={{ fontSize: '0.785rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                By Category:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {[
                  { key: 'Hotels', label: 'Hotels & Heritage', count: categoryCounts['Hotels'], color: '#0369A1' },
                  { key: 'Lodges', label: 'Pilgrim Lodges', count: categoryCounts['Lodges'], color: '#D97706' },
                  { key: 'Homestays', label: 'Homestays & Ashrams', count: categoryCounts['Homestays'], color: '#059669' },
                  { key: 'Taxi / Cab Services', label: 'Taxis & Outstation Cabs', count: categoryCounts['Taxi / Cab Services'], color: '#7C3AED' }
                ].map(c => {
                  const pct = Math.round((c.count / maxCategoryCount) * 100);
                  return (
                    <div key={c.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.785rem', marginBottom: '0.15rem' }}>
                        <span style={{ color: '#1E293B', fontWeight: 600 }}>{c.label}</span>
                        <strong style={{ color: c.color }}>{c.count}</strong>
                      </div>
                      <div style={{ height: '7px', backgroundColor: '#F1F5F9', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div 
                          className="analytics-bar-animated"
                          style={{ 
                            height: '100%', 
                            width: `${pct}%`, 
                            ['--target-width' as any]: `${pct}%`,
                            backgroundColor: c.color,
                            borderRadius: '9999px'
                          }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Chart 3: Device Breakdown (Unique Visitors Donut) */}
        <div className="admin-table-card analytics-fade-rise" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--admin-navy-900)' }}>
              Device Breakdown
            </h3>
            <span style={{ fontSize: '0.785rem', color: 'var(--admin-text-muted)' }}>
              Unique Visitors ({timeframeLabel})
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '1.25rem', flexWrap: 'wrap', marginTop: 'auto', marginBottom: 'auto' }}>
            {/* Donut SVG */}
            <div style={{ position: 'relative', width: '160px', height: '160px', flexShrink: 0 }}>
              <svg viewBox="0 0 160 160" style={{ width: '160px', height: '160px', display: 'block' }}>
                {deviceBreakdown.totalVisitors === 0 ? (
                  <circle
                    cx="80"
                    cy="80"
                    r="58"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="20"
                  />
                ) : (
                  <g transform="rotate(-90 80 80)">
                    <circle
                      cx="80"
                      cy="80"
                      r="58"
                      fill="none"
                      stroke="#F1F5F9"
                      strokeWidth="20"
                    />
                    {(() => {
                      const radius = 58;
                      const circumference = 2 * Math.PI * radius;
                      let cumulativeFrac = 0;

                      return deviceBreakdown.segments.map((seg) => {
                        if (seg.count <= 0) return null;
                        const segFrac = seg.count / deviceBreakdown.totalVisitors;
                        const segStart = cumulativeFrac;
                        cumulativeFrac += segFrac;

                        const visibleFrac = Math.max(0, Math.min(segFrac, donutProgress - segStart));
                        if (visibleFrac <= 0) return null;

                        const dashLength = visibleFrac * circumference;
                        const dashOffset = -segStart * circumference;

                        return (
                          <circle
                            key={seg.key}
                            cx="80"
                            cy="80"
                            r={radius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="20"
                            strokeLinecap="butt"
                            strokeDasharray={`${dashLength} ${circumference}`}
                            strokeDashoffset={dashOffset}
                          />
                        );
                      });
                    })()}
                  </g>
                )}
              </svg>

              {/* Center Total Label */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  textAlign: 'center',
                }}
              >
                {deviceBreakdown.totalVisitors === 0 ? (
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#64748B' }}>
                    No data yet
                  </span>
                ) : (
                  <>
                    <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--admin-navy-900)', lineHeight: 1.1 }}>
                      {animatedVisitorCount}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginTop: '0.15rem' }}>
                      Visitors
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Legend Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', minWidth: '155px', flex: '1 1 155px' }}>
              {deviceBreakdown.segments.map((seg) => {
                const pct = deviceBreakdown.totalVisitors > 0
                  ? Math.round((seg.count / deviceBreakdown.totalVisitors) * 100)
                  : 0;
                return (
                  <div
                    key={seg.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      fontSize: '0.84rem',
                      padding: '0.35rem 0.5rem',
                      borderRadius: '6px',
                      backgroundColor: '#F8FAFC',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#1E293B', fontWeight: 600 }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: seg.color, flexShrink: 0 }} />
                      {seg.label}
                    </span>
                    <strong style={{ color: 'var(--admin-navy-900)', fontWeight: 700 }}>
                      {seg.count} ({pct}%)
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Top Properties Table Card */}
      <div className="admin-table-card analytics-fade-rise">
        <div className="admin-filters-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <input 
              type="text" 
              className="admin-form-input" 
              placeholder="Search property by name, ID or zone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '280px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.8125rem', color: '#15803D', backgroundColor: '#F0FDF4', padding: '0.3rem 0.75rem', borderRadius: '6px', border: '1px solid #BBF7D0', fontWeight: 600 }}>
              💡 Tip: Export CSV sends monthly counts to hotel partners
            </span>
            <div className="table-item-count" style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)' }}>
              Showing {propertyRows.length} Properties
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                  Property Name {sortColumn === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th>Zone / Category</th>
                <th onClick={() => handleSort('views')} style={{ textAlign: 'center', cursor: 'pointer' }}>
                  👁️ Views {sortColumn === 'views' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('calls')} style={{ textAlign: 'center', cursor: 'pointer' }}>
                  📞 Calls {sortColumn === 'calls' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('whatsapp')} style={{ textAlign: 'center', cursor: 'pointer' }}>
                  💬 WhatsApp {sortColumn === 'whatsapp' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('book')} style={{ textAlign: 'center', cursor: 'pointer' }}>
                  📅 Book {sortColumn === 'book' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('directions')} style={{ textAlign: 'center', cursor: 'pointer' }}>
                  📍 Directions {sortColumn === 'directions' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th onClick={() => handleSort('total')} style={{ textAlign: 'center', cursor: 'pointer' }}>
                  📊 Total Actions {sortColumn === 'total' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--admin-text-muted)' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                      <span className="live-pulse-dot"></span>
                      Loading real-time analytics data...
                    </div>
                  </td>
                </tr>
              ) : propertyRows.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
                    <div style={{ maxWidth: '360px', margin: '0 auto' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
                      <h4 style={{ fontWeight: 700, color: 'var(--admin-navy-900)', marginBottom: '0.25rem' }}>No clicks yet</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--admin-text-muted)', lineHeight: 1.5 }}>
                        No visitor clicks recorded for the selected timeframe. Live clickEvents from public visits will appear here automatically.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                propertyRows.map(row => (
                  <tr key={row.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--admin-navy-900)' }}>
                        {row.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                        ID: {row.id}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                        {getZoneLabel(row.zone) || row.zone}
                      </div>
                      <div style={{ fontSize: '0.725rem', color: '#64748B' }}>
                        {row.category}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: row.views > 0 ? 800 : 500, color: row.views > 0 ? '#0369A1' : 'var(--admin-text-muted)' }}>
                      {row.views}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: row.calls > 0 ? 800 : 500, color: row.calls > 0 ? '#1D4ED8' : 'var(--admin-text-muted)' }}>
                      {row.calls}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: row.whatsapp > 0 ? 800 : 500, color: row.whatsapp > 0 ? '#15803D' : 'var(--admin-text-muted)' }}>
                      {row.whatsapp}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: row.book > 0 ? 800 : 500, color: row.book > 0 ? '#C2410C' : 'var(--admin-text-muted)' }}>
                      {row.book}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: row.directions > 0 ? 800 : 500, color: row.directions > 0 ? '#7C3AED' : 'var(--admin-text-muted)' }}>
                      {row.directions}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '6px',
                        fontWeight: 800,
                        fontSize: '0.9rem',
                        backgroundColor: row.total > 0 ? '#FEF3C7' : '#F3F4F6',
                        color: row.total > 0 ? '#B45309' : '#64748B'
                      }}>
                        {row.total}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Note */}
      <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.8125rem', color: '#64748B', fontStyle: 'italic' }}>
        Counts exclude admin, bots and repeated clicks within 30 seconds. GA4 numbers may differ slightly.
      </div>
    </div>
  );
};
