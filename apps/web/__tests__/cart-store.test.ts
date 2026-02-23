/**
 * Unit tests for the Zustand cart store.
 * Tests badge count correctness across all cart operations.
 *
 * These tests mock the API client to isolate cart store logic.
 */
import { act } from '@testing-library/react';

// Mock the API client before any imports
jest.mock('../lib/api-client', () => ({
  api: {
    getCart: jest.fn(),
    addToCart: jest.fn(),
    updateCartItem: jest.fn(),
    removeCartItem: jest.fn(),
    clearCart: jest.fn(),
  },
}));

import { useCartStore } from '../lib/cart-store';
import { api } from '../lib/api-client';

const mockedApi = api as jest.Mocked<typeof api>;

// Helper: create mock cart response from server
function mockCart(items: Array<{ id: string; variantId: string; quantity: number; price: number }>) {
  return {
    data: {
      id: 'cart-1',
      sessionId: 'session-1',
      items: items.map((item) => ({
        id: item.id,
        variantId: item.variantId,
        quantity: item.quantity,
        price: item.price,
        compareAtPrice: null,
        productId: 'product-1',
        productName: 'Test Product',
        slug: 'test-product',
        size: 'M',
        color: 'שחור',
        sku: `SKU-${item.variantId}`,
        imageUrl: null,
      })),
    },
  };
}

