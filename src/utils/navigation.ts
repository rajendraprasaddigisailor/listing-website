/**
 * Centralized Navigation Utilities for TVM Yatri
 * 
 * Handles hashless smooth-scrolling on the home page, and seamless cross-page
 * navigation from /stays/, /cabs/, and hub pages to home page sections using
 * sessionStorage ('scrollTarget') without adding any #hash fragments to URLs.
 */

/**
 * Scrolls smoothly to a target section on the current page while
 * strictly preserving the sticky header offset.
 */
export function scrollToSection(sectionId: string, smooth = true): void {
  if (typeof window === 'undefined') return;

  if (sectionId === 'hero' || sectionId === 'top' || !sectionId) {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    return;
  }

  const el = document.getElementById(sectionId);
  if (el) {
    const header = document.getElementById('siteHeader') || document.querySelector('.site-header');
    const headerOffset = header ? (header as HTMLElement).offsetHeight + 16 : 96;
    const elementTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY = Math.max(0, elementTop - headerOffset);

    window.scrollTo({
      top: targetY,
      behavior: smooth ? 'smooth' : 'auto'
    });
  }
}

/**
 * Navigates to a section:
 * - If already on the home page ('/'): smooth-scrolls to the section without modifying the URL / hash.
 * - If on another page ('/stays/', '/cabs/', etc.): sets sessionStorage 'scrollTarget' and navigates to '/'.
 */
export function navigateToSection(sectionId: string, e?: React.MouseEvent): void {
  if (e) {
    e.preventDefault();
  }

  if (typeof window === 'undefined') return;

  const currentPath = window.location.pathname;
  const isHomePage = currentPath === '/' || currentPath === '';

  if (isHomePage) {
    scrollToSection(sectionId, true);
  } else {
    try {
      sessionStorage.setItem('scrollTarget', sectionId);
    } catch {
      // Ignore storage restrictions (e.g. private browsing)
    }
    window.location.href = '/';
  }
}

/**
 * Cleans legacy hash on non-home pages (e.g. /stays/#cabs or /stays/#stays).
 * Redirects #cabs -> /cabs/, #stays -> /stays/, or cleans the hash with replaceState.
 */
export function cleanLegacyHash(): void {
  if (typeof window === 'undefined') return;
  if (!window.location.hash) return;

  const rawHash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (rawHash === 'stays') {
    if (window.location.pathname !== '/stays/' && window.location.pathname !== '/stays') {
      window.location.replace('/stays/');
      return;
    }
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return;
  }

  if (rawHash === 'cabs') {
    if (window.location.pathname !== '/cabs/' && window.location.pathname !== '/cabs') {
      window.location.replace('/cabs/');
      return;
    }
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return;
  }

  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

/**
 * Executed on Home page mount:
 * 1. Checks if the page loaded with an existing hash (e.g. /#stays, /#cabs, /#ashta-lingam, /#annual-pass, /#contact from an old link):
 *    - Immediately cleans the URL to path only ('/') with no hash via history.replaceState
 *    - Smoothly scrolls to that section once
 * 2. Checks if a cross-page navigation requested a target section via sessionStorage ('scrollTarget'),
 *    scrolls to the target, and removes it from sessionStorage. Final URL is strictly '/' with no hash.
 */
export function handleInitialScrollTarget(): void {
  if (typeof window === 'undefined') return;

  // 1. Check and handle hash if page loaded with one
  if (window.location.hash) {
    const rawHash = window.location.hash.replace(/^#/, '').toLowerCase();

    // Immediately clean the URL to path only with no hash
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    // Scroll to the targeted section once
    setTimeout(() => {
      scrollToSection(rawHash, true);
    }, 120);
    return;
  }

  // 2. Check sessionStorage for cross-page navigation ('scrollTarget')
  try {
    const storedTarget = sessionStorage.getItem('scrollTarget');
    if (storedTarget) {
      sessionStorage.removeItem('scrollTarget');
      setTimeout(() => {
        scrollToSection(storedTarget, true);
      }, 120);
    }
  } catch {
    // Ignore storage restrictions
  }
}
