/**
 * ============================================================================
 * TVM Yatri — Clean GA4 & Firestore Click Log Analytics Helper
 * ============================================================================
 * 1. Calls window.gtag only if loaded, never throws.
 * 2. Does nothing on /admin routes (login and dashboard).
 * 3. Never sends phone numbers, names, or private messages to GA4.
 * 4. Logs key conversion clicks to Firestore collection "clickEvents".
 * 5. Skips Firestore writes for admin users, automated bots, and duplicate
 *    clicks within 30 seconds for the same session + type + property.
 * ============================================================================
 */

import type React from 'react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { isDev } from '../utils/envUtils';
import { stripTrailingSlash } from './urls';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export interface AnalyticsEventParams {
  property_id?: string;
  property_name?: string;
  property_slug?: string;
  zone?: string;
  category?: string;
  source_page?: string;
  chip_name?: string;
  filter_name?: string;
  search_used?: string;
  search_term?: string;
  section_id?: string;
  [key: string]: unknown;
}

// Events that write an entry to Firestore collection "clickEvents"
export const FIRESTORE_CLICK_EVENTS = [
  'call_click',
  'whatsapp_click',
  'book_click',
  'directions_click',
  'view_property'
] as const;

export type FirestoreClickEventType = (typeof FIRESTORE_CLICK_EVENTS)[number];


/**
 * Retrieves or initializes an anonymous random session ID in sessionStorage.
 * Contains zero personal data.
 */
