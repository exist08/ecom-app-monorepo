import React, {useRef, useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {AppWebView, AppWebViewHandle} from '../components/AppWebView';

const WEB_BASE = __DEV__
  ? 'http://10.0.2.2:5173'  // Android emulator localhost alias
  : 'https://ecom.myapp.com';

// NOTE: For iOS simulator use 'http://localhost:5173' instead of 10.0.2.2

function SyncedWebScreen({uri}: {uri: string}) {
  const webRef = useRef<AppWebViewHandle>(null);

  useFocusEffect(
    useCallback(() => {
      // Re-trigger READY so RN pushes current MMKV state into this WebView
      // whenever the tab comes into focus (handles stale state after mutations
      // that originated from a different tab's WebView).
      webRef.current?.resync();
    }, []),
  );

  return <AppWebView ref={webRef} uri={uri} />;
}

export function HomeWebScreen() {
  return <SyncedWebScreen uri={`${WEB_BASE}/`} />;
}

export function CartWebScreen() {
  return <SyncedWebScreen uri={`${WEB_BASE}/cart`} />;
}

export function ProfileWebScreen() {
  return <SyncedWebScreen uri={`${WEB_BASE}/profile`} />;
}
