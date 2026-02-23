'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Check, Loader2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/lib/cart-store';
import { formatPrice } from '@/lib/utils';
import type { Product, ProductVariant } from '@zol-sport/shared';

interface Props {
  product: Product & {
    variants: ProductVariant[];
    images: any[];
    category: any;
    brand: any;
  };
}

export function ProductPageClient({ product }: Props) {
  const { addItem, openCart } = useCartStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [cartState, setCartState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [error, setError] = useState<string | null>(null);

  const sizes = [...new Set(product.variants.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))];
  const hasSizes = sizes.length > 0;
  const hasColors = colors.length > 0;

  // Find selected variant
  const selectedVariant = product.variants.find((v) => {
    if (hasSizes && hasColors) return v.size === selectedSize && v.color === selectedColor;
    if (hasSizes) return v.size === selectedSize;
    if (hasColors) return v.color === selectedColor;
    return true; // only one variant
  });

  const displayVariant = selectedVariant ?? product.variants[0];
  const price = displayVariant?.price;
  const compareAt = displayVariant?.compareAtPrice;
  const stock = displayVariant?.stock ?? 0;
  const inStock = stock > 0;
  const discount = compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : null;

  const handleAddToCart = async () => {
    if (!displayVariant) return;
    if (hasSizes && !selectedSize) { setError('אנא בחר מידה'); return; }
    if (hasColors && !selectedColor) { setError('אנא בחר צבע'); return; }

    setError(null);
    setCartState('loading');

    // addItem runs its optimistic set() synchronously before any await,
    // so by the time openCart() is called the store already shows the new item.
    const addPromise = addItem(displayVariant.id, 1, {
      productName: product.name,
      productId: product.id,
      price: displayVariant.price,
      slug: product.slug,
      imageUrl: images[0]?.publicUrl ?? null,
      size: displayVariant.size,
      color: displayVariant.color,
      sku: displayVariant.sku,
      compareAtPrice: displayVariant.compareAtPrice,
    });

    openCart(); // open mini-cart immediately — item is already visible optimistically

    try {
      await addPromise;
      setCartState('success');
      setTimeout(() => setCartState('idle'), 2000);
    } catch (err: any) {
      setCartState('idle');
      setError(err.message ?? 'שגיאה בהוספה לעגלה');
    }
  };

  const images = product.images ?? [];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="mb-6">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li><Link href="/" className="hover:text-primary">בית</Link></li>
          <ChevronRight className="h-3.5 w-3.5 rtl-flip" />
          <li><Link href="/products" className="hover:text-primary">מוצרים</Link></li>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5 rtl-flip" />
              <li>
                <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary">
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 rtl-flip" />
          <li className="text-foreground font-medium">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100 border">
            {images[selectedImage] ? (
              <Image
                src={images[selectedImage].publicUrl}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl">👟</div>
            )}
            {discount && (
              <Badge className="absolute top-4 right-4 bg-red-500 text-white text-sm px-3 py-1">
                -{discount}%
              </Badge>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img: any, i: number) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    selectedImage === i ? 'border-primary' : 'border-transparent hover:border-gray-300'
                  }`}
                  aria-label={`תמונה ${i + 1}`}
                  aria-pressed={selectedImage === i}
                >
                  <Image src={img.publicUrl} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product details */}
        <div className="space-y-5">
          {product.brand && (
            <Link
              href={`/products?brand=${product.brand.slug}`}
              className="text-sm font-bold uppercase tracking-widest text-primary hover:underline"
            >
              {product.brand.name}
            </Link>
          )}
          <h1 className="text-3xl font-black leading-tight">{product.name}</h1>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            {price !== undefined && (
              <span className="text-3xl font-black text-primary">{formatPrice(price)}</span>
            )}
            {compareAt && compareAt > price && (
              <span className="text-xl text-muted-foreground line-through">{formatPrice(compareAt)}</span>
            )}
            {discount && (
              <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-600">
                חסכת {discount}%
              </span>
            )}
          </div>

          {/* Stock badge */}
          <div>
            {inStock ? (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                ✓ במלאי ({stock} פריטים)
              </Badge>
            ) : (
              <Badge variant="destructive">אזל המלאי</Badge>
            )}
          </div>

          {/* Color selector */}
          {hasColors && (
            <div>
              <p className="mb-2 text-sm font-semibold">
                צבע: {selectedColor && <span className="font-normal">{selectedColor}</span>}
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="בחירת צבע">
                {colors.map((color) => {
                  const colorVariants = product.variants.filter((v) =>
                    hasSizes ? v.color === color && (!selectedSize || v.size === selectedSize) : v.color === color
                  );
                  const available = colorVariants.some((v) => v.stock > 0);
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color === selectedColor ? null : color)}
                      disabled={!available}
                      aria-pressed={selectedColor === color}
                      aria-label={`צבע ${color}${!available ? ' (אזל)' : ''}`}
                      className={`rounded-full border-2 px-4 py-1.5 text-sm font-medium transition-all ${
                        selectedColor === color
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-gray-200 hover:border-primary'
                      } ${!available ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size selector */}
          {hasSizes && (
            <div>
              <p className="mb-2 text-sm font-semibold">
                מידה: {selectedSize && <span className="font-normal">{selectedSize}</span>}
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="בחירת מידה">
                {sizes.map((size) => {
                  const sizeVariants = product.variants.filter((v) =>
                    hasColors ? v.size === size && (!selectedColor || v.color === selectedColor) : v.size === size
                  );
                  const available = sizeVariants.some((v) => v.stock > 0);
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size === selectedSize ? null : size)}
                      disabled={!available}
                      aria-pressed={selectedSize === size}
                      aria-label={`מידה ${size}${!available ? ' (אזל)' : ''}`}
                      className={`min-w-12 rounded-md border-2 px-3 py-2 text-sm font-medium transition-all ${
                        selectedSize === size
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-gray-200 hover:border-primary'
                      } ${!available ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm font-medium text-destructive" role="alert">{error}</p>
          )}

          {/* Add to cart */}
          <Button
            size="lg"
            className={`w-full text-base font-bold h-14 ${cartState === 'success' ? 'bg-green-600 hover:bg-green-600' : ''}`}
            disabled={!inStock || cartState === 'loading'}
            onClick={handleAddToCart}
            data-testid="add-to-cart-btn"
          >
            {cartState === 'loading' ? (
              <><Loader2 className="ml-2 h-5 w-5 animate-spin" /> מוסיף לעגלה...</>
            ) : cartState === 'success' ? (
              <><Check className="ml-2 h-5 w-5" /> נוסף לעגלה!</>
            ) : !inStock ? (
              'אזל המלאי'
            ) : (
              <><ShoppingCart className="ml-2 h-5 w-5" /> הוסף לעגלה</>
            )}
          </Button>

          {/* Description */}
          {product.description && (
            <div className="prose prose-sm max-w-none text-muted-foreground border-t pt-5">
              <h2 className="text-base font-semibold text-foreground mb-2">תיאור המוצר</h2>
              <p className="leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Shipping info */}
          <div className="rounded-xl bg-blue-50 p-4 text-sm space-y-1.5">
            <p className="font-semibold text-blue-800">🚚 משלוח מהיר לכל הארץ</p>
            <p className="text-blue-700">3-5 ימי עסקים | חינם על הזמנות מעל ₪300</p>
            <p className="text-blue-700">🏪 איסוף עצמי זמין גם כן</p>
          </div>
        </div>
      </div>
    </div>
  );
}
