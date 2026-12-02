import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import './styles/global.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker registration failed:', error)));
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode><AuthProvider><FavoritesProvider><App /></FavoritesProvider></AuthProvider></React.StrictMode>,
);
