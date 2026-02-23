'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import { formatPrice, formatDate, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils';
import { ArrowRight, Loader2 } from 'lucide-react';

const STATUS_OPTIONS = ['PENDING', 'PAID', 'FULFILLED', 'CANCELED', 'REFUNDED'];

export default function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    api.adminGetOrder(params.id)
      .then((res) => {
        setOrder(res.data);
        setSelectedStatus(res.data.status);
      })
      .catch(() => router.push('/admin/orders'))
      .finally(() => setIsLoading(false));
  }, [params.id, router]);

  const handleStatusUpdate = async () => {
    if (selectedStatus === order?.status) return;
    setIsUpdating(true);
    try {
      const res = await api.adminUpdateOrderStatus(params.id, selectedStatus);
      setOrder(res.data);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  if (!order) return null;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowRight className="h-4 w-4 ml-1 rtl-flip" />
          חזור
        </Button>
        <h1 className="text-xl font-bold">הזמנה #{order.orderNumber}</h1>
        <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${getOrderStatusColor(order.status)}`}>
          {getOrderStatusLabel(order.status)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Order details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="rounded-xl border bg-white p-6">
            <h2 className="font-bold mb-4">פריטים</h2>
            <div className="space-y-3">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {[item.size && `מידה: ${item.size}`, item.color && `צבע: ${item.color}`, `SKU: ${item.sku}`].filter(Boolean).join(' | ')}
                    </p>
                  </div>
                  <div className="text-start">
                    <p className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                    <p className="text-xs text-muted-foreground">{formatPrice(item.price)} × {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">סכום ביניים</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">משלוח</span>
                <span>{order.shippingCost === 0 ? 'חינם' : formatPrice(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1">
                <span>סה&quot;כ</span>
                <span className="text-primary">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Address */}
          {order.address && (
            <div className="rounded-xl border bg-white p-6">
              <h2 className="font-bold mb-3">כתובת למשלוח</h2>
              <div className="text-sm space-y-1">
                <p className="font-medium">{order.address.name}</p>
                <p>{order.address.street}</p>
                <p>{order.address.city}{order.address.zip ? `, ${order.address.zip}` : ''}</p>
                <p>{order.address.phone}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer info */}
          <div className="rounded-xl border bg-white p-6">
            <h2 className="font-bold mb-3">פרטי לקוח</h2>
            <div className="text-sm space-y-1">
              <p><span className="text-muted-foreground">אימייל: </span>{order.email}</p>
              {order.phone && <p><span className="text-muted-foreground">טלפון: </span>{order.phone}</p>}
              <p><span className="text-muted-foreground">שיטת משלוח: </span>{order.shippingMethod === 'pickup' ? 'איסוף עצמי' : 'משלוח לבית'}</p>
              <p><span className="text-muted-foreground">תאריך: </span>{formatDate(order.createdAt)}</p>
              {order.paymentIntentId && (
                <p className="font-mono text-xs text-muted-foreground mt-2">
                  PI: {order.paymentIntentId}
                </p>
              )}
            </div>
          </div>

          {/* Update status */}
          <div className="rounded-xl border bg-white p-6">
            <h2 className="font-bold mb-3">עדכון סטטוס</h2>
            <select
              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm mb-3"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{getOrderStatusLabel(s)}</option>
              ))}
            </select>
            <Button
              className="w-full"
              onClick={handleStatusUpdate}
              disabled={isUpdating || selectedStatus === order.status}
            >
              {isUpdating ? <><Loader2 className="ml-2 h-4 w-4 animate-spin" /> מעדכן...</> : 'עדכן סטטוס'}
            </Button>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="rounded-xl border bg-white p-6">
              <h2 className="font-bold mb-2">הערות</h2>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