describe('Cart Store — Badge Count', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { clearCart } = useCartStore.getState();
    act(() => {
      useCartStore.setState({
        items: [],
        cartId: null,
        isOpen: false,
        isLoading: false,
        initialized: false,
      });
    });
    jest.clearAllMocks();
  });

  it('badge count is 0 when cart is empty', () => {
    const { badgeCount } = useCartStore.getState();
    expect(badgeCount()).toBe(0);
  });

  it('badge count is the sum of all item quantities', () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 2, price: 10000, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
          { id: 'item-2', variantId: 'v2', quantity: 3, price: 15000, productId: 'p2', productName: 'Shirt', slug: 'shirt', sku: 'SKU-2', imageUrl: null },
        ],
      });
    });
    const { badgeCount } = useCartStore.getState();
    expect(badgeCount()).toBe(5); // 2 + 3
  });

  it('loadCart — sets items and badgeCount from server response', async () => {
    const serverItems = [
      { id: 'item-1', variantId: 'v1', quantity: 4, price: 9900 },
    ];
    mockedApi.getCart.mockResolvedValueOnce(mockCart(serverItems));

    await act(async () => {
      await useCartStore.getState().loadCart();
    });

    const { items, badgeCount } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(4);
    expect(badgeCount()).toBe(4);
  });

  it('addItem — badge count increments immediately after server response', async () => {
    mockedApi.addToCart.mockResolvedValueOnce(
      mockCart([{ id: 'item-1', variantId: 'v1', quantity: 1, price: 9900 }])
    );

    await act(async () => {
      await useCartStore.getState().addItem('v1', 1);
    });

    const { badgeCount } = useCartStore.getState();
    expect(badgeCount()).toBe(1);
  });

  it('addItem — adds to existing quantity when same variant added again', async () => {
    // Initial state: 1 item of variant v1
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 1, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
        ],
      });
    });

    // Server returns updated cart with quantity 2
    mockedApi.addToCart.mockResolvedValueOnce(
      mockCart([{ id: 'item-1', variantId: 'v1', quantity: 2, price: 9900 }])
    );

    await act(async () => {
      await useCartStore.getState().addItem('v1', 1);
    });

    expect(useCartStore.getState().badgeCount()).toBe(2);
  });

  it('updateItem — badge count updates to new quantity', async () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 3, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
        ],
      });
    });

    mockedApi.updateCartItem.mockResolvedValueOnce(
      mockCart([{ id: 'item-1', variantId: 'v1', quantity: 5, price: 9900 }])
    );

    await act(async () => {
      await useCartStore.getState().updateItem('item-1', 5);
    });

    expect(useCartStore.getState().badgeCount()).toBe(5);
  });

  it('updateItem with quantity=0 — removes item and badge decrements', async () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 2, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
          { id: 'item-2', variantId: 'v2', quantity: 1, price: 5000, productId: 'p2', productName: 'Shirt', slug: 'shirt', sku: 'SKU-2', imageUrl: null },
        ],
      });
    });

    // Server confirms removal (returns cart with only item-2)
    mockedApi.updateCartItem.mockResolvedValueOnce(
      mockCart([{ id: 'item-2', variantId: 'v2', quantity: 1, price: 5000 }])
    );

    await act(async () => {
      await useCartStore.getState().updateItem('item-1', 0);
    });

    const { items, badgeCount } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(badgeCount()).toBe(1);
  });

  it('updateItem optimistically removes item before server response', async () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 2, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
        ],
      });
    });

    let resolveServer: (val: any) => void;
    const serverPromise = new Promise((res) => { resolveServer = res; });
    mockedApi.updateCartItem.mockReturnValueOnce(serverPromise as any);

    // Start update but don't wait
    const updatePromise = useCartStore.getState().updateItem('item-1', 0);

    // After optimistic update, item should be removed immediately
    expect(useCartStore.getState().badgeCount()).toBe(0);

    // Resolve server
    resolveServer!(mockCart([]));
    await act(async () => { await updatePromise; });

    expect(useCartStore.getState().badgeCount()).toBe(0);
  });

  it('removeItem — badge count decrements', async () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 2, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
          { id: 'item-2', variantId: 'v2', quantity: 3, price: 5000, productId: 'p2', productName: 'Shirt', slug: 'shirt', sku: 'SKU-2', imageUrl: null },
        ],
      });
    });

    mockedApi.removeCartItem.mockResolvedValueOnce(
      mockCart([{ id: 'item-2', variantId: 'v2', quantity: 3, price: 5000 }])
    );

    await act(async () => {
      await useCartStore.getState().removeItem('item-1');
    });

    expect(useCartStore.getState().badgeCount()).toBe(3);
  });

  it('removeItem optimistically removes item immediately', async () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 1, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
        ],
      });
    });

    let resolveServer: (val: any) => void;
    const serverPromise = new Promise((res) => { resolveServer = res; });
    mockedApi.removeCartItem.mockReturnValueOnce(serverPromise as any);

    const removePromise = useCartStore.getState().removeItem('item-1');

    // Optimistic: item removed immediately
    expect(useCartStore.getState().badgeCount()).toBe(0);
    expect(useCartStore.getState().items).toHaveLength(0);

    resolveServer!(mockCart([]));
    await act(async () => { await removePromise; });
  });

  it('openCart / closeCart — controls isOpen state', () => {
    const { openCart, closeCart, isOpen: initialOpen } = useCartStore.getState();
    expect(initialOpen).toBe(false);

    act(() => openCart());
    expect(useCartStore.getState().isOpen).toBe(true);

    act(() => closeCart());
    expect(useCartStore.getState().isOpen).toBe(false);
  });

  it('subtotal — computed correctly', () => {
    act(() => {
      useCartStore.setState({
        items: [
          { id: 'item-1', variantId: 'v1', quantity: 2, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
          { id: 'item-2', variantId: 'v2', quantity: 1, price: 14900, productId: 'p2', productName: 'Pants', slug: 'pants', sku: 'SKU-2', imageUrl: null },
        ],
      });
    });

    const { subtotal } = useCartStore.getState();
    // 2 × 9900 + 1 × 14900 = 19800 + 14900 = 34700
    expect(subtotal()).toBe(34700);
  });

  it('addItem — reverts on server error and re-fetches', async () => {
    const initialItems = [
      { id: 'item-1', variantId: 'v1', quantity: 1, price: 9900, productId: 'p1', productName: 'Shoe', slug: 'shoe', sku: 'SKU-1', imageUrl: null },
    ];

    act(() => {
      useCartStore.setState({ items: initialItems });
    });

    mockedApi.addToCart.mockRejectedValueOnce(new Error('אין מספיק מלאי'));
    mockedApi.getCart.mockResolvedValueOnce(mockCart([{ id: 'item-1', variantId: 'v1', quantity: 1, price: 9900 }]));

    await act(async () => {
      try {
        await useCartStore.getState().addItem('v2', 1);
      } catch {
        // expected error
      }
    });

    // Should have reverted to original state after re-fetch
    expect(useCartStore.getState().badgeCount()).toBe(1);
  });
});
