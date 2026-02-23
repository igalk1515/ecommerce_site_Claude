'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/lib/cart-store';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items, updateItem, removeItem, subtotal, badgeCount, loadCart, initialized, isLoading } =
    useCartStore();
  const router = useRouter();
  const count = badgeCount();
  const total = subtotal();

  useEffect(() => {
    if (!initialized) loadCart();
  }, [initialized, loadCart]);

  if (!initialized) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">טוען עגלה...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-20 w-20 text-muted-foreground/30 mb-6" />
        <h1 className="text-2xl font-bold mb-3">העגלה שלך ריקה</h1>
        <p className="text-muted-foreground mb-8">הוסף מוצרים ותחזור לפה</p>
        <Button asChild size="lg">
          <Link href="/products">
            <ArrowRight className="ml-2 h-5 w-5 rtl-flip" />
            המשך לקנות
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">עגלת הקניות ({count} פריטים)</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-xl border bg-white p-4 shadow-sm"
            >
              {/* Image */}
              <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl">👟</div>
                )}
              </div>

              {/* Details */}
              <div className="flex flex-1 flex-col gap-2 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-semibold hover:text-primary transition-colors"
                    >
                      {item.productName}
                    </Link>
                    {(item.size || item.color) && (
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {[item.size && `מידה: ${item.size}`, item.color && `צבע: ${item.color}`]
                          .filter(Boolean)
                          .join(' | ')}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">SKU: {item.sku}</p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    disabled={isLoading}
                    className="rounded p-1 text-gray-400 hover:text-destructive transition-colors flex-shrink-0"
                    aria-label={`הסר ${item.productName}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-auto">
                  {/* Qty control */}
                  <div className="flex items-center rounded-md border" role="group" aria-label="כמות">
                    <button
                      onClick={() => updateItem(item.id, item.quantity - 1)}
                      disabled={isLoading}
                      aria-label="הפחת כמות"
                      className="flex h-8 w-8 items-center justify-center rounded-r-md border-l hover:bg-accent disabled:opacity-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateItem(item.id, item.quantity + 1)}
                      disabled={isLoading}
                      aria-label="הוסף כמות"
                      className="flex h-8 w-8 items-center justify-center rounded-l-md border-r hover:bg-accent disabled:opacity-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-start">
                    <span className="font-bold text-primary">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    {item.quantity > 1 && (
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(item.price)} ליחידה
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="text-start">
            <Link href="/products" className="text-sm text-primary hover:underline flex items-center gap-1">
              <ArrowRight className="h-4 w-4 rtl-flip" />
              המשך לקנות
            </Link>
          </div>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold">סיכום הזמנה</h2>
            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">סכום ביניים ({count} פריטים)</span>
                <span className="font-medium">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">משלוח</span>
                <span className="text-sm text-muted-foreground">מחושב בשלב התשלום</span>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between items-center">
              <span className="font-bold">סה&quot;כ</span>
              <span className="text-xl font-black text-primary">{formatPrice(total)}</span>
            </div>

            <Button
              size="lg"
              className="w-full font-bold text-base"
              onClick={() => router.push('/checkout')}
            >
              המשך לתשלום
            </Button>

            <div className="rounded-lg bg-green-50 p-3 text-xs text-green-800 text-center">
              🔒 תשלום מאובטח SSL | ניתן לבטל בכל עת
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
