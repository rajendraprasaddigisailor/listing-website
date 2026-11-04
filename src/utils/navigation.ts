/**
 * Centralized Navigation Utilities for TVM Yatri
 * 
 * Handles hashless smooth-scrolling on the home page, and seamless cross-page
 * navigation from /stays/, /cabs/, and hub pages to home page sections using
 * sessionStorage ('scrollTarget') without adding any #hash fragments to URLs.
 */

/**
 * Scrolls smoothly to a target section on the current page.
 */
export function scrollToSection(sectionId: string, smooth = true): void {
  if (typeof window === 'undefined') return;

  if (sectionId === 'hero' || sectionId === 'top' || !sectionId) {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    return;
  }

  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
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
 * Executed on Home page mount:
 * 1. Checks if a cross-page navigation requested a target section via sessionStorage ('scrollTarget').
 * 2. Checks if the page loaded with a legacy hash link (e.g. /#cabs or /#hero from an old shared link),
 *    scrolls to the target, and immediately removes the hash using history.replaceState.
 */
export function handleInitialScrollTarget(): void {
  if (typeof window === 'undefined') return;

  let targetSection: string | null = null;

  // 1. Check sessionStorage for cross-page navigation
  try {
    const storedTarget = sessionStorage.getItem('scrollTarget');
    if (storedTarget) {
      targetSection = storedTarget;
      sessionStorage.removeItem('scrollTarget');
    }
  } catch {
    // Ignore storage restrictions
  }

  // 2. Check and clean up legacy hash from shared URL
  if (window.location.hash) {
    const rawHash = window.location.hash.replace(/^#/, '');
    if (!targetSection && rawHash) {
      targetSection = rawHash;
    }
    // Clean URL to path only without hash
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  // Scroll to target after initial DOM render
  if (targetSection) {
    const target = targetSection;
    setTimeout(() => {
      scrollToSection(target, true);
    }, 120);
  }
}

