import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice, formatDate, getOrderStatusLabel } from '@/lib/utils';

export const metadata: Metadata = { title: 'הזמנה התקבלה!' };

async function getOrder(orderNumber: string) {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const res = await fetch(`${API_URL}/orders/by-number/${orderNumber}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data ?? null;
  } catch {
    return null;
  }
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const orderNumber = searchParams.order;
  const order = orderNumber ? await getOrder(orderNumber) : null;

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
      <div className="rounded-2xl border bg-white p-8 shadow-sm">
        <CheckCircle className="mx-auto h-20 w-20 text-green-500 mb-6" />
        <h1 className="text-3xl font-black mb-3">הזמנתך התקבלה! 🎉</h1>
        <p className="text-muted-foreground mb-8">
          תודה על הקנייה! שלחנו אישור לכתובת האימייל שלך.
        </p>

        {order && (
          <div className="rounded-xl border bg-gray-50 p-6 text-right mb-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">מספר הזמנה</span>
              <span className="font-bold font-mono">{order.orderNumber}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">תאריך</span>
              <span className="font-medium">{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">סטטוס</span>
              <span className="font-medium">{getOrderStatusLabel(order.status)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">שיטת משלוח</span>
              <span className="font-medium">
                {order.shippingMethod === 'pickup' ? 'איסוף עצמי' : 'משלוח לבית'}
              </span>
            </div>
            {order.address && (
              <div className="flex items-start justify-between">
                <span className="text-muted-foreground text-sm">כתובת</span>
                <div className="text-start font-medium text-sm">
                  <p>{order.address.name}</p>
                  <p>{order.address.street}, {order.address.city}</p>
                </div>
              </div>
            )}

            <div className="border-t pt-4 space-y-2">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.name}
                    {item.size && ` (${item.size})`}
                    {item.color && ` - ${item.color}`}
                    {' ×'}{item.quantity}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-1.5 text-sm">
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
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg">
            <Link href="/products">המשך לקנות</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">חזור לדף הבית</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
