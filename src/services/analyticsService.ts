/**
 * ============================================================================
 * Click Tracking & Analytics Service for TVM Yatri
 * ============================================================================
 * Handles Google Analytics 4 integration, optional Microsoft Clarity script,
 * custom event emission (call_click, whatsapp_click, book_click, page_view),
 * and Firestore/localStorage persistence for administrative reporting.
 * ============================================================================
 */

import { logClickToFirestore, getFirestoreClicks, incrementListingStats } from './firebaseService';
import { getEnv, isDev } from '../utils/envUtils';
import { trackEvent } from '../lib/analytics';
export { trackEvent };
import type { 
  ClickEventType, 
  ListingType, 
  ClickRecord, 
  ListingClickStats, 
  ClickMetricCounts 
} from '../types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

const LOCAL_CLICKS_STORAGE_KEY = 'tvm_yatri_clicks_cache_v1';
let isAnalyticsInitialized = false;
let lastTrackedPath = '';
let lastTrackedTime = 0;

/**
 * Low-level dispatcher to send events to Google Analytics 4
 * with dev-only console logging.
 */
export function sendGAEvent(eventName: string, eventParams?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname.startsWith('/admin')) return;

  try {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }

    // Call window.gtag directly
    window.gtag('event', eventName, eventParams);

    // Dev-only console log
    if (isDev) {
      console.log(`[GA4] Event sent: ${eventName}`, eventParams);
    }
  } catch (err) {
    if (isDev) {
      console.error(`[GA4] Error sending event "${eventName}":`, err);
    }
  }
}

/**
 * Initializes Google Analytics 4 and optionally Microsoft Clarity.
 * Guaranteed to execute strictly once on app start.
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined') return;
  if (isAnalyticsInitialized) return; // Prevent loading twice

  const gaId = (getEnv('VITE_GA_ID') || getEnv('VITE_FIREBASE_MEASUREMENT_ID') || '').trim();
  const clarityId = (getEnv('VITE_CLARITY_ID') || '').trim();

  // 1. Initialize Google Analytics 4
  if (gaId && gaId !== '' && gaId !== 'G-PLACEHOLDER123') {
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }

    window.gtag('js', new Date());
    // Disable automatic page_view in config so the React SPA can manage page_views on route change
    window.gtag('config', gaId, {
      send_page_view: false
    });

    // Check DOM to guarantee script is never loaded twice
    const existingScript = document.getElementById('ga4-script-tag') || 
      document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${gaId}"]`);

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'ga4-script-tag';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    }

    if (isDev) {
      console.log('[GA4] Initialized gtag.js once with Measurement ID:', gaId);
    }
  } else if (isDev) {
    console.warn('[GA4] No valid VITE_GA_ID found in environment (currently set to:', gaId, ')');
  }

  // 2. Initialize Microsoft Clarity (Optional)
  if (clarityId && clarityId !== '') {
    if (!document.getElementById('clarity-script-tag')) {
      const w = window as unknown as Record<string, unknown>;
      const clarityFn = function () {
        // eslint-disable-next-line prefer-rest-params
        const q = (clarityFn as unknown as { q: unknown[] }).q || [];
        // eslint-disable-next-line prefer-rest-params
        q.push(arguments);
        (clarityFn as unknown as { q: unknown[] }).q = q;
      };
      w.clarity = w.clarity || clarityFn;

      const script = document.createElement('script');
      script.id = 'clarity-script-tag';
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
      document.head.appendChild(script);
    }
  }

  isAnalyticsInitialized = true;
}

/**
 * Sends a page_view event on route / page changes in this React SPA.
 * Includes a guard to keep the last tracked path and timestamp,
 * skipping if the same page_path was already sent within the last 1 second.
 */
export function trackPageView(page_path?: string, page_title?: string): void {
  if (typeof window === 'undefined') return;

  const path = page_path || (window.location.pathname + window.location.search) || '/';
  if (path.startsWith('/admin') || window.location.pathname.startsWith('/admin')) {
    return;
  }

  const title = page_title || document.title || 'TVM Yatri';
  const now = Date.now();

  // Guard: skip if the same page_path was already sent within the last 1 second
  if (lastTrackedPath === path && (now - lastTrackedTime) < 1000) {
    return;
  }

  lastTrackedPath = path;
  lastTrackedTime = now;

  sendGAEvent('page_view', {
    page_path: path,
    page_title: title,
    page_location: window.location.origin + path
  });
}

/**
 * Dispatches click events to GA4 and records them in the backend database.
 * GA4 event is fired first and will always succeed even if Firestore fails.
 */
