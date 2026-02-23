import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Star, Truck, Shield, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'זול ספורט - ציוד ספורט במחירים הטובים ביותר',
  description: 'הספורט שלך, המחיר שלנו. Adidas, Nike, Puma ועוד — ישיר אליך.',
};

async function getFeaturedProducts() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const res = await fetch(`${API_URL}/products/featured`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const res = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

function ProductCard({ product }: { product: any }) {
  const firstVariant = product.variants?.[0];
  const price = firstVariant?.price;
  const compareAt = firstVariant?.compareAtPrice;
  const image = product.images?.[0]?.publicUrl;
  const discount = compareAt && compareAt > price
    ? Math.round((1 - price / compareAt) * 100)
    : null;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300 text-4xl">👟</div>
        )}
        {discount && (
          <span className="absolute top-2 right-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
      </div>
      <div className="flex flex-col flex-1 p-4 gap-2">
        {product.brand && (
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {product.brand.name}
          </span>
        )}
        <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <div className="mt-auto flex items-baseline gap-2">
          {price !== undefined && (
            <span className="text-base font-bold text-primary">
              {formatPrice(price)}
            </span>
          )}
          {compareAt && compareAt > price && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(compareAt)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <div className="flex flex-col">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section
        className="relative flex min-h-[60vh] items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 text-white overflow-hidden"
        aria-label="קטע ראשי"
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.3),transparent_70%)]" />
        </div>

        <div className="relative container mx-auto px-4 py-20 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-200">
            ברוכים הבאים לזול ספורט
          </p>
          <h1 className="mb-6 text-4xl font-black leading-tight sm:text-6xl lg:text-7xl">
            הספורט שלך,
            <br />
            <span className="text-yellow-300">המחיר שלנו</span>
          </h1>
          <p className="mb-10 text-lg text-blue-100 max-w-xl mx-auto">
            מותגים מובילים בעולם הספורט — Adidas, Nike, Puma ועוד —
            במחירים שלא תמצאו בשום מקום אחר.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-yellow-400 text-blue-900 font-bold hover:bg-yellow-300 text-base px-8"
            >
              <Link href="/products">
                קנה עכשיו
                <ArrowLeft className="mr-2 h-5 w-5 rtl-flip" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white/10 text-base px-8"
            >
              <Link href="/about">קרא עוד</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Trust Badges ─────────────────────────────────────────────────── */}
      <section className="border-b bg-gray-50 py-8" aria-label="יתרונות">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <Truck className="h-8 w-8 text-primary" />
              <span className="text-sm font-medium">משלוח מהיר</span>
              <span className="text-xs text-muted-foreground">3-5 ימי עסקים</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <RotateCcw className="h-8 w-8 text-primary" />
              <span className="text-sm font-medium">החזרות חינם</span>
              <span className="text-xs text-muted-foreground">עד 30 יום</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="text-sm font-medium">תשלום מאובטח</span>
              <span className="text-xs text-muted-foreground">SSL 256-bit</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="py-16 container mx-auto px-4" aria-label="קטגוריות">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">קנה לפי קטגוריה</h2>
            <Link href="/products" className="text-sm text-primary hover:underline">
              כל המוצרים
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((cat: any) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group relative overflow-hidden rounded-xl aspect-square bg-gray-100 hover:shadow-lg transition-shadow"
              >
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl">🏃</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 right-0 p-4">
                  <p className="text-base font-bold text-white">{cat.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Products ─────────────────────────────────────────────── */}
      <section className="py-16 bg-gray-50" aria-label="מוצרים מובחרים">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">מוצרים מובחרים</h2>
            <Link href="/products" className="text-sm text-primary hover:underline">
              ראה הכל
            </Link>
          </div>
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p>טוען מוצרים...</p>
              <p className="text-sm mt-2">ודא שה-API פועל ובסיס הנתונים מאותחל</p>
            </div>
          )}
          <div className="mt-10 text-center">
            <Button asChild size="lg" variant="outline">
              <Link href="/products">ראה את כל המוצרים</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Brands Strip ─────────────────────────────────────────────────── */}
      <section className="py-12 border-t" aria-label="מותגים">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-8 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            המותגים שאנחנו עובדים איתם
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8">
            {['Adidas', 'Nike', 'Puma', 'Under Armour', 'New Balance', 'Reebok'].map((brand) => (
              <Link
                key={brand}
                href={`/products?brand=${brand.toLowerCase().replace(' ', '-')}`}
                className="text-xl font-bold text-gray-400 hover:text-gray-600 transition-colors"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-16 bg-blue-900 text-white text-center" aria-label="קריאה לפעולה">
        <div className="container mx-auto px-4">
          <Star className="h-10 w-10 text-yellow-300 mx-auto mb-4" />
          <h2 className="text-3xl font-black mb-4">קנה 3 מוצרים, קבל משלוח חינם!</h2>
          <p className="text-blue-200 mb-8 text-lg">
            הזמנות מעל ₪300 מקבלות משלוח מהיר חינם לכל הארץ
          </p>
          <Button
            asChild
            size="lg"
            className="bg-yellow-400 text-blue-900 font-bold hover:bg-yellow-300"
          >
            <Link href="/products">קנה עכשיו</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
