'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api-client';
import { Loader2, Plus, Edit, Trash2, Check, X } from 'lucide-react';

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', logoUrl: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await api.adminGetBrands();
      setBrands(res.data ?? []);
    } finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      if (editingId) {
        await api.adminUpdateBrand(editingId, { ...form, slug: form.slug || autoSlug(form.name) });
      } else {
        await api.adminCreateBrand({ ...form, slug: form.slug || autoSlug(form.name) });
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ name: '', slug: '', logoUrl: '' });
      load();
    } catch (err: any) {
      setError(err.message);
    } finally { setIsSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`למחוק את מותג "${name}"?`)) return;
    try {
      await api.adminDeleteBrand(id);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">מותגים</h1>
        <Button onClick={() => { setShowForm(true); setEditingId(null); setForm({ name: '', slug: '', logoUrl: '' }); }}>
          <Plus className="ml-2 h-4 w-4" /> מותג חדש
        </Button>
      </div>

      {showForm && (
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-bold mb-4">{editingId ? 'ערוך מותג' : 'מותג חדש'}</h2>
          <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="brandName">שם *</Label>
              <Input id="brandName" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: f.slug || autoSlug(e.target.value) }))} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="brandSlug">Slug *</Label>
              <Input id="brandSlug" required value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="mt-1" dir="ltr" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="logoUrl">URL לוגו</Label>
              <Input id="logoUrl" type="url" value={form.logoUrl} onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))} className="mt-1" dir="ltr" />
            </div>
            {error && <p className="sm:col-span-2 text-sm text-destructive">{error}</p>}
            <div className="sm:col-span-2 flex gap-3">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Check className="ml-2 h-4 w-4" />}שמור
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                <X className="ml-2 h-4 w-4" />ביטול
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-xl border bg-white overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 text-right">
            <tr>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">שם</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Slug</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">מוצרים</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">פעולות</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">טוען...</td></tr>
            ) : brands.map((brand) => (
              <tr key={brand.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-sm">{brand.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{brand.slug}</td>
                <td className="px-4 py-3 text-sm text-center">{brand._count?.products ?? 0}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setForm({ name: brand.name, slug: brand.slug, logoUrl: brand.logoUrl ?? '' }); setEditingId(brand.id); setShowForm(true); }} className="rounded p-1.5 hover:bg-accent"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(brand.id, brand.name)} className="rounded p-1.5 text-gray-400 hover:text-destructive hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
