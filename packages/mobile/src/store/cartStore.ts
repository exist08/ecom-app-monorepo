import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import {createMMKV} from 'react-native-mmkv';
import type {CartItem, CartState} from '@ecom/shared';

// MMKV is much faster than AsyncStorage for frequent reads/writes like cart
const storage = createMMKV({id: 'ecom-cart-storage'});

// Zustand persist adapter for MMKV
const mmkvStorage = {
  getItem: (name: string) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  removeItem: (name: string) => {
    storage.remove(name);
  },
};

interface CartStore extends CartState {
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

const calcTotals = (items: CartItem[]) => ({
  totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
  totalPrice: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
});

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: 0,

      addItem: item => {
        const {items} = get();
        const existing = items.find(i => i.productId === item.productId);
        let updated: CartItem[];

        if (existing) {
          updated = items.map(i =>
            i.productId === item.productId
              ? {...i, quantity: i.quantity + 1}
              : i,
          );
        } else {
          updated = [...items, {...item, quantity: 1}];
        }

        set({items: updated, ...calcTotals(updated)});
      },

      removeItem: productId => {
        const updated = get().items.filter(i => i.productId !== productId);
        set({items: updated, ...calcTotals(updated)});
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) {
          get().removeItem(productId);
          return;
        }
        const updated = get().items.map(i =>
          i.productId === productId ? {...i, quantity} : i,
        );
        set({items: updated, ...calcTotals(updated)});
      },

      clearCart: () => set({items: [], totalItems: 0, totalPrice: 0}),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
