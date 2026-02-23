'use client';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { CartItemDisplay } from '@zol-sport/shared';
import { api } from './api-client';

// ─── State ───────────────────────────────────────────────────────────────────

interface CartState {
  /** All cart items with full display info */
  items: CartItemDisplay[];
  /** Server-side cart session ID */
  cartId: string | null;
  /** Whether the mini-cart sheet is open */
  isOpen: boolean;
  /** Loading state for cart operations */
  isLoading: boolean;
  /** Whether we've loaded the cart from server at least once */
  initialized: boolean;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

interface CartActions {
  /** Computed: total item count (sum of quantities) */
  badgeCount: () => number;
  /** Computed: cart subtotal in agorot */
  subtotal: () => number;

  /** Open the mini-cart sheet */
  openCart: () => void;
  /** Close the mini-cart sheet */
  closeCart: () => void;
  /** Toggle the mini-cart sheet */
  toggleCart: () => void;

  /** Load cart from server (call on mount) */
  loadCart: () => Promise<void>;

  /**
   * Add an item to the cart.
   * Optimistically updates the UI, then syncs with server.
   * Pass `meta` to enable instant optimistic item display before the API responds.
   */
  addItem: (
    variantId: string,
    quantity: number,
    meta?: {
      productName: string;
      productId: string;
      price: number;
      slug: string;
      imageUrl?: string | null;
      size?: string | null;
      color?: string | null;
      sku?: string;
      compareAtPrice?: number | null;
    }
  ) => Promise<void>;

  /**
   * Update item quantity in the cart.
   * Setting quantity to 0 removes the item.
   */
  updateItem: (itemId: string, quantity: number) => Promise<void>;

  /**
   * Remove an item from the cart.
   */
  removeItem: (itemId: string) => Promise<void>;

  /** Clear the entire cart */
  clearCart: () => void;

  /** Internal: set items from server response */
  _setFromServer: (cart: { id: string; sessionId: string; items: CartItemDisplay[] }) => void;
}

type CartStore = CartState & CartActions;

// ─── Store ───────────────────────────────────────────────────────────────────

export const useCartStore = create<CartStore>()(
  devtools(
    (set, get) => ({
      // ── State ─────────────────────────────────────────────────────────────
      items: [],
      cartId: null,
      isOpen: false,
      isLoading: false,
      initialized: false,

      // ── Computed ──────────────────────────────────────────────────────────
      badgeCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),

      // ── UI actions ────────────────────────────────────────────────────────
      openCart: () => set({ isOpen: true }, false, 'openCart'),
      closeCart: () => set({ isOpen: false }, false, 'closeCart'),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen }), false, 'toggleCart'),

      // ── Server sync ───────────────────────────────────────────────────────
      _setFromServer: (cart) => {
        set(
          { items: cart.items, cartId: cart.id, initialized: true },
          false,
          'setFromServer'
        );
      },

      loadCart: async () => {
        if (get().isLoading) return;
        set({ isLoading: true }, false, 'loadCart/start');
        try {
          const res = await api.getCart();
          get()._setFromServer(res.data);
        } catch (err) {
          console.error('[cart] loadCart failed:', err);
        } finally {
          set({ isLoading: false }, false, 'loadCart/end');
        }
      },

      addItem: async (variantId, quantity, meta) => {
        // Snapshot for potential revert on error
        const snapshot = get().items;

        // ── Optimistic update (runs synchronously before any await) ──────────
        const existing = snapshot.find((i) => i.variantId === variantId);
        if (existing) {
          // Already in cart — increment quantity immediately
          set(
            (s) => ({
              items: s.items.map((i) =>
                i.variantId === variantId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            }),
            false,
            'addItem/optimistic-increment'
          );
        } else if (meta) {
          // New item with display data — push a temp item immediately
          const tempItem: CartItemDisplay = {
            id: `temp-${variantId}-${Date.now()}`,
            variantId,
            quantity,
            price: meta.price,
            compareAtPrice: meta.compareAtPrice ?? null,
            productId: meta.productId,
            productName: meta.productName,
            slug: meta.slug,
            size: meta.size ?? null,
            color: meta.color ?? null,
            sku: meta.sku ?? '',
            imageUrl: meta.imageUrl ?? null,
          };
          set(
            (s) => ({ items: [...s.items, tempItem] }),
            false,
            'addItem/optimistic-add'
          );
        }
        // ─────────────────────────────────────────────────────────────────────

        set({ isLoading: true }, false, 'addItem/start');
        try {
          const res = await api.addToCart(variantId, quantity);
          // Replace optimistic data with authoritative server response
          get()._setFromServer(res.data);
        } catch (err) {
          console.error('[cart] addItem failed:', err);
          // Revert optimistic update
          set({ items: snapshot, isLoading: false }, false, 'addItem/revert');
          throw err;
        } finally {
          set({ isLoading: false }, false, 'addItem/end');
        }
      },

      updateItem: async (itemId, quantity) => {
        // Optimistic update
        const previousItems = get().items;
        if (quantity === 0) {
          set(
            (s) => ({ items: s.items.filter((i) => i.id !== itemId) }),
            false,
            'updateItem/optimistic-remove'
          );
        } else {
          set(
            (s) => ({
              items: s.items.map((i) =>
                i.id === itemId ? { ...i, quantity } : i
              ),
            }),
            false,
            'updateItem/optimistic'
          );
        }

        set({ isLoading: true }, false, 'updateItem/start');
        try {
          const res = await api.updateCartItem(itemId, quantity);
          get()._setFromServer(res.data);
        } catch (err) {
          console.error('[cart] updateItem failed:', err);
          // Revert optimistic update
          set({ items: previousItems }, false, 'updateItem/revert');
          throw err;
        } finally {
          set({ isLoading: false }, false, 'updateItem/end');
        }
      },

      removeItem: async (itemId) => {
        // Optimistic remove
        const previousItems = get().items;
        set(
          (s) => ({ items: s.items.filter((i) => i.id !== itemId) }),
          false,
          'removeItem/optimistic'
        );

        set({ isLoading: true }, false, 'removeItem/start');
        try {
          const res = await api.removeCartItem(itemId);
          get()._setFromServer(res.data);
        } catch (err) {
          console.error('[cart] removeItem failed:', err);
          set({ items: previousItems }, false, 'removeItem/revert');
          throw err;
        } finally {
          set({ isLoading: false }, false, 'removeItem/end');
        }
      },

      clearCart: () => {
        set({ items: [] }, false, 'clearCart');
        api.clearCart().catch(console.error);
      },
    }),
    { name: 'ZolSport:Cart' }
  )
);
