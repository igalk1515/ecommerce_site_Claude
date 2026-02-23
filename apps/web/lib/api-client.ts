const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'שגיאת שרת' }));
      throw new Error(error.error ?? `HTTP ${res.status}`);
    }

    return res.json();
  }

  // ─── Cart ────────────────────────────────────────────────────────────────
  getCart() {
    return this.request<any>('/cart');
  }

  addToCart(variantId: string, quantity: number) {
    return this.request<any>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ variantId, quantity }),
    });
  }

  updateCartItem(itemId: string, quantity: number) {
    return this.request<any>(`/cart/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  removeCartItem(itemId: string) {
    return this.request<any>(`/cart/items/${itemId}`, { method: 'DELETE' });
  }

  clearCart() {
    return this.request<any>('/cart', { method: 'DELETE' });
  }

  // ─── Products ────────────────────────────────────────────────────────────
  getProducts(params?: Record<string, string | number | boolean>) {
    const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return this.request<any>(`/products${qs}`);
  }

  getFeaturedProducts() {
    return this.request<any>('/products/featured');
  }

  getProduct(slug: string) {
    return this.request<any>(`/products/${slug}`);
  }

  // ─── Categories ──────────────────────────────────────────────────────────
  getCategories() {
    return this.request<any>('/categories');
  }

  // ─── Brands ──────────────────────────────────────────────────────────────
  getBrands() {
    return this.request<any>('/brands');
  }

  // ─── Checkout ────────────────────────────────────────────────────────────
  createPaymentIntent(data: any) {
    return this.request<any>('/checkout/intent', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  confirmCheckout(paymentIntentId: string, checkoutData: any) {
    return this.request<any>('/checkout/confirm', {
      method: 'POST',
      body: JSON.stringify({ paymentIntentId, checkoutData }),
    });
  }

  getShippingSettings() {
    return this.request<any>('/shipping/settings');
  }

  // ─── Orders ──────────────────────────────────────────────────────────────
  getOrderByNumber(orderNumber: string) {
    return this.request<any>(`/orders/by-number/${orderNumber}`);
  }

  // ─── Admin ───────────────────────────────────────────────────────────────
  adminLogin(email: string, password: string) {
    return this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  adminLogout() {
    return this.request<any>('/auth/logout', { method: 'POST' });
  }

  getMe() {
    return this.request<any>('/auth/me');
  }

  // Admin products
  adminGetProducts(params?: Record<string, any>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/admin/products${qs}`);
  }

  adminGetProduct(id: string) {
    return this.request<any>(`/admin/products/${id}`);
  }

  adminCreateProduct(data: any) {
    return this.request<any>('/products', { method: 'POST', body: JSON.stringify(data) });
  }

  adminUpdateProduct(id: string, data: any) {
    return this.request<any>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  adminDeleteProduct(id: string) {
    return this.request<any>(`/products/${id}`, { method: 'DELETE' });
  }

  adminUpdateVariant(productId: string, variantId: string, data: any) {
    return this.request<any>(`/products/${productId}/variants/${variantId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Admin categories
  adminGetCategories() {
    return this.request<any>('/categories/all');
  }

  adminCreateCategory(data: any) {
    return this.request<any>('/categories', { method: 'POST', body: JSON.stringify(data) });
  }

  adminUpdateCategory(id: string, data: any) {
    return this.request<any>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  adminDeleteCategory(id: string) {
    return this.request<any>(`/categories/${id}`, { method: 'DELETE' });
  }

  // Admin brands
  adminGetBrands() {
    return this.request<any>('/brands/all');
  }

  adminCreateBrand(data: any) {
    return this.request<any>('/brands', { method: 'POST', body: JSON.stringify(data) });
  }

  adminUpdateBrand(id: string, data: any) {
    return this.request<any>(`/brands/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  adminDeleteBrand(id: string) {
    return this.request<any>(`/brands/${id}`, { method: 'DELETE' });
  }

  // Admin orders
  adminGetOrders(params?: Record<string, any>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/admin/orders${qs}`);
  }

  adminGetOrder(id: string) {
    return this.request<any>(`/admin/orders/${id}`);
  }

  adminUpdateOrderStatus(id: string, status: string) {
    return this.request<any>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  adminGetStats() {
    return this.request<any>('/admin/dashboard/stats');
  }

  // Shipping settings
  adminUpdateShipping(data: any) {
    return this.request<any>('/shipping/settings', { method: 'PUT', body: JSON.stringify(data) });
  }
}

export const api = new ApiClient(API_URL);
