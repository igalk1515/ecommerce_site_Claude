'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api-client';
import { formatPrice, formatDate, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils';
import { Search } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: '', label: 'כל הסטטוסים' },
  { value: 'PENDING', label: 'ממתין' },
  { value: 'PAID', label: 'שולם' },
  { value: 'FULFILLED', label: 'נשלח' },
  { value: 'CANCELED', label: 'בוטל' },
  { value: 'REFUNDED', label: 'הוחזר' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const pageSize = 20;

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const res = await api.adminGetOrders({
        page,
        pageSize,
        search: search || undefined,
        status: status || undefined,
      });
      setOrders(res.data ?? []);
      setTotal(res.total ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, [page, search, status]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">הזמנות ({total})</h1>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="חפש לפי מספר הזמנה או אימייל..."
            className="pr-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-right">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">#הזמנה</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">לקוח</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">פריטים</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">סכום</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">משלוח</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">סטטוס</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">תאריך</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">טוען...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">לא נמצאו הזמנות</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${order.id}`} className="font-mono text-sm text-primary hover:underline font-medium">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm">{order.email}</td>
                    <td className="px-4 py-3 text-sm text-center">{order.items?.length ?? 0}</td>
                    <td className="px-4 py-3 text-sm font-medium">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3 text-sm">
                      {order.shippingMethod === 'pickup' ? 'איסוף' : 'משלוח'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${order.id}`} className="text-sm text-primary hover:underline">
                        פרטים
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {total > pageSize && (
          <div className="flex items-center justify-center gap-2 border-t p-4">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>הקודם</Button>
            <span className="text-sm text-muted-foreground">{page} / {Math.ceil(total / pageSize)}</span>
            <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage((p) => p + 1)}>הבא</Button>
          </div>
        )}
      </div>
    </div>
  );
}
