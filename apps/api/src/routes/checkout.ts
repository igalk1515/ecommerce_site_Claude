import type { FastifyInstance } from 'fastify';
import { CheckoutSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import { stripeProvider } from '../lib/stripe.js';
import { sendOrderConfirmation } from '../lib/email.js';

const CART_COOKIE = 'zs_cart_id';

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ZS-${ts}-${rand}`;
}

export async function checkoutRoutes(fastify: FastifyInstance) {
  // POST /checkout/intent — create Stripe PaymentIntent
  fastify.post('/checkout/intent', async (request, reply) => {
    const result = CheckoutSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    const sessionId = request.cookies[CART_COOKIE];
    if (!sessionId) return reply.status(400).send({ error: 'עגלה ריקה' });

    const cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            variant: { include: { product: true } },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return reply.status(400).send({ error: 'עגלה ריקה' });
    }

    // Calculate totals
    const subtotal = cart.items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);

    // Get shipping settings
    const shipping = await prisma.shippingSettings.findFirst();
    let shippingCost = 0;

    if (result.data.shippingMethod === 'delivery') {
      shippingCost = shipping?.deliveryPrice ?? 2900;
      if (subtotal >= (shipping?.freeShippingThreshold ?? 30000)) {
        shippingCost = 0;
      }
    }

    const total = subtotal + shippingCost;

    // Create PaymentIntent
    const { clientSecret, paymentIntentId } = await stripeProvider.createPaymentIntent({
      amount: total,
      currency: 'ils',
      metadata: {
        cartId: cart.id,
        sessionId: cart.sessionId,
        email: result.data.email,
      },
    });

    // Save checkout data temporarily in metadata (store in request body for now)
    // The actual order is created in the webhook or confirm endpoint
    return {
      data: {
        clientSecret,
        paymentIntentId,
        subtotal,
        shippingCost,
        total,
      },
    };
  });

  // POST /checkout/confirm — called after successful payment
  fastify.post('/checkout/confirm', async (request, reply) => {
    const body = request.body as any;
    const { paymentIntentId, checkoutData } = body;

    const result = CheckoutSchema.safeParse(checkoutData);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    const sessionId = request.cookies[CART_COOKIE];
    if (!sessionId) return reply.status(400).send({ error: 'עגלה ריקה' });

    const cart = await prisma.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            variant: { include: { product: { include: { images: { orderBy: { position: 'asc' }, take: 1 } } } } },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return reply.status(400).send({ error: 'עגלה ריקה' });
    }

    const subtotal = cart.items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
    const shipping = await prisma.shippingSettings.findFirst();
    let shippingCost = 0;
    if (result.data.shippingMethod === 'delivery') {
      shippingCost = shipping?.deliveryPrice ?? 2900;
      if (subtotal >= (shipping?.freeShippingThreshold ?? 30000)) shippingCost = 0;
    }
    const total = subtotal + shippingCost;

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        status: 'PAID',
        email: result.data.email,
        phone: result.data.phone,
        subtotal,
        shippingCost,
        total,
        shippingMethod: result.data.shippingMethod,
        paymentIntentId: paymentIntentId ?? null,
        notes: result.data.notes,
        items: {
          create: cart.items.map((item) => ({
            variantId: item.variantId,
            productId: item.variant.productId,
            name: item.variant.product.name,
            sku: item.variant.sku,
            size: item.variant.size,
            color: item.variant.color,
            price: item.variant.price,
            quantity: item.quantity,
          })),
        },
        ...(result.data.shippingMethod === 'delivery' && result.data.address
          ? {
              address: {
                create: {
                  name: result.data.address.name,
                  phone: result.data.address.phone,
                  street: result.data.address.street,
                  city: result.data.address.city,
                  zip: result.data.address.zip,
                },
              },
            }
          : {}),
      },
      include: {
        items: true,
        address: true,
      },
    });

    // Deduct stock
    for (const item of cart.items) {
      await prisma.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Clear cart
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    reply.clearCookie(CART_COOKIE, { path: '/' });

    // Send confirmation email
    await sendOrderConfirmation(order as any);

    return { data: { orderId: order.id, orderNumber: order.orderNumber } };
  });

  // GET /checkout/shipping-settings
  fastify.get('/checkout/shipping-settings', async () => {
    const settings = await prisma.shippingSettings.findFirst();
    return {
      data: settings ?? {
        pickupEnabled: true,
        pickupAddress: 'לא הוגדר',
        deliveryPrice: 2900,
        freeShippingThreshold: 30000,
        slaText: '3-5 ימי עסקים',
      },
    };
  });

  // GET /orders/:orderNumber (public - order confirmation)
  fastify.get('/orders/by-number/:orderNumber', async (request, reply) => {
    const { orderNumber } = request.params as { orderNumber: string };
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true, address: true },
    });
    if (!order) return reply.status(404).send({ error: 'הזמנה לא נמצאה' });
    return { data: order };
  });
}
