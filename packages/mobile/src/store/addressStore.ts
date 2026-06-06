import {create} from 'zustand';
import type {Address} from '@ecom/shared';
import {api} from '../services/api';

interface BackendAddress {
  _id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

function mapAddress(a: BackendAddress): Address {
  return {
    id: a._id,
    name: a.name,
    phone: a.phone,
    line1: a.line1,
    line2: a.line2,
    city: a.city,
    state: a.state,
    pincode: a.pincode,
    isDefault: a.isDefault,
  };
}

interface AddressStore {
  addresses: Address[];
  isLoading: boolean;
  fetchAddresses: () => Promise<void>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<void>;
  updateAddress: (id: string, address: Partial<Address>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefault: (id: string) => Promise<void>;
  clear: () => void;
}

export const useAddressStore = create<AddressStore>((set, get) => ({
  addresses: [],
  isLoading: false,

  fetchAddresses: async () => {
    set({isLoading: true});
    try {
      const data = await api.get<BackendAddress[]>('/api/addresses');
      set({addresses: data.map(mapAddress), isLoading: false});
    } catch {
      set({isLoading: false});
    }
  },

  addAddress: async address => {
    const data = await api.post<BackendAddress>('/api/addresses', address);
    set(state => ({addresses: [mapAddress(data), ...state.addresses.map(a => address.isDefault ? {...a, isDefault: false} : a)]}));
  },

  updateAddress: async (id, updated) => {
    const data = await api.put<BackendAddress>(`/api/addresses/${id}`, updated);
    set(state => ({
      addresses: state.addresses.map(a => a.id === id ? mapAddress(data) : a),
    }));
  },

  deleteAddress: async id => {
    await api.delete(`/api/addresses/${id}`);
    set(state => ({addresses: state.addresses.filter(a => a.id !== id)}));
  },

  setDefault: async id => {
    await api.patch(`/api/addresses/${id}/set-default`);
    set(state => ({
      addresses: state.addresses.map(a => ({...a, isDefault: a.id === id})),
    }));
  },

  clear: () => set({addresses: []}),
}));
