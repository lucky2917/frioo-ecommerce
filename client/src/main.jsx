import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { initSentry } from './config/sentry';

initSentry();

const STALE_BUILD_RELOAD_KEY = 'frioo:stale-build-reload-at';
const STALE_BUILD_RELOAD_COOLDOWN_MS = 30000;

window.addEventListener('vite:preloadError', (event) => {
  const lastReloadAt = Number(sessionStorage.getItem(STALE_BUILD_RELOAD_KEY) || 0);
  if (Date.now() - lastReloadAt < STALE_BUILD_RELOAD_COOLDOWN_MS) return;
  sessionStorage.setItem(STALE_BUILD_RELOAD_KEY, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
