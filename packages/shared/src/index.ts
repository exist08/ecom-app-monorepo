// ─── Product ────────────────────────────────────────────────────────────────
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

// ─── Cart ────────────────────────────────────────────────────────────────────
export interface CartItem {
  productId: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

// ─── Address ─────────────────────────────────────────────────────────────────
export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ─── Bridge message contract ──────────────────────────────────────────────────
// Every message between RN and WebView must be one of these types.
// Adding a new feature? Add a new union member here first.
export type BridgeMessage =
  | { type: 'CART_ADD'; item: CartItem }
  | { type: 'CART_REMOVE'; productId: number }
  | { type: 'CART_UPDATE_QTY'; productId: number; quantity: number }
  | { type: 'CART_CLEAR' }
  | { type: 'CART_SYNC'; cart: CartState }
  | { type: 'NAVIGATE'; screen: NativeScreen; params?: Record<string, unknown> }
  | { type: 'NAVIGATE_PRODUCT'; productId: number }
  | { type: 'READY' }
  | { type: 'ADDRESS_SAVED'; address: Address }
  | { type: 'REQUEST_ADDRESSES' }
  | { type: 'ADDRESSES_RESPONSE'; addresses: Address[] }
  | { type: 'TRACK'; event: string; props?: Record<string, unknown> }
  | { type: 'AUTH_TOKEN'; token: string | null }
  | { type: 'AUTH_USER'; user: User | null }
  | { type: 'LOGOUT' };

// Native screens the WebView is allowed to navigate to
export type NativeScreen =
  | 'ProductDetail'
  | 'AddAddress'
  | 'EditAddress'
  | 'Checkout';

// ─── Navigation params ────────────────────────────────────────────────────────
export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  ProductDetail: { productId: number };
  AddAddress: undefined;
  EditAddress: { addressId: string };
};

export type BottomTabParamList = {
  HomeTab: undefined;
  CartTab: undefined;
  ProfileTab: undefined;
};
