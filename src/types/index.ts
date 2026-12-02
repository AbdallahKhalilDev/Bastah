export interface User {
  _id: string;
  id?: string; // some endpoints return 'id' instead of '_id' for user
  name: string;
  email: string;
  phone: string;
  notificationPrefs?: { offers: boolean; alerts: boolean };
  role: 'customer' | 'seller' | 'admin';
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  nameAr: string;
  slug: string;
  icon?: string;
  parent?: string | null;
  isActive: boolean;
}

export interface Shop {
  _id: string;
  owner?: User | string;
  name: string;
  phone: string;
  area?: string;
  address?: string;
  description?: string;
  logoUrl?: string;
  category?: Category | string | null;
  isActive: boolean;
  isVerified: boolean;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  nameAr: string;
  description?: string;
  category?: Category | string;
  unit?: string;
  imageUrl: string;
  isFeatured: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Listing {
  priceConfirmedAt?: string | null;
  _id: string;
  price: number;
  inStock: boolean;
  shop: Shop;
}

export interface PaginatedResponse<T> {
  page: number;
  limit: number;
  total: number;
  data: T[]; // Helper field, actual response keys vary (e.g., 'products')
}

export type OrderActor = 'customer' | 'seller' | 'admin';
export interface Order {
  nextActions?: string[];
  statusHistory?: {status: string; at: string; by: OrderActor}[];
  cancelledBy?: OrderActor | null;
  cancelReason?: string;
  _id: string; createdAt: string; status: string; deliveryMethod: 'pickup' | 'delivery';
  shop: Shop; subtotal: number; deliveryFee: number; total: number;
  contactPhone?: string; note?: string;
  deliveryAddress?: { area?: { name: string; nameAr: string }; details?: string };
  items: { productName: string; productNameAr: string; quantity: number; priceAtOrder: number }[];
}
export interface ReviewReply { text: string; createdAt: string; updatedAt: string }
export interface Review { reply?: ReviewReply | null; _id: string; rating: number; comment?: string; author: { _id?:string; name: string }; createdAt: string }
