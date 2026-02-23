// ─── Domain Types ──────────────────────────────────────────────────────────────

export type OrderStatus = 'PENDING' | 'PAID' | 'FULFILLED' | 'CANCELED' | 'REFUNDED';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  position: number;
  isActive: boolean;
  _count?: { products: number };
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  isActive: boolean;
  _count?: { products: number };
}

export interface ProductImage {
  id: string;
  productId: string;
  storagePath: string;
  publicUrl: string;
  position: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size?: string | null;
  color?: string | null;
  sku: string;
  price: number; // agorot
  compareAtPrice?: number | null; // agorot
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  slug: string;
  categoryId: string;
  brandId?: string | null;
  isActive: boolean;
  category?: Category;
  brand?: Brand | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDisplay {
  id: string; // CartItem.id
  variantId: string;
  quantity: number;
  price: number; // agorot (from variant)
  compareAtPrice?: number | null;
  productId: string;
  productName: string;
  slug: string;
  size?: string | null;
  color?: string | null;
  sku: string;
  imageUrl?: string | null;
}

export interface Cart {
  id: string;
  sessionId: string;
  items: CartItemDisplay[];
}

export interface Address {
  id?: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  zip?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  variantId?: string | null;
  productId?: string | null;
  name: string;
  sku: string;
  size?: string | null;
  color?: string | null;
  price: number; // agorot
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  email: string;
  phone?: string | null;
  subtotal: number; // agorot
  shippingCost: number; // agorot
  total: number; // agorot
  shippingMethod: string;
  paymentIntentId?: string | null;
  notes?: string | null;
  items?: OrderItem[];
  address?: Address | null;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingSettings {
  id: string;
  pickupEnabled: boolean;
  pickupAddress: string;
  deliveryPrice: number; // agorot
  freeShippingThreshold: number; // agorot
  slaText: string;
}

// ─── API Response Types ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  statusCode?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ProductFilters {
  category?: string;
  brand?: string;
  minPrice?: number; // agorot
  maxPrice?: number; // agorot
  size?: string;
  color?: string;
  inStock?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'name';
}
