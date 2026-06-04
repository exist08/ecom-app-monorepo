import React from 'react';
import {AppWebView} from '../components/AppWebView';

// In development, the web app runs on localhost:5173 (Vite dev server)
// In production, replace with your deployed URL
const WEB_BASE = __DEV__
  ? 'http://10.0.2.2:5173'  // Android emulator localhost alias
  : 'https://ecom.myapp.com';

// NOTE: For iOS simulator use 'http://localhost:5173' instead of 10.0.2.2

export function HomeWebScreen() {
  return <AppWebView uri={`${WEB_BASE}/`} />;
}

export function CartWebScreen() {
  return <AppWebView uri={`${WEB_BASE}/cart`} />;
}

export function ProfileWebScreen() {
  return <AppWebView uri={`${WEB_BASE}/profile`} />;
}
