import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import {createMMKV} from 'react-native-mmkv';
import type {CartItem, CartState} from '@ecom/shared';
import {api} from '../services/api';

const storage = createMMKV({id: 'ecom-cart-storage'});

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

interface BackendCartItem {
  productId: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

interface BackendCart {
  items: BackendCartItem[];
}

function mapBackendCart(cart: BackendCart): CartItem[] {
  return cart.items.map(i => ({
    productId: i.productId,
    title: i.title,
    price: i.price,
    thumbnail: i.thumbnail,
    quantity: i.quantity,
  }));
}

const calcTotals = (items: CartItem[]) => ({
  totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
  totalPrice: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
});

interface CartStore extends CartState {
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  // Backend sync (called when user logs in)
  syncFromBackend: () => Promise<void>;
  pushToBackend: () => Promise<void>;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: 0,

      addItem: async item => {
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

        // Fire-and-forget backend sync
        try {
          await api.post('/api/cart/add', item);
        } catch {
          // offline or not logged in — local state already updated
        }
      },

      removeItem: async productId => {
        const updated = get().items.filter(i => i.productId !== productId);
        set({items: updated, ...calcTotals(updated)});

        try {
          await api.delete(`/api/cart/remove/${productId}`);
        } catch {}
      },

      updateQuantity: async (productId, quantity) => {
        if (quantity < 1) {
          get().removeItem(productId);
          return;
        }
        const updated = get().items.map(i =>
          i.productId === productId ? {...i, quantity} : i,
        );
        set({items: updated, ...calcTotals(updated)});

        try {
          await api.patch('/api/cart/update', {productId, quantity});
        } catch {}
      },

      clearCart: async () => {
        set({items: [], totalItems: 0, totalPrice: 0});
        try {
          await api.delete('/api/cart/clear');
        } catch {}
      },

      syncFromBackend: async () => {
        try {
          const cart = await api.get<BackendCart>('/api/cart');
          const items = mapBackendCart(cart);
          set({items, ...calcTotals(items)});
        } catch {
          // not logged in or offline — keep local state
        }
      },

      pushToBackend: async () => {
        const {items} = get();
        try {
          // Clear then re-add all local items to backend
          await api.delete('/api/cart/clear');
          for (const item of items) {
            await api.post('/api/cart/add', {
              productId: item.productId,
              title: item.title,
              price: item.price,
              thumbnail: item.thumbnail,
            });
            if (item.quantity > 1) {
              await api.patch('/api/cart/update', {
                productId: item.productId,
                quantity: item.quantity,
              });
            }
          }
        } catch {}
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
