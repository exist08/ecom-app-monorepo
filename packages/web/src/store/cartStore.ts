/**
 * Web cart store.
 *
 * When running inside RN WebView:
 *   - Initial state is loaded from RN via the CART_SYNC bridge event
 *   - Cart mutations are sent to RN via bridge.send() — RN is the source of truth
 *   - RN persists to MMKV; web state is ephemeral (page lifetime only)
 *
 * When running in a normal browser (dev mode):
 *   - localStorage is used for persistence
 *   - This lets you develop the web UI independently without running RN
 */
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartItem, CartState } from '@ecom/shared'
import { isInRN } from '../hooks/useBridge'

interface CartStore extends CartState {
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clearCart: () => void
  setFromBridge: (cart: CartState) => void  // used by useCartBridgeSync
}

const calcTotals = (items: CartItem[]) => ({
  totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
  totalPrice: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
})

// When in RN, we don't persist locally (RN/MMKV owns the data)
// AFTER — use createJSONStorage which wraps it correctly

const storage = isInRN()
  ? undefined
  : createJSONStorage(() => localStorage)  // ← createJSONStorage handles the type

const storeDefinition = (set: any, get: any): CartStore => ({
  items: [],
  totalItems: 0,
  totalPrice: 0,

  addItem: (item) => {
    const { items } = get()
    const existing = items.find((i: CartItem) => i.productId === item.productId)
    let updated: CartItem[]

    if (existing) {
      updated = items.map((i: CartItem) =>
        i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i
      )
    } else {
      updated = [...items, { ...item, quantity: 1 }]
    }
    set({ items: updated, ...calcTotals(updated) })

    // Tell RN about the change — RN persists to MMKV
    if (isInRN()) {
      window.bridge?.send({ type: 'CART_ADD', item: { ...item, quantity: 1 } })
    }
  },

  removeItem: (productId) => {
    const updated = get().items.filter((i: CartItem) => i.productId !== productId)
    set({ items: updated, ...calcTotals(updated) })

    if (isInRN()) {
      window.bridge?.send({ type: 'CART_REMOVE', productId })
    }
  },

  updateQuantity: (productId, quantity) => {
    if (quantity < 1) { get().removeItem(productId); return }
    const updated = get().items.map((i: CartItem) =>
      i.productId === productId ? { ...i, quantity } : i
    )
    set({ items: updated, ...calcTotals(updated) })

    if (isInRN()) {
      window.bridge?.send({ type: 'CART_UPDATE_QTY', productId, quantity })
    }
  },

  clearCart: () => {
    set({ items: [], totalItems: 0, totalPrice: 0 })
    if (isInRN()) {
      window.bridge?.send({ type: 'CART_CLEAR' })
    }
  },

  setFromBridge: (cart) => {
    set(cart)
  },
})

// AFTER — same, but storage is now the correct type
export const useCartStore = storage
  ? create<CartStore>()(persist(storeDefinition, { name: 'web-cart', storage }))
  : create<CartStore>()(storeDefinition)