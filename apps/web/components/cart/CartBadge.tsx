'use client';

import React, { useEffect, useRef } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { cn } from '@/lib/utils';

interface CartBadgeProps {
  className?: string;
}

export function CartBadge({ className }: CartBadgeProps) {
  const { badgeCount, openCart, loadCart, initialized } = useCartStore();
  const count = badgeCount();
  const prevCountRef = useRef(count);
  const [isAnimating, setIsAnimating] = React.useState(false);

  // Load cart from server on first mount
  useEffect(() => {
    if (!initialized) {
      loadCart();
    }
  }, [initialized, loadCart]);

  // Animate badge when count increases
  useEffect(() => {
    if (count > prevCountRef.current) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 400);
      prevCountRef.current = count;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = count;
  }, [count]);

  return (
    <button
      onClick={openCart}
      className={cn(
        'relative inline-flex items-center justify-center rounded-full p-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className
      )}
      aria-label={`עגלת קניות${count > 0 ? `, ${count} פריטים` : ', ריקה'}`}
      aria-haspopup="dialog"
    >
      <ShoppingCart className="h-6 w-6" />

      {/* Badge */}
      {count > 0 && (
        <span
          className={cn(
            'absolute -top-0.5 -left-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none',
            isAnimating && 'animate-badge-pop'
          )}
          aria-hidden="true"
          data-testid="cart-badge"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
