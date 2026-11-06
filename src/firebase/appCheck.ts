/**
 * ============================================================================
 * Tiruvannamalai Portal — Firebase App Check Integration Module
 * ============================================================================
 * 
 * Purpose:
 * Protects Firestore and Storage backends against abuse, bots, and scraping
 * by verifying that incoming requests originate strictly from the authentic
 * web application.
 * 
 * Safe Setup Instructions:
 * 1. Register your web app in the Firebase Console:
 *    https://console.firebase.google.com/project/tiruvannamalai-portal/appcheck
 * 2. Choose reCAPTCHA v3 (or reCAPTCHA Enterprise) and obtain the Web Site Key.
 * 3. Add the key to your environment configuration:
 *    VITE_FIREBASE_APPCHECK_SITE_KEY=your_recaptcha_site_key_here
 * 4. For local development:
 *    The debug token provider is automatically activated on localhost/127.0.0.1
 *    so local development and Vite preview work without CAPTCHA friction.
 * 5. In Firebase Console App Check settings:
 *    Start in "Monitor" mode to observe traffic without blocking users.
 *    Once metrics confirm legitimate traffic is passing, enable "Enforce".
 * ============================================================================
 */

import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from 'firebase/app-check';
import { app } from './config';
import { getEnv } from '../utils/envUtils';

let appCheckInstance: AppCheck | null = null;

export function initAppCheck(): AppCheck | null {
  // Prevent duplicate initialization
  if (appCheckInstance) {
    return appCheckInstance;
  }

  // Check if running in browser
  if (typeof window === 'undefined') {
    return null;
  }

  const siteKey = getEnv('VITE_FIREBASE_APPCHECK_SITE_KEY');
  const isLocalhost = 
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.endsWith('.local');

  // Automatic Local Development Debug Token
  if (isLocalhost) {
    (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN: boolean | string }).FIREBASE_APPCHECK_DEBUG_TOKEN = 
      getEnv('VITE_APPCHECK_DEBUG_TOKEN') || true;
  }

  if (!siteKey) {
    if (!isLocalhost) {
      console.info(
        '[App Check] Optional: Set VITE_FIREBASE_APPCHECK_SITE_KEY in your production build to enable bot protection.'
      );
    }
    return null;
  }

  try {
    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true
    });
    console.info('[App Check] Initialized successfully with ReCaptchaV3Provider.');
    return appCheckInstance;
  } catch (error) {
    console.warn('[App Check] Initialization skipped or error:', error);
    return null;
  }
}

export function isAppCheckActive(): boolean {
  return appCheckInstance !== null;
}
