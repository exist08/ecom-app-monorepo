import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem, CartState } from '@ecom/shared'

interface CartStore extends CartState {
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clearCart: () => void
  setFromBridge: (cart: CartState) => void
}

const calcTotals = (items: CartItem[]) => ({
  totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
  totalPrice: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
})

// Called lazily at runtime, never at module init time
const inRN = () => typeof window !== 'undefined' && !!window.ReactNativeWebView

const storeDefinition = (set: any, get: any): CartStore => ({
  items: [],
  totalItems: 0,
  totalPrice: 0,

  addItem: (item) => {
    const { items } = get()
    const existing = items.find((i: CartItem) => i.productId === item.productId)
    const updated: CartItem[] = existing
      ? items.map((i: CartItem) =>
          i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...items, { ...item, quantity: 1 }]

    set({ items: updated, ...calcTotals(updated) })

    if (inRN()) {
      window.bridge?.send({ type: 'CART_ADD', item: { ...item, quantity: 1 } })
    }
  },

  removeItem: (productId) => {
    const updated = get().items.filter((i: CartItem) => i.productId !== productId)
    set({ items: updated, ...calcTotals(updated) })

    if (inRN()) {
      window.bridge?.send({ type: 'CART_REMOVE', productId })
    }
  },

  updateQuantity: (productId, quantity) => {
    if (quantity < 1) { get().removeItem(productId); return }
    const updated = get().items.map((i: CartItem) =>
      i.productId === productId ? { ...i, quantity } : i
    )
    set({ items: updated, ...calcTotals(updated) })

    if (inRN()) {
      window.bridge?.send({ type: 'CART_UPDATE_QTY', productId, quantity })
    }
  },

  clearCart: () => {
    set({ items: [], totalItems: 0, totalPrice: 0 })
    if (inRN()) {
      window.bridge?.send({ type: 'CART_CLEAR' })
    }
  },

  setFromBridge: (cart) => {
    set(cart)
  },
})

// In browser: persist to localStorage
// In RN WebView: no local persistence (RN/MMKV owns the data)
// We can't check inRN() at module init, so we always set up persist
// but the store is effectively overwritten by the bridge READY sync in RN
export const useCartStore = create<CartStore>()(
  persist(storeDefinition, {
    name: 'web-cart',
    storage: createJSONStorage(() => localStorage),
    // Skip persistence when inside RN WebView
    skipHydration: false,
  })
)