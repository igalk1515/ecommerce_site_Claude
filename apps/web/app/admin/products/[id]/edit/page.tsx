'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api-client';
import { formatPrice } from '@/lib/utils';
import { Loader2, Trash2, Upload, ArrowRight } from 'lucide-react';

export default function AdminProductEditPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState({
    name: '', slug: '', description: '', categoryId: '', brandId: '', isActive: true,
  });

  useEffect(() => {
    Promise.all([
      api.adminGetProduct(params.id),
      api.adminGetCategories(),
      api.adminGetBrands(),
    ]).then(([prod, cats, brds]) => {
      const p = prod.data;
      setProduct(p);
      setForm({
        name: p.name,
        slug: p.slug,
        description: p.description ?? '',
        categoryId: p.categoryId,
        brandId: p.brandId ?? '',
        isActive: p.isActive,
      });
      setCategories(cats.data ?? []);
      setBrands(brds.data ?? []);
    }).catch(() => router.push('/admin/products'))
      .finally(() => setIsLoading(false));
  }, [params.id, router]);

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await api.adminUpdateProduct(params.id, form);
      setProduct(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveVariant = async (variant: any) => {
    try {
      await api.adminUpdateVariant(params.id, variant.id, {
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        price: Math.round(Number(variant.priceDisplay ?? variant.price / 100) * 100),
        compareAtPrice: variant.compareAtPriceDisplay ? Math.round(Number(variant.compareAtPriceDisplay) * 100) : null,
        stock: Number(variant.stock),
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const res = await fetch(`${API_URL}/upload/product-image/${params.id}`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (!res.ok) throw new Error('שגיאה בהעלאה');
      const data = await res.json();
      setProduct((p: any) => ({ ...p, images: [...(p.images ?? []), data.data] }));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm('למחוק תמונה זו?')) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      await fetch(`${API_URL}/upload/product-image/${imageId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      setProduct((p: any) => ({ ...p, images: p.images.filter((i: any) => i.id !== imageId) }));
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (isLoading) return (
    <div className="flex justify-center py-16">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );

  if (!product) return null;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowRight className="h-4 w-4 ml-1 rtl-flip" />
          חזור
        </Button>
        <h1 className="text-xl font-bold">ערוך מוצר: {product.name}</h1>
        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
          {product.isActive ? 'פעיל' : 'מושבת'}
        </span>
      </div>

      {/* Basic info */}
      <div className="rounded-xl border bg-white p-6">
        <h2 className="font-bold mb-4">פרטים בסיסיים</h2>
        <form onSubmit={handleSaveInfo} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">שם המוצר</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="mt-1" dir="ltr" />
          </div>
          <div>
            <Label>סטטוס</Label>
            <select className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.isActive ? 'true' : 'false'} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'true' }))}>
              <option value="true">פעיל</option>
              <option value="false">מושבת</option>
            </select>
          </div>
          <div>
            <Label>קטגוריה</Label>
            <select className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <Label>מותג</Label>
            <select className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.brandId} onChange={(e) => setForm((f) => ({ ...f, brandId: e.target.value }))}>
              <option value="">ללא</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <Label>תיאור</Label>
            <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="mt-1" rows={3} />
          </div>
          {error && <p className="sm:col-span-2 text-sm text-destructive">{error}</p>}
          <div>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <><Loader2 className="ml-2 h-4 w-4 animate-spin" />שומר...</> : 'שמור שינויים'}
            </Button>
          </div>
        </form>
      </div>

      {/* Images */}
      <div className="rounded-xl border bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold">תמונות</h2>
          <label className={`cursor-pointer inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-accent transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            העלה תמונה
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploading} />
          </label>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {product.images?.map((img: any) => (
            <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 border">
              <Image src={img.publicUrl} alt="תמונת מוצר" fill className="object-cover" sizes="100px" />
              <button
                onClick={() => handleDeleteImage(img.id)}
                className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity text-white"
                aria-label="מחק תמונה"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
          {product.images?.length === 0 && (
            <p className="col-span-4 text-sm text-muted-foreground py-4 text-center">אין תמונות עדיין</p>
          )}
        </div>
      </div>

      {/* Variants */}
      <div className="rounded-xl border bg-white p-6">
        <h2 className="font-bold mb-4">גרסאות ({product.variants?.length ?? 0})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-right font-medium">מידה</th>
                <th className="px-3 py-2 text-right font-medium">צבע</th>
                <th className="px-3 py-2 text-right font-medium">SKU</th>
                <th className="px-3 py-2 text-right font-medium">מחיר (₪)</th>
                <th className="px-3 py-2 text-right font-medium">מחיר מקורי</th>
                <th className="px-3 py-2 text-right font-medium">מלאי</th>
                <th className="px-3 py-2 text-right font-medium">שמור</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {product.variants?.map((v: any) => (
                <VariantRow key={v.id} variant={v} onSave={handleSaveVariant} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function VariantRow({ variant, onSave }: { variant: any; onSave: (v: any) => void }) {
  const [local, setLocal] = useState({
    ...variant,
    priceDisplay: (variant.price / 100).toFixed(2),
    compareAtPriceDisplay: variant.compareAtPrice ? (variant.compareAtPrice / 100).toFixed(2) : '',
  });
  const [isSaving, setIsSaving] = useState(false);

  return (
    <tr>
      <td className="px-2 py-2"><Input value={local.size ?? ''} onChange={(e) => setLocal((l: any) => ({ ...l, size: e.target.value }))} className="h-8 text-xs w-20" /></td>
      <td className="px-2 py-2"><Input value={local.color ?? ''} onChange={(e) => setLocal((l: any) => ({ ...l, color: e.target.value }))} className="h-8 text-xs w-24" /></td>
      <td className="px-2 py-2"><Input value={local.sku} onChange={(e) => setLocal((l: any) => ({ ...l, sku: e.target.value }))} className="h-8 text-xs w-32" dir="ltr" /></td>
      <td className="px-2 py-2"><Input type="number" value={local.priceDisplay} onChange={(e) => setLocal((l: any) => ({ ...l, priceDisplay: e.target.value }))} className="h-8 text-xs w-24" min="0" step="0.01" /></td>
      <td className="px-2 py-2"><Input type="number" value={local.compareAtPriceDisplay} onChange={(e) => setLocal((l: any) => ({ ...l, compareAtPriceDisplay: e.target.value }))} className="h-8 text-xs w-24" min="0" step="0.01" /></td>
      <td className="px-2 py-2"><Input type="number" value={local.stock} onChange={(e) => setLocal((l: any) => ({ ...l, stock: e.target.value }))} className="h-8 text-xs w-20" min="0" /></td>
      <td className="px-2 py-2">
        <Button
          size="sm"
          variant="outline"
          className="h-8 text-xs px-2"
          disabled={isSaving}
          onClick={async () => {
            setIsSaving(true);
            await onSave(local).finally(() => setIsSaving(false));
          }}
        >
          {isSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : 'שמור'}
        </Button>
      </td>
    </tr>
  );
}
