'use client';

import React, { useState } from 'react';
import { ShoppingCart, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/cart-store';

interface Props {
  variantId: string;
  productSlug: string;
  // Display metadata — passed through to addItem for optimistic cart update
  productName?: string;
  productId?: string;
  price?: number;
  imageUrl?: string | null;
  variantSize?: string | null;
  variantColor?: string | null;
  sku?: string;
  compareAtPrice?: number | null;
  // Style
  label?: string;
  size?: 'default' | 'sm' | 'lg';
  fullWidth?: boolean;
}

export function AddToCartButton({
  variantId,
  productSlug,
  productName,
  productId,
  price,
  imageUrl,
  variantSize,
  variantColor,
  sku,
  compareAtPrice,
  label = 'הוסף לעגלה',
  size = 'default',
  fullWidth = false,
}: Props) {
  const { addItem, openCart } = useCartStore();
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setState('loading');

    // Build meta only when we have the required display fields
    const meta =
      productName && productId && price !== undefined
        ? {
            productName,
            productId,
            price,
            slug: productSlug,
            imageUrl: imageUrl ?? null,
            size: variantSize ?? null,
            color: variantColor ?? null,
            sku: sku ?? '',
            compareAtPrice: compareAtPrice ?? null,
          }
        : undefined;

    // addItem runs its optimistic set() synchronously before any await,
    // so by the time openCart() is called the store already shows the new item.
    const addPromise = addItem(variantId, 1, meta);
    openCart(); // open mini-cart immediately — item is already visible

    try {
      await addPromise;
      setState('success');
      setTimeout(() => setState('idle'), 2000);
    } catch (err: any) {
      setState('idle');
      alert(err.message ?? 'שגיאה בהוספה לעגלה');
    }
  };

  return (
    <Button
      size={size}
      onClick={handleClick}
      disabled={state === 'loading'}
      className={`${fullWidth ? 'w-full' : ''} ${state === 'success' ? 'bg-green-600 hover:bg-green-600' : ''}`}
      data-testid="add-to-cart-btn"
    >
      {state === 'loading' ? (
        <><Loader2 className="ml-2 h-4 w-4 animate-spin" /> מוסיף...</>
      ) : state === 'success' ? (
        <><Check className="ml-2 h-4 w-4" /> נוסף לעגלה!</>
      ) : (
        <><ShoppingCart className="ml-2 h-4 w-4" /> {label}</>
      )}
    </Button>
  );
}
