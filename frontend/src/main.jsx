import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider } from './context/LanguageContext';
import { api } from './services/api';
import { prefetchStarsCatalog } from './utils/swrCache';
import './styles/index.css';

// Reset stale theme/language preferences before the app renders.
// (Previously an inline <script> in index.html — moved here so the backend CSP
// can enforce `script-src 'self'` without allowing inline scripts.)
try {
  localStorage.removeItem('tf_theme');
  localStorage.removeItem('tf_lang');
  document.documentElement.removeAttribute('data-theme');
} catch {}

// Eliminate cold-load request waterfall on /stars: fetch catalog & route chunk in parallel
if (typeof window !== 'undefined') {
  const pathNormalized = (window.location?.pathname || '/').replace(/\/+$/, '') || '/';
  if (pathNormalized === '/stars') {
    prefetchStarsCatalog(api);
    import('./pages/StarsPage').catch(() => {});
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <BookingProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </BookingProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
);
