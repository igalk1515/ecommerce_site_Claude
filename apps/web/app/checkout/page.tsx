'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/lib/cart-store';
import { formatPrice } from '@/lib/utils';
import { api } from '@/lib/api-client';
import { Loader2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '');

// ─── Form schema ─────────────────────────────────────────────────────────────

const CheckoutFormSchema = z.object({
  email: z.string().email('כתובת אימייל לא תקינה'),
  phone: z.string().min(9, 'מספר טלפון לא תקין').optional().or(z.literal('')),
  shippingMethod: z.enum(['pickup', 'delivery']),
  name: z.string().min(2, 'שם מלא חובה').optional().or(z.literal('')),
  street: z.string().min(3, 'כתובת חובה').optional().or(z.literal('')),
  city: z.string().min(2, 'עיר חובה').optional().or(z.literal('')),
  zip: z.string().optional(),
  notes: z.string().max(500).optional(),
});

type CheckoutFormData = z.infer<typeof CheckoutFormSchema>;

// ─── Payment Form (inner) ─────────────────────────────────────────────────────

function PaymentForm({
  formData,
  clientSecret,
  paymentIntentId,
  shippingCost,
  onSuccess,
}: {
  formData: CheckoutFormData;
  clientSecret: string;
  paymentIntentId: string;
  shippingCost: number;
  onSuccess: (orderNumber: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { items, subtotal, clearCart } = useCartStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [stripeError, setStripeError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setStripeError(null);

    // Confirm payment with Stripe
    const { error: stripeErr, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (stripeErr) {
      setStripeError(stripeErr.message ?? 'שגיאה בעיבוד התשלום');
      setIsProcessing(false);
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      // Confirm order on our backend
      try {
        const checkoutPayload = {
          email: formData.email,
          phone: formData.phone || undefined,
          shippingMethod: formData.shippingMethod,
          notes: formData.notes || undefined,
          ...(formData.shippingMethod === 'delivery'
            ? {
                address: {
                  name: formData.name!,
                  phone: formData.phone ?? formData.email,
                  street: formData.street!,
                  city: formData.city!,
                  zip: formData.zip || undefined,
                },
              }
            : {}),
        };

        const res = await api.confirmCheckout(paymentIntentId, checkoutPayload);
        clearCart();
        onSuccess(res.data.orderNumber);
      } catch (err: any) {
        setStripeError(err.message ?? 'שגיאה באישור ההזמנה');
        setIsProcessing(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border p-4 bg-white">
        <h3 className="font-semibold mb-4">פרטי תשלום</h3>
        <PaymentElement
          options={{
            layout: 'tabs',
            fields: { billingDetails: { address: 'never' } },
          }}
        />
      </div>

      {stripeError && (
        <p className="text-sm font-medium text-destructive rounded-md bg-red-50 p-3" role="alert">
          {stripeError}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full font-bold text-base h-14"
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? (
          <><Loader2 className="ml-2 h-5 w-5 animate-spin" /> מעבד תשלום...</>
        ) : (
          `שלם ${formatPrice(subtotal() + shippingCost)}`
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        🔒 תשלום מאובטח ומוצפן | Powered by Stripe
      </p>
    </form>
  );
}

// ─── Main Checkout Page ───────────────────────────────────────────────────────

export default function CheckoutPage() {
  const { items, subtotal, loadCart, initialized } = useCartStore();
  const router = useRouter();
  const [shippingSettings, setShippingSettings] = useState<any>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [shippingCost, setShippingCost] = useState(0);
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [step, setStep] = useState<'info' | 'payment'>('info');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(CheckoutFormSchema),
    defaultValues: { shippingMethod: 'delivery' },
  });

  const shippingMethod = watch('shippingMethod');

  useEffect(() => {
    if (!initialized) loadCart();
    api.getShippingSettings().then((res) => setShippingSettings(res.data)).catch(console.error);
  }, [initialized, loadCart]);

  useEffect(() => {
    if (shippingSettings) {
      if (shippingMethod === 'delivery') {
        const free = subtotal() >= (shippingSettings.freeShippingThreshold ?? 30000);
        setShippingCost(free ? 0 : (shippingSettings.deliveryPrice ?? 2900));
      } else {
        setShippingCost(0);
      }
    }
  }, [shippingMethod, shippingSettings, subtotal]);

  const onInfoSubmit = async (data: CheckoutFormData) => {
    setIsCreatingIntent(true);
    try {
      const payload = {
        email: data.email,
        phone: data.phone || undefined,
        shippingMethod: data.shippingMethod,
        notes: data.notes || undefined,
        ...(data.shippingMethod === 'delivery'
          ? {
              address: {
                name: data.name!,
                phone: data.phone ?? data.email,
                street: data.street!,
                city: data.city!,
                zip: data.zip || undefined,
              },
            }
          : {}),
      };
      const res = await api.createPaymentIntent(payload);
      setClientSecret(res.data.clientSecret);
      setPaymentIntentId(res.data.paymentIntentId);
      setShippingCost(res.data.shippingCost);
      setStep('payment');
    } catch (err: any) {
      alert(err.message ?? 'שגיאה ביצירת תשלום');
    } finally {
      setIsCreatingIntent(false);
    }
  };

  const handleOrderSuccess = useCallback((orderNumber: string) => {
    router.push(`/checkout/success?order=${orderNumber}`);
  }, [router]);

  if (!initialized) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/30 mb-4" />
        <h1 className="text-xl font-bold mb-3">העגלה שלך ריקה</h1>
        <Button asChild><Link href="/products">חזור לקנות</Link></Button>
      </div>
    );
  }

  const total = subtotal() + shippingCost;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-2xl font-bold mb-8">תשלום</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Left: Form */}
        <div className="lg:col-span-3 space-y-6">
          {step === 'info' ? (
            <form onSubmit={handleSubmit(onInfoSubmit)} className="space-y-6">
              {/* Contact info */}
              <div className="rounded-xl border bg-white p-6 space-y-4">
                <h2 className="font-bold text-lg">פרטי איש קשר</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label htmlFor="email">אימייל *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      className="mt-1"
                      dir="ltr"
                      {...register('email')}
                    />
                    {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="phone">טלפון</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="05X-XXXXXXX"
                      className="mt-1"
                      dir="ltr"
                      {...register('phone')}
                    />
                    {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
                  </div>
                </div>
              </div>

              {/* Shipping method */}
              <div className="rounded-xl border bg-white p-6 space-y-4">
                <h2 className="font-bold text-lg">שיטת משלוח</h2>
                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 has-[:checked]:border-primary transition-colors">
                    <input
                      type="radio"
                      value="delivery"
                      className="mt-0.5"
                      {...register('shippingMethod')}
                    />
                    <div>
                      <p className="font-medium">משלוח לבית</p>
                      <p className="text-sm text-muted-foreground">
                        {shippingSettings
                          ? subtotal() >= (shippingSettings.freeShippingThreshold ?? 30000)
                            ? 'חינם'
                            : formatPrice(shippingSettings.deliveryPrice ?? 2900)
                          : '...'}{' '}
                        | {shippingSettings?.slaText ?? '3-5 ימי עסקים'}
                      </p>
                    </div>
                  </label>
                  {(!shippingSettings || shippingSettings.pickupEnabled) && (
                    <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 has-[:checked]:border-primary transition-colors">
                      <input
                        type="radio"
                        value="pickup"
                        className="mt-0.5"
                        {...register('shippingMethod')}
                      />
                      <div>
                        <p className="font-medium">איסוף עצמי - חינם</p>
                        <p className="text-sm text-muted-foreground">
                          {shippingSettings?.pickupAddress ?? 'כתובת הסניף'}
                        </p>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              {/* Delivery address */}
              {shippingMethod === 'delivery' && (
                <div className="rounded-xl border bg-white p-6 space-y-4">
                  <h2 className="font-bold text-lg">כתובת למשלוח</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label htmlFor="name">שם מלא *</Label>
                      <Input id="name" placeholder="ישראל ישראלי" className="mt-1" {...register('name')} />
                      {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="street">רחוב ומספר *</Label>
                      <Input id="street" placeholder="הרצל 1" className="mt-1" {...register('street')} />
                      {errors.street && <p className="mt-1 text-xs text-destructive">{errors.street.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="city">עיר *</Label>
                      <Input id="city" placeholder="תל אביב" className="mt-1" {...register('city')} />
                      {errors.city && <p className="mt-1 text-xs text-destructive">{errors.city.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="zip">מיקוד</Label>
                      <Input id="zip" placeholder="6120201" className="mt-1" dir="ltr" {...register('zip')} />
                    </div>
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="rounded-xl border bg-white p-6">
                <Label htmlFor="notes">הערות להזמנה (אופציונלי)</Label>
                <textarea
                  id="notes"
                  rows={3}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="הוראות מיוחדות למשלוח..."
                  {...register('notes')}
                />
              </div>

              <Button type="submit" size="lg" className="w-full font-bold text-base h-14" disabled={isCreatingIntent}>
                {isCreatingIntent ? (
                  <><Loader2 className="ml-2 h-5 w-5 animate-spin" /> יוצר תשלום...</>
                ) : (
                  'המשך לתשלום'
                )}
              </Button>
            </form>
          ) : (
            clientSecret && (
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  locale: 'he',
                  appearance: { theme: 'stripe', variables: { fontFamily: 'Assistant, Arial, sans-serif' } },
                }}
              >
                <PaymentForm
                  formData={watch()}
                  clientSecret={clientSecret}
                  paymentIntentId={paymentIntentId!}
                  shippingCost={shippingCost}
                  onSuccess={handleOrderSuccess}
                />
              </Elements>
            )
          )}
        </div>

        {/* Right: Order summary */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-bold text-lg">סיכום הזמנה</h2>
            <Separator />

            <div className="space-y-3 max-h-64 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" sizes="56px" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm">👟</div>
                    )}
                    <span className="absolute -top-1 -left-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-700 text-[10px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.productName}</p>
                    {(item.size || item.color) && (
                      <p className="text-xs text-muted-foreground">
                        {[item.size, item.color].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-medium flex-shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">סכום ביניים</span>
                <span>{formatPrice(subtotal())}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">משלוח</span>
                <span>{shippingCost === 0 ? 'חינם' : formatPrice(shippingCost)}</span>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between items-center">
              <span className="font-bold">סה&quot;כ</span>
              <span className="text-xl font-black text-primary">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
