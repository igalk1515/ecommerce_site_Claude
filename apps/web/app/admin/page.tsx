'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Package, TrendingUp, Clock } from 'lucide-react';
import { api } from '@/lib/api-client';
import { formatPrice, formatDate, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils';

function StatCard({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: any; color: string }) {
  return (
    <div className={`rounded-xl border bg-white p-6 shadow-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-3xl font-black">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.adminGetStats(),
      api.adminGetOrders({ pageSize: 5 }),
    ]).then(([statsRes, ordersRes]) => {
      setStats(statsRes.data);
      setRecentOrders(ordersRes.data ?? []);
    }).catch(console.error).finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="סה&quot;כ הכנסות"
          value={stats ? formatPrice(stats.totalRevenue) : '—'}
          icon={TrendingUp}
          color="bg-green-500"
        />
        <StatCard
          title="הזמנות כולל"
          value={stats?.totalOrders ?? '—'}
          icon={ShoppingBag}
          color="bg-blue-500"
        />
        <StatCard
          title="ממתין לאישור"
          value={stats?.pendingOrders ?? '—'}
          icon={Clock}
          color="bg-yellow-500"
        />
        <StatCard
          title="מוצרים פעילים"
          value={stats?.totalProducts ?? '—'}
          icon={Package}
          color="bg-purple-500"
        />
      </div>

      {/* Recent Orders */}
      <div className="rounded-xl border bg-white shadow-sm">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold">הזמנות אחרונות</h2>
          <Link href="/admin/orders" className="text-sm text-primary hover:underline">
            ראה הכל
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-right">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">#הזמנה</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">לקוח</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">סכום</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">סטטוס</th>
                <th className="px-6 py-3 text-xs font-semibold text-muted-foreground">תאריך</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    אין הזמנות עדיין
                  </td>
                </tr>
              ) : (
                recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-mono text-sm text-primary hover:underline">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm">{order.email}</td>
                    <td className="px-6 py-4 text-sm font-medium">{formatPrice(order.total)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
