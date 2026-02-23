'use client';

import React, { useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/lib/cart-store';
import { formatPrice } from '@/lib/utils';
import type { CartItemDisplay } from '@zol-sport/shared';

// ─── Mini-Cart Item Row ───────────────────────────────────────────────────────

function MiniCartItem({ item }: { item: CartItemDisplay }) {
  const { updateItem, removeItem, isLoading } = useCartStore();

  const handleDecrease = useCallback(() => {
    if (item.quantity <= 1) {
      removeItem(item.id);
    } else {
      updateItem(item.id, item.quantity - 1);
    }
  }, [item.id, item.quantity, removeItem, updateItem]);

  const handleIncrease = useCallback(() => {
    updateItem(item.id, item.quantity + 1);
  }, [item.id, item.quantity, updateItem]);

  const handleRemove = useCallback(() => {
    removeItem(item.id);
  }, [item.id, removeItem]);

  const lineTotal = item.price * item.quantity;

  return (
    <div className="flex gap-3 py-4" role="listitem">
      {/* Product image */}
      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border bg-gray-50">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.productName}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ShoppingBag className="h-8 w-8 text-gray-300" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${item.slug}`}
            className="text-sm font-medium leading-tight hover:text-primary transition-colors line-clamp-2"
          >
            {item.productName}
          </Link>
          <button
            onClick={handleRemove}
            disabled={isLoading}
            aria-label={`הסר ${item.productName} מהעגלה`}
            className="flex-shrink-0 rounded p-0.5 text-gray-400 hover:text-destructive transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Variant info */}
        {(item.size || item.color) && (
          <p className="text-xs text-muted-foreground">
            {[item.size, item.color].filter(Boolean).join(' · ')}
          </p>
        )}

        {/* Price + Qty controls */}
        <div className="flex items-center justify-between mt-1">
          {/* Quantity controls */}
          <div
            className="flex items-center rounded-md border"
            role="group"
            aria-label="כמות"
          >
            <button
              onClick={handleDecrease}
              disabled={isLoading}
              aria-label="הפחת כמות"
              className="flex h-7 w-7 items-center justify-center rounded-r-md border-l hover:bg-accent disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span
              className="w-8 text-center text-sm font-medium tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {item.quantity}
            </span>
            <button
              onClick={handleIncrease}
              disabled={isLoading}
              aria-label="הוסף כמות"
              className="flex h-7 w-7 items-center justify-center rounded-l-md border-r hover:bg-accent disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          {/* Line total */}
          <div className="text-start">
            {item.compareAtPrice && item.compareAtPrice > item.price && (
              <span className="block text-xs text-muted-foreground line-through">
                {formatPrice(item.compareAtPrice * item.quantity)}
              </span>
            )}
            <span className="text-sm font-semibold text-primary">
              {formatPrice(lineTotal)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Mini-Cart Sheet ──────────────────────────────────────────────────────────

export function MiniCart() {
  const { items, isOpen, closeCart, subtotal, badgeCount } = useCartStore();
  const router = useRouter();
  const count = badgeCount();
  const total = subtotal();

  // Close on ESC is handled by Radix Dialog natively

  const handleCheckout = useCallback(() => {
    closeCart();
    router.push('/checkout');
  }, [closeCart, router]);

  const handleViewCart = useCallback(() => {
    closeCart();
    router.push('/cart');
  }, [closeCart, router]);

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeCart();
      }}
    >
      <SheetContent
        side="start"
        className="flex flex-col p-0"
        aria-label="עגלת קניות"
      >
        {/* Header */}
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle className="flex items-center gap-2 text-lg font-bold">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <span>עגלת הקניות</span>
            {count > 0 && (
              <span className="mr-auto inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Cart items */}
        <div className="flex-1 overflow-hidden">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 py-12 text-center">
              <ShoppingBag className="h-16 w-16 text-muted-foreground/30" />
              <div>
                <p className="text-base font-medium text-muted-foreground">
                  העגלה שלך ריקה
                </p>
                <p className="mt-1 text-sm text-muted-foreground/70">
                  הוסף מוצרים ותתחיל לקנות
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => { closeCart(); router.push('/products'); }}
                className="mt-2"
              >
                המשך לקנות
              </Button>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div
                className="divide-y px-6"
                role="list"
                aria-label="פריטים בעגלה"
              >
                {items.map((item) => (
                  <MiniCartItem key={item.id} item={item} />
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        {/* Footer with totals and actions */}
        {items.length > 0 && (
          <SheetFooter className="flex-col gap-0 border-t p-0">
            {/* Subtotal */}
            <div className="px-6 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">סכום ביניים</span>
                <span className="font-medium">{formatPrice(total)}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                משלוח מחושב בשלב התשלום
              </p>
            </div>

            <Separator />

            {/* Action buttons */}
            <div className="flex flex-col gap-3 px-6 py-4">
              {/* PRIMARY: Checkout button */}
              <Button
                size="lg"
                onClick={handleCheckout}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base"
                aria-label="המשך לתשלום"
              >
                לתשלום ← {formatPrice(total)}
              </Button>

              {/* SECONDARY: View cart */}
              <Button
                variant="outline"
                size="lg"
                onClick={handleViewCart}
                className="w-full"
                aria-label="צפה בעגלה"
              >
                צפה בעגלה
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
