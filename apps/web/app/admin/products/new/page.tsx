'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api-client';
import { Loader2, Plus, Trash2 } from 'lucide-react';

interface VariantRow {
  size: string;
  color: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: string;
}

const emptyVariant = (): VariantRow => ({
  size: '', color: '', sku: '', price: '', compareAtPrice: '', stock: '0',
});

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()]);

  const [form, setForm] = useState({
    name: '', slug: '', description: '', categoryId: '', brandId: '', isActive: true,
  });

  useEffect(() => {
    Promise.all([api.adminGetCategories(), api.adminGetBrands()])
      .then(([cats, brds]) => {
        setCategories(cats.data ?? []);
        setBrands(brds.data ?? []);
      })
      .catch(console.error);
  }, []);

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/--+/g, '-');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await api.adminCreateProduct({
        ...form,
        variants: variants.map((v) => ({
          size: v.size || null,
          color: v.color || null,
          sku: v.sku,
          price: Math.round(Number(v.price) * 100),
          compareAtPrice: v.compareAtPrice ? Math.round(Number(v.compareAtPrice) * 100) : null,
          stock: Number(v.stock),
        })),
      });
      router.push('/admin/products');
    } catch (err: any) {
      setError(err.message ?? 'שגיאה ביצירת מוצר');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">מוצר חדש</h1>
        <Button variant="outline" onClick={() => router.back()}>ביטול</Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="rounded-xl border bg-white p-6 space-y-4">
          <h2 className="font-bold text-lg">פרטים בסיסיים</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="name">שם המוצר *</Label>
              <Input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({
                  ...f,
                  name: e.target.value,
                  slug: f.slug || autoSlug(e.target.value),
                }))}
                placeholder="חולצת ריצה נייקי"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                required
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="nike-running-shirt"
                className="mt-1"
                dir="ltr"
              />
            </div>
            <div>
              <Label htmlFor="isActive">סטטוס</Label>
              <select
                id="isActive"
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.isActive ? 'true' : 'false'}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'true' }))}
              >
                <option value="true">פעיל</option>
                <option value="false">מושבת</option>
              </select>
            </div>
            <div>
              <Label htmlFor="categoryId">קטגוריה *</Label>
              <select
                id="categoryId"
                required
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              >
                <option value="">בחר קטגוריה</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="brandId">מותג</Label>
              <select
                id="brandId"
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.brandId}
                onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value }))}
              >
                <option value="">ללא מותג</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="description">תיאור</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="תיאור המוצר..."
                className="mt-1"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="rounded-xl border bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">גרסאות (מידות / צבעים)</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setVariants((v) => [...v, emptyVariant()])}
            >
              <Plus className="ml-1 h-4 w-4" /> הוסף גרסה
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-right font-medium">מידה</th>
                  <th className="px-3 py-2 text-right font-medium">צבע</th>
                  <th className="px-3 py-2 text-right font-medium">SKU *</th>
                  <th className="px-3 py-2 text-right font-medium">מחיר (₪) *</th>
                  <th className="px-3 py-2 text-right font-medium">מחיר מקורי (₪)</th>
                  <th className="px-3 py-2 text-right font-medium">מלאי</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {variants.map((v, i) => (
                  <tr key={i}>
                    <td className="px-2 py-2"><Input value={v.size} onChange={(e) => setVariants((arr) => arr.map((r, j) => j === i ? { ...r, size: e.target.value } : r))} placeholder="M" className="h-8 text-xs" /></td>
                    <td className="px-2 py-2"><Input value={v.color} onChange={(e) => setVariants((arr) => arr.map((r, j) => j === i ? { ...r, color: e.target.value } : r))} placeholder="שחור" className="h-8 text-xs" /></td>
                    <td className="px-2 py-2"><Input required value={v.sku} onChange={(e) => setVariants((arr) => arr.map((r, j) => j === i ? { ...r, sku: e.target.value } : r))} placeholder="PROD-M-BLK" className="h-8 text-xs" dir="ltr" /></td>
                    <td className="px-2 py-2"><Input required type="number" value={v.price} onChange={(e) => setVariants((arr) => arr.map((r, j) => j === i ? { ...r, price: e.target.value } : r))} placeholder="149" className="h-8 text-xs" min="0" step="0.01" /></td>
                    <td className="px-2 py-2"><Input type="number" value={v.compareAtPrice} onChange={(e) => setVariants((arr) => arr.map((r, j) => j === i ? { ...r, compareAtPrice: e.target.value } : r))} placeholder="199" className="h-8 text-xs" min="0" step="0.01" /></td>
                    <td className="px-2 py-2"><Input type="number" value={v.stock} onChange={(e) => setVariants((arr) => arr.map((r, j) => j === i ? { ...r, stock: e.target.value } : r))} className="h-8 text-xs w-20" min="0" /></td>
                    <td className="px-2 py-2">
                      {variants.length > 1 && (
                        <button type="button" onClick={() => setVariants((arr) => arr.filter((_, j) => j !== i))} className="text-gray-400 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {error && (
          <p className="text-sm text-destructive rounded-md bg-red-50 p-3" role="alert">{error}</p>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} className="min-w-32">
            {isLoading ? <><Loader2 className="ml-2 h-4 w-4 animate-spin" /> שומר...</> : 'צור מוצר'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>ביטול</Button>
        </div>
      </form>
    </div>
  );
}