export async function trackClick(params: {
  listing_id: string;
  listing_name: string;
  listing_type: ListingType;
  event_type: ClickEventType;
  property_slug?: string;
  zone?: string;
  category?: string;
}): Promise<void> {
  const now = new Date();
  const timestamp = now.toISOString();
  const timestamp_ms = now.getTime();

  // 1. Dispatch through standard trackEvent (GA4 + clickEvents collection)
  trackEvent(params.event_type, {
    property_id: params.listing_id,
    property_name: params.listing_name,
    property_slug: params.property_slug,
    zone: params.zone,
    category: params.category || params.listing_type,
    source_page: typeof window !== 'undefined' ? window.location.pathname : '/'
  });

  // 2. Save locally in localStorage as an instant offline-resilient cache
  try {
    const cachedStr = localStorage.getItem(LOCAL_CLICKS_STORAGE_KEY);
    const cached: ClickRecord[] = cachedStr ? JSON.parse(cachedStr) : [];
    cached.unshift({
      listing_id: params.listing_id,
      listing_name: params.listing_name,
      listing_type: params.listing_type,
      event_type: params.event_type,
      timestamp,
      timestamp_ms
    });
    // Keep most recent 500 clicks locally
    if (cached.length > 500) {
      cached.length = 500;
    }
    localStorage.setItem(LOCAL_CLICKS_STORAGE_KEY, JSON.stringify(cached));
  } catch (err) {
    if (isDev) {
      console.warn('Local click cache write notice:', err);
    }
  }

  // 3. Persist to Firestore backend collection: 'clicks'
  // Wrapped in its own try/catch so database errors NEVER affect GA4 or UI behavior
  try {
    await logClickToFirestore({
      listing_id: params.listing_id,
      listing_name: params.listing_name,
      listing_type: params.listing_type,
      event_type: params.event_type,
      timestamp,
      timestamp_ms
    });
  } catch (err) {
    if (isDev) {
      console.warn('Firestore click log notice (GA4 event was already dispatched):', err);
    }
  }

  // 4. Increment listingStats aggregated counter in Firestore
  if (params.event_type === 'call_click' || params.event_type === 'whatsapp_click') {
    incrementListingStats(params.listing_id, params.event_type).catch(() => {});
  }
}

/**
 * Alias for trackClick for backward compatibility
 */
export const trackClickEvent = trackClick;

/**
 * Loads all click records from Firestore and local storage, deduplicating them.
 */
export async function loadAllClicks(): Promise<ClickRecord[]> {
  let remoteClicks: ClickRecord[] = [];
  try {
    remoteClicks = await getFirestoreClicks();
  } catch (e) {
    console.warn('Remote clicks load notice:', e);
  }

  let localClicks: ClickRecord[] = [];
  try {
    const raw = localStorage.getItem(LOCAL_CLICKS_STORAGE_KEY);
    if (raw) {
      localClicks = JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Local clicks parse notice:', e);
  }

  // Deduplicate and combine (matching on listing_id, event_type, and timestamp within 1 second)
  const combinedMap = new Map<string, ClickRecord>();

  [...remoteClicks, ...localClicks].forEach((c) => {
    const key = `${c.listing_id}_${c.event_type}_${c.timestamp.substring(0, 19)}`;
    if (!combinedMap.has(key)) {
      combinedMap.set(key, c);
    }
  });

  return Array.from(combinedMap.values()).sort((a, b) => {
    const timeA = a.timestamp_ms || new Date(a.timestamp).getTime();
    const timeB = b.timestamp_ms || new Date(b.timestamp).getTime();
    return timeB - timeA;
  });
}

function emptyMetrics(): ClickMetricCounts {
  return { call: 0, whatsapp: 0, book: 0, total: 0 };
}

function incrementMetric(metric: ClickMetricCounts, eventType: ClickEventType) {
  if (eventType === 'call_click') metric.call++;
  else if (eventType === 'whatsapp_click') metric.whatsapp++;
  else if (eventType === 'book_click') metric.book++;
  metric.total++;
}

/**
 * Aggregates clicks per listing across:
 * - Today (current calendar day)
 * - Last 7 Days
 * - Last 30 Days
 * - All Time
 */
export async function getAggregatedClickStats(): Promise<ListingClickStats[]> {
  const clicks = await loadAllClicks();
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const SEVEN_DAYS_MS = 7 * ONE_DAY_MS;
  const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

  // Calendar today start in local time
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayStartMs = todayStart.getTime();

  const statsMap = new Map<string, ListingClickStats>();

  clicks.forEach((c) => {
    const cTime = c.timestamp_ms || new Date(c.timestamp).getTime();
    const isToday = cTime >= todayStartMs || (now - cTime < ONE_DAY_MS);
    const is7Days = (now - cTime) <= SEVEN_DAYS_MS;
    const is30Days = (now - cTime) <= THIRTY_DAYS_MS;

    if (!statsMap.has(c.listing_id)) {
      statsMap.set(c.listing_id, {
        listing_id: c.listing_id,
        listing_name: c.listing_name,
        listing_type: c.listing_type,
        today: emptyMetrics(),
        last7Days: emptyMetrics(),
        last30Days: emptyMetrics(),
        allTime: emptyMetrics()
      });
    }

    const stat = statsMap.get(c.listing_id)!;

    if (isToday) {
      incrementMetric(stat.today, c.event_type);
    }
    if (is7Days) {
      incrementMetric(stat.last7Days, c.event_type);
    }
    if (is30Days) {
      incrementMetric(stat.last30Days, c.event_type);
    }
    incrementMetric(stat.allTime, c.event_type);
  });

  return Array.from(statsMap.values()).sort((a, b) => b.last30Days.total - a.last30Days.total);
}
