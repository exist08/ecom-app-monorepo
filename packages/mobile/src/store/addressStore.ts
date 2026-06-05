import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import {createMMKV} from 'react-native-mmkv';
import type {Address} from '@ecom/shared';

const storage = createMMKV({id: 'ecom-address-storage'});

const mmkvStorage = {
  getItem: (name: string) => storage.getString(name) ?? null,
  setItem: (name: string, value: string) => storage.set(name, value),
  removeItem: (name: string) => storage.remove(name),
};

interface AddressStore {
  addresses: Address[];
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, address: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefault: (id: string) => void;
}

export const useAddressStore = create<AddressStore>()(
  persist(
    set => ({
      addresses: [],

      addAddress: address => {
        const newAddress: Address = {
          ...address,
          id: Date.now().toString(),
        };
        set(state => ({
          addresses: address.isDefault
            ? [
                newAddress,
                ...state.addresses.map(a => ({...a, isDefault: false})),
              ]
            : [...state.addresses, newAddress],
        }));
      },

      updateAddress: (id, updated) => {
        set(state => ({
          addresses: state.addresses.map(a =>
            a.id === id ? {...a, ...updated} : a,
          ),
        }));
      },

      deleteAddress: id => {
        set(state => ({
          addresses: state.addresses.filter(a => a.id !== id),
        }));
      },

      setDefault: id => {
        set(state => ({
          addresses: state.addresses.map(a => ({
            ...a,
            isDefault: a.id === id,
          })),
        }));
      },
    }),
    {
      name: 'address-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
