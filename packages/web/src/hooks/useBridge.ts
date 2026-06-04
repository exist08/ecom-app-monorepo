/**
 * useBridge.ts — Web side of the bridge.
 *
 * The RN app injects window.bridge before the page loads.
 * This hook wraps it with types and React integration.
 */
import { useEffect, useRef } from 'react'
import type { BridgeMessage, CartState } from '@ecom/shared'
import { useCartStore } from '../store/cartStore'

// Type the window.bridge global that RN injects
declare global {
  interface Window {
    bridge: {
      send: (msg: BridgeMessage) => void
      on: (type: string, handler: (msg: any) => void) => void
      onAny: (handler: (msg: any) => void) => void
    }
    __CART_STATE__?: CartState
    ReactNativeWebView?: { postMessage: (data: string) => void }
  }
}

// Whether we're running inside a React Native WebView
export const isInRN = (): boolean => !!window.ReactNativeWebView

export function useBridge() {
  const send = (msg: BridgeMessage) => {
    if (isInRN()) {
      window.bridge?.send(msg)
    }
    // In browser dev mode, log the message for debugging
    else {
      console.log('[Bridge mock]', msg)
    }
  }

  return { send, isInRN: isInRN() }
}

// ─── Cart sync hook ───────────────────────────────────────────────────────────
// Listens for RN → Web cart events and syncs local Zustand store
export function useCartBridgeSync() {
  const { setFromBridge } = useCartStore()
  const initialized = useRef(false)

  useEffect(() => {
    if (!isInRN()) return

    const handleBridgeEvent = (e: Event) => {
      const msg = (e as CustomEvent).detail as BridgeMessage

      // Full state sync (sent after READY)
      if (msg.type === 'CART_SYNC' as any) {
        const cartMsg = msg as any
        setFromBridge(cartMsg.cart)
        initialized.current = true
      }
    }

    window.addEventListener('rnBridge', handleBridgeEvent)

    // Signal RN we're ready if bridge is available
    // (injectedJavaScriptBeforeContentLoaded already does this on load,
    //  but firing again here handles React remounts)
    if (!initialized.current) {
      window.bridge?.send({ type: 'READY' })
    }

    return () => window.removeEventListener('rnBridge', handleBridgeEvent)
  }, [setFromBridge])
}
