import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initAppCheck } from './firebase/appCheck';
import { initAnalytics } from './services/analyticsService';

// Initialize Firebase App Check if configured (safe non-blocking)
initAppCheck();

// Initialize Google Analytics 4 and Microsoft Clarity
initAnalytics();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