function getAnonymousSessionId(): string {
  if (typeof window === 'undefined') return 'server_session';
  try {
    let sid = sessionStorage.getItem('tvm_anon_session_id');
    if (!sid) {
      sid = `s_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      sessionStorage.setItem('tvm_anon_session_id', sid);
    }
    return sid;
  } catch {
    return `s_${Date.now()}_fallback`;
  }
}

/**
 * Detects common automated crawlers and headless browser instances.
 */
function isBot(): boolean {
  if (typeof window === 'undefined') return true;
  if (navigator.webdriver) return true;
  const userAgent = navigator.userAgent || '';
  const botPattern = /bot|crawler|spider|crawling|slurp|bingbot|googlebot|yandex|baiduspider|headless|phantomjs/i;
  return botPattern.test(userAgent);
}

/**
 * Checks whether the current session is an administrator.
 * - Always returns true on /admin routes (dashboard, login, forms).
 * - On public pages, does NOT suppress clicks just because auth.currentUser exists in the browser,
 *   so administrators testing hotel pages can see their clicks recorded.
 * - Respects explicit suppression flag in storage if set.
 */
function isAdminUser(): boolean {
  if (typeof window === 'undefined') return false;
  // Always skip analytics on /admin routes
  if (window.location.pathname.startsWith('/admin')) return true;
  try {
    if (sessionStorage.getItem('tvm_suppress_analytics') === 'true' || localStorage.getItem('tvm_suppress_analytics') === 'true') {
      return true;
    }
  } catch {
    // Ignore storage errors
  }
  return false;
}

/**
 * Detects device category once in the browser from viewport width:
 * < 768 => 'mobile', 768..1024 => 'tablet', > 1024 => 'desktop'.
 */
let cachedDeviceType: 'mobile' | 'tablet' | 'desktop' | null = null;

function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  if (cachedDeviceType) return cachedDeviceType;
  const width = window.innerWidth;
  if (width < 768) cachedDeviceType = 'mobile';
  else if (width <= 1024) cachedDeviceType = 'tablet';
  else cachedDeviceType = 'desktop';
  return cachedDeviceType;
}

/**
 * 30-second rate limiter per sessionId + type + propertyId.
 * Prevents rapid double-clicks from skewing click counts.
 */
function isThrottled(sessionId: string, type: string, propertyId: string): boolean {
  if (typeof window === 'undefined') return false;
  const key = `tvm_clk_th_${sessionId}_${type}_${propertyId || 'none'}`;
  try {
    const last = sessionStorage.getItem(key);
    const now = Date.now();
    if (last && now - Number(last) < 30000) {
      return true;
    }
    sessionStorage.setItem(key, now.toString());
    return false;
  } catch {
    return false;
  }
}

/**
 * Primary Analytics tracking function
 * PART A: GA4 Event Tracking
 * PART B: Firestore Click Logging
 */
export function trackEvent(name: string, params?: AnalyticsEventParams): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  if (isDev) {
    console.log(`[Analytics dev] trackEvent called: "${name}"`, params);
  }

  // Requirement 1 & 2: Do nothing on /admin pages
  if (window.location.pathname.startsWith('/admin')) {
    if (isDev) {
      console.log(`[Analytics dev] Skipped event "${name}": Currently on /admin route`);
    }
    return Promise.resolve();
  }

  const deviceType = getDeviceType();

  // Sanitize parameters for GA4: strictly avoid forwarding any private names, numbers or messages
  const sanitizedGA4Params: Record<string, unknown> = {
    device_type: deviceType,
  };

  if (params) {
    if (params.property_id) sanitizedGA4Params.property_id = String(params.property_id).slice(0, 100);
    if (params.property_name) sanitizedGA4Params.property_name = String(params.property_name).slice(0, 150);
    if (params.property_slug) sanitizedGA4Params.property_slug = String(params.property_slug).slice(0, 150);
    if (params.zone) sanitizedGA4Params.zone = String(params.zone).slice(0, 100);
    if (params.category) sanitizedGA4Params.category = String(params.category).slice(0, 100);
    sanitizedGA4Params.source_page = String(params.source_page || window.location.pathname).slice(0, 200);

    // filter_used (chip name)
    if (name === 'filter_used') {
      const chip = params.chip_name || params.filter_name || params.category || '';
      sanitizedGA4Params.chip_name = String(chip).slice(0, 50);
    }

    // search_used (search text, max 40 chars)
    if (name === 'search_used') {
      const query = params.search_term || params.search_used || '';
      sanitizedGA4Params.search_used = String(query).slice(0, 40);
    }

    if (params.section_id) {
      sanitizedGA4Params.section_id = String(params.section_id).slice(0, 50);
    }
  } else {
    sanitizedGA4Params.source_page = window.location.pathname.slice(0, 200);
  }

  // 1. Dispatch to Google Analytics 4 via window.gtag (calls gtag only if loaded, never throws)
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, sanitizedGA4Params);
    }
  } catch {
    // Fail silently
  }

  // 2. PART B: Firestore click log for clickEvents collection
  if (FIRESTORE_CLICK_EVENTS.includes(name as FirestoreClickEventType)) {
    // Check 1: Admin check
    if (isAdminUser()) {
      if (isDev) {
        console.warn(`[Analytics dev] Skipped Firestore write for "${name}": Admin check returned true`);
      }
      return Promise.resolve();
    }

    // Check 2: Bot check
    if (isBot()) {
      if (isDev) {
        console.warn(`[Analytics dev] Skipped Firestore write for "${name}": Bot detected (webdriver: ${navigator.webdriver})`);
      }
      return Promise.resolve();
    }

    const sessionId = getAnonymousSessionId();
    const propertyId = String(params?.property_id || '').slice(0, 100);

    // Check 3: 30-second dedupe
    if (isThrottled(sessionId, name, propertyId)) {
      if (isDev) {
        console.warn(`[Analytics dev] Skipped Firestore write for "${name}": 30s rate-limit throttled for session ${sessionId} and property ${propertyId}`);
      }
      return Promise.resolve();
    }

    if (isDev) {
      console.log(`[Analytics dev] Attempting Firestore write to "clickEvents" for "${name}"`, { sessionId, propertyId });
    }

    try {
      const docRef = doc(collection(db, 'clickEvents'));
      const clickDoc = {
        type: name,
        propertyId: propertyId,
        propertyName: String(params?.property_name || '').slice(0, 150),
        zone: String(params?.zone || '').slice(0, 100),
        category: String(params?.category || '').slice(0, 100),
        sourcePath: String(params?.source_page || window.location.pathname).slice(0, 200),
        sessionId: sessionId,
        deviceType,
        createdAt: serverTimestamp()
      };

      return setDoc(docRef, clickDoc)
        .then(() => {
          if (isDev) {
            console.log(`tracked ${name} ${propertyId}`);
          }
        })
        .catch((err: any) => {
          console.error(`[Analytics] Firestore "clickEvents" write failed (code: ${err?.code}):`, err?.message || err);
        });
    } catch (err: any) {
      console.error(`[Analytics] Unexpected error preparing clickEvents write:`, err);
      return Promise.resolve();
    }
  }

  return Promise.resolve();
}

/**
 * Waits up to `timeoutMs` (default 400ms) for the tracking write to finish before
 * following an external link (tel:, wa.me, Google Maps). Always opens the link
 * even if the write fails or times out.
 */
export async function trackAndFollowLink(
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string,
  target: '_blank' | '_self' | undefined,
  trackPromise: Promise<void>,
  timeoutMs = 400
): Promise<void> {
  if (!href) return;

  // Allow modifier clicks (Cmd/Ctrl/Shift/Middle click) to work natively
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }

  e.preventDefault();

  try {
    await Promise.race([
      trackPromise.catch(() => {}),
      new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  } catch {
    // Never block link navigation
  }

  if (target === '_blank') {
    const opened = window.open(href, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = href;
    }
  } else {
    window.location.href = href;
  }
}

/**
 * Tracks public page views for GA4.
 * Guaranteed to do nothing on /admin routes.
 */
let lastTrackedPath = '';
let lastTrackedTime = 0;

export function trackPageView(page_path?: string, page_title?: string): void {
  if (typeof window === 'undefined') return;

  const rawPath = page_path || (window.location.pathname + window.location.search) || '/';
  const [pathnamePart, searchPart] = rawPath.split('?');
  const cleanPathname = stripTrailingSlash(pathnamePart || '/');
  const path = searchPart ? `${cleanPathname}?${searchPart}` : cleanPathname;

  // Requirement 2: Do not send any analytics from /admin routes
  if (path.startsWith('/admin') || window.location.pathname.startsWith('/admin')) {
    return;
  }

  const now = Date.now();
  if (lastTrackedPath === path && (now - lastTrackedTime) < 1000) {
    return;
  }

  lastTrackedPath = path;
  lastTrackedTime = now;

  const title = page_title || document.title || 'TVM Yatri';

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: path,
        page_title: title,
        page_location: window.location.origin + path
      });
    }
  } catch {
    // Fail silently
  }
}
