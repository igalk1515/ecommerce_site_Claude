import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { ProductFiltersBar } from './ProductFiltersBar';
import { AddToCartButton } from './AddToCartButton';

export const metadata: Metadata = {
  title: 'כל המוצרים',
  description: 'קנה ציוד ספורט ממותגים מובילים: Adidas, Nike, Puma ועוד',
};

async function getProducts(searchParams: Record<string, string>) {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const qs = new URLSearchParams(searchParams).toString();
    const res = await fetch(`${API_URL}/products${qs ? '?' + qs : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) return { data: [], total: 0 };
    return res.json();
  } catch {
    return { data: [], total: 0 };
  }
}

async function getCategories() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const res = await fetch(`${API_URL}/categories`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data ?? [];
  } catch {
    return [];
  }
}

async function getBrands() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const res = await fetch(`${API_URL}/brands`, { next: { revalidate: 300 } });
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
  const inStock = product.variants?.some((v: any) => v.stock > 0);
  const discount = compareAt && compareAt > price
    ? Math.round((1 - price / compareAt) * 100)
    : null;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow">
      <Link href={`/products/${product.slug}`} className="relative aspect-square overflow-hidden bg-gray-100 block">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300 text-5xl">👟</div>
        )}
        {discount && (
          <span className="absolute top-2 right-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="rounded-full bg-gray-700 px-3 py-1 text-sm font-medium text-white">
              אזל המלאי
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-4 gap-2">
        {product.brand && (
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {product.brand.name}
          </span>
        )}
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-baseline gap-2 mt-auto">
          {price !== undefined && (
            <span className="text-base font-bold text-primary">{formatPrice(price)}</span>
          )}
          {compareAt && compareAt > price && (
            <span className="text-sm text-muted-foreground line-through">{formatPrice(compareAt)}</span>
          )}
        </div>
        {firstVariant && inStock && (
          <AddToCartButton
            variantId={firstVariant.id}
            productSlug={product.slug}
            productName={product.name}
            productId={product.id}
            price={price}
            imageUrl={image ?? null}
            variantSize={firstVariant.size ?? null}
            variantColor={firstVariant.color ?? null}
            sku={firstVariant.sku}
            compareAtPrice={compareAt ?? null}
          />
        )}
      </div>
    </div>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Record<string, string>;
}) {
  const [{ data: products, total }, categories, brands] = await Promise.all([
    getProducts(searchParams),
    getCategories(),
    getBrands(),
  ]);

  const currentPage = Number(searchParams.page ?? 1);
  const pageSize = 24;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">כל המוצרים</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <ProductFiltersBar
            categories={categories}
            brands={brands}
            currentFilters={searchParams}
          />
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {total} מוצרים נמצאו
            </p>
            <select
              className="text-sm border rounded-md px-3 py-1.5 bg-white"
              defaultValue={searchParams.sort ?? ''}
            >
              <option value="">מיון: חדש ביותר</option>
              <option value="price_asc">מחיר: מהנמוך לגבוה</option>
              <option value="price_desc">מחיר: מהגבוה לנמוך</option>
              <option value="name">שם א-ת</option>
            </select>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border bg-white py-16 text-center">
              <p className="text-lg font-medium text-muted-foreground">לא נמצאו מוצרים</p>
              <p className="mt-2 text-sm text-muted-foreground">נסה לשנות את הפילטרים</p>
              <Link href="/products" className="mt-4 inline-block text-primary hover:underline text-sm">
                נקה פילטרים
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {total > pageSize && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  {currentPage > 1 && (
                    <Link
                      href={{ query: { ...searchParams, page: currentPage - 1 } }}
                      className="rounded-md border px-4 py-2 text-sm hover:bg-accent"
                    >
                      הקודם
                    </Link>
                  )}
                  <span className="text-sm text-muted-foreground px-2">
                    עמוד {currentPage} מתוך {Math.ceil(total / pageSize)}
                  </span>
                  {currentPage < Math.ceil(total / pageSize) && (
                    <Link
                      href={{ query: { ...searchParams, page: currentPage + 1 } }}
                      className="rounded-md border px-4 py-2 text-sm hover:bg-accent"
                    >
                      הבא
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
