'use client';

import React, { useCallback, useTransition } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/lib/utils';
import { Search, X } from 'lucide-react';

interface Props {
  categories: any[];
  brands: any[];
  currentFilters: Record<string, string>;
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '36', '37', '38', '39', '40', '41', '42', '43', '44', '128', '140', '152', '164'];
const COLORS = ['שחור', 'לבן', 'אפור', 'כחול', 'אדום', 'ירוק', 'צהוב', 'ורוד', 'סגול'];

export function ProductFiltersBar({ categories, brands, currentFilters }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const setFilter = useCallback((key: string, value: string | null) => {
    const params = new URLSearchParams(currentFilters);
    if (value === null || value === '') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete('page'); // reset pagination
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }, [currentFilters, pathname, router]);

  const clearAll = useCallback(() => {
    startTransition(() => {
      router.push(pathname);
    });
  }, [pathname, router]);

  const hasFilters = Object.keys(currentFilters).some(
    (k) => k !== 'page' && currentFilters[k]
  );

  return (
    <div className={`space-y-6 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
      {/* Search */}
      <div>
        <Label htmlFor="search" className="mb-2 block font-semibold">חיפוש</Label>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            type="search"
            placeholder="חפש מוצר..."
            defaultValue={currentFilters.search ?? ''}
            className="pr-9"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setFilter('search', (e.target as HTMLInputElement).value);
              }
            }}
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <p className="mb-2 font-semibold text-sm">קטגוריה</p>
        <div className="space-y-1.5">
          <button
            className={`block w-full text-right text-sm px-2 py-1.5 rounded transition-colors ${!currentFilters.category ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-accent'}`}
            onClick={() => setFilter('category', null)}
          >
            כל הקטגוריות
          </button>
          {categories.map((cat: any) => (
            <button
              key={cat.id}
              className={`block w-full text-right text-sm px-2 py-1.5 rounded transition-colors ${currentFilters.category === cat.slug ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-accent'}`}
              onClick={() => setFilter('category', cat.slug)}
            >
              {cat.name}
              {cat._count && (
                <span className="mr-1 text-xs opacity-60">({cat._count.products})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <p className="mb-2 font-semibold text-sm">מותג</p>
        <div className="space-y-1.5">
          <button
            className={`block w-full text-right text-sm px-2 py-1.5 rounded transition-colors ${!currentFilters.brand ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-accent'}`}
            onClick={() => setFilter('brand', null)}
          >
            כל המותגים
          </button>
          {brands.map((brand: any) => (
            <button
              key={brand.id}
              className={`block w-full text-right text-sm px-2 py-1.5 rounded transition-colors ${currentFilters.brand === brand.slug ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-accent'}`}
              onClick={() => setFilter('brand', brand.slug)}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <p className="mb-2 font-semibold text-sm">מידה</p>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((size) => (
            <button
              key={size}
              className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                currentFilters.size === size
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-gray-200 hover:border-primary hover:bg-accent'
              }`}
              onClick={() => setFilter('size', currentFilters.size === size ? null : size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <p className="mb-2 font-semibold text-sm">צבע</p>
        <div className="flex flex-wrap gap-1.5">
          {COLORS.map((color) => (
            <button
              key={color}
              className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                currentFilters.color === color
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-gray-200 hover:border-primary hover:bg-accent'
              }`}
              onClick={() => setFilter('color', currentFilters.color === color ? null : color)}
            >
              {color}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="mb-2 font-semibold text-sm">מחיר (₪)</p>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="מ-"
            className="w-full text-sm"
            defaultValue={currentFilters.minPrice ? String(Number(currentFilters.minPrice) / 100) : ''}
            onBlur={(e) => setFilter('minPrice', e.target.value ? String(Number(e.target.value) * 100) : null)}
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            placeholder="עד"
            className="w-full text-sm"
            defaultValue={currentFilters.maxPrice ? String(Number(currentFilters.maxPrice) / 100) : ''}
            onBlur={(e) => setFilter('maxPrice', e.target.value ? String(Number(e.target.value) * 100) : null)}
          />
        </div>
      </div>

      {/* In Stock */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="inStock"
          className="h-4 w-4 rounded border-gray-300"
          checked={currentFilters.inStock === 'true'}
          onChange={(e) => setFilter('inStock', e.target.checked ? 'true' : null)}
        />
        <Label htmlFor="inStock" className="text-sm cursor-pointer">
          מוצרים במלאי בלבד
        </Label>
      </div>

      {/* Clear filters */}
      {hasFilters && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={clearAll}
        >
          <X className="h-4 w-4 ml-1" />
          נקה פילטרים
        </Button>
      )}
    </div>
  );
}
