'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api-client';
import { formatPrice } from '@/lib/utils';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const pageSize = 20;

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const res = await api.adminGetProducts({ page, pageSize, search: search || undefined });
      setProducts(res.data ?? []);
      setTotal(res.total ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, [page, search]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`האם למחוק את "${name}"?`)) return;
    try {
      await api.adminDeleteProduct(id);
      loadProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">מוצרים ({total})</h1>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="ml-2 h-4 w-4" />
            מוצר חדש
          </Link>
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="חפש מוצר..."
          className="pr-9"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-right">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">מוצר</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">קטגוריה</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">מחיר</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">מלאי</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">סטטוס</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">פעולות</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">טוען...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">לא נמצאו מוצרים</td></tr>
              ) : (
                products.map((product) => {
                  const image = product.images?.[0]?.publicUrl;
                  const minPrice = Math.min(...(product.variants?.map((v: any) => v.price) ?? [0]));
                  const totalStock = product.variants?.reduce((s: number, v: any) => s + v.stock, 0) ?? 0;
                  return (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                            {image ? (
                              <Image src={image} alt={product.name} fill className="object-cover" sizes="48px" />
                            ) : (
                              <div className="flex h-full items-center justify-center text-lg">👟</div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-sm leading-tight">{product.name}</p>
                            <p className="text-xs text-muted-foreground font-mono">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">{product.category?.name ?? '—'}</td>
                      <td className="px-4 py-3 text-sm font-medium">{formatPrice(minPrice)}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={totalStock === 0 ? 'text-red-600' : totalStock < 5 ? 'text-yellow-600' : 'text-green-600'}>
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                          {product.isActive ? 'פעיל' : 'מושבת'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="rounded p-1.5 hover:bg-accent transition-colors"
                            aria-label="ערוך"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(product.id, product.name)}
                            className="rounded p-1.5 text-gray-400 hover:text-destructive hover:bg-red-50 transition-colors"
                            aria-label="מחק"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > pageSize && (
          <div className="flex items-center justify-center gap-2 border-t p-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              הקודם
            </Button>
            <span className="text-sm text-muted-foreground">
              {page} / {Math.ceil(total / pageSize)}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= Math.ceil(total / pageSize)}
              onClick={() => setPage((p) => p + 1)}
            >
              הבא
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
