/**
 * bridge.ts — The single file that wires React Native state to WebViews.
 *
 * Pattern: READY handshake + event-driven delta sync
 * - WebView fires READY when its JS context is alive
 * - RN injects current cart state
 * - Subsequent changes are pushed as typed events
 */
import React, {useRef, useCallback} from 'react';
import {WebView, WebViewMessageEvent} from 'react-native-webview';
import {useNavigation} from '@react-navigation/native';
import type {BridgeMessage} from '@ecom/shared';
import {useCartStore} from '../store/cartStore';
import {useAddressStore} from '../store/addressStore';
import {useAuthStore} from '../store/authStore';

// ─── The hook every WebView screen uses ──────────────────────────────────────

export function useBridge() {
  const webViewRef = useRef<WebView>(null);
  const navigation = useNavigation<any>();
  const cartStore = useCartStore();
  const addressStore = useAddressStore();
  const authStore = useAuthStore();

  // Inject a JS snippet into the WebView (RN → Web)
  const inject = useCallback((js: string) => {
    webViewRef.current?.injectJavaScript(`${js}; true;`);
  }, []);

  // Push a typed event to the WebView as a CustomEvent
  const pushEvent = useCallback(
    (msg: BridgeMessage) => {
      inject(
        `window.dispatchEvent(new CustomEvent('rnBridge', { detail: ${JSON.stringify(msg)} }))`,
      );
    },
    [inject],
  );

  // Handle messages from WebView (Web → RN)
  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      let msg: BridgeMessage;
      try {
        msg = JSON.parse(e.nativeEvent.data) as BridgeMessage;
      } catch {
        console.warn('[Bridge] Failed to parse message:', e.nativeEvent.data);
        return;
      }

      switch (msg.type) {
        // ── WebView is alive, inject current state ──
        case 'READY': {
          const cartState = {
            items: cartStore.items,
            totalItems: cartStore.totalItems,
            totalPrice: cartStore.totalPrice,
          };
          pushEvent({type: 'CART_SYNC', cart: cartState});
          // Send auth state so the web layer knows who is logged in
          pushEvent({type: 'AUTH_TOKEN', token: authStore.token});
          pushEvent({type: 'AUTH_USER', user: authStore.user});
          break;
        }

        // ── Cart operations (WebView drives cart changes) ──
        case 'CART_ADD': {
          cartStore.addItem(msg.item);
          break;
        }
        case 'CART_REMOVE': {
          cartStore.removeItem(msg.productId);
          break;
        }
        case 'CART_UPDATE_QTY': {
          cartStore.updateQuantity(msg.productId, msg.quantity);
          break;
        }
        case 'CART_CLEAR': {
          cartStore.clearCart();
          break;
        }

        // ── Navigation (WebView asks RN to navigate) ──
        case 'NAVIGATE': {
          navigation.navigate(msg.screen, msg.params);
          break;
        }
        case 'NAVIGATE_PRODUCT': {
          navigation.navigate('ProductDetail', {productId: msg.productId});
          break;
        }

        // ── Address operations ──
        case 'REQUEST_ADDRESSES': {
          addressStore.fetchAddresses().then(() => {
            pushEvent({
              type: 'ADDRESSES_RESPONSE',
              addresses: addressStore.addresses,
            });
          });
          break;
        }

        // ── Address operations ──
        case 'ADDRESS_SAVED': {
          // WebView just saved an address natively — refresh from backend
          addressStore.fetchAddresses();
          break;
        }

        // ── Auth ──
        case 'LOGOUT': {
          authStore.logout();
          break;
        }

        // ── Analytics ──
        case 'TRACK': {
          // Plug in Amplitude/Segment here
          console.log('[Analytics]', msg.event, msg.props);
          break;
        }

        default: {
          console.warn('[Bridge] Unhandled message type:', (msg as any).type);
        }
      }
    },
    [cartStore, addressStore, navigation, inject, pushEvent],
  );

  return {webViewRef, onMessage, pushEvent, inject};
}

// ─── The JS injected BEFORE page content loads ───────────────────────────────
// This sets up window.ReactNativeWebView stub and the postMessage helper
// so the web app can call bridge.send() immediately without waiting.

export const BRIDGE_INJECTED_JS = `
  (function() {
    // Polyfill for environments where ReactNativeWebView isn't yet set
    if (!window.ReactNativeWebView) {
      window.ReactNativeWebView = { postMessage: function(d) { console.warn('[Bridge] RN not ready, dropped:', d); } };
    }

    // Expose a clean API for the web app
    window.bridge = {
      send: function(msg) {
        window.ReactNativeWebView.postMessage(JSON.stringify(msg));
      },
      on: function(type, handler) {
        window.addEventListener('rnBridge', function(e) {
          if (e.detail && e.detail.type === type) handler(e.detail);
        });
      },
      onAny: function(handler) {
        window.addEventListener('rnBridge', function(e) {
          if (e.detail) handler(e.detail);
        });
      }
    };

    // Signal RN that this page is ready
    // Use setTimeout 0 so the web app's own useEffect runs first
    window.addEventListener('load', function() {
      setTimeout(function() {
        window.bridge.send({ type: 'READY' });
      }, 0);
    });
  })();
`;
