import type { FastifyInstance } from 'fastify';
import { AddToCartSchema, UpdateCartItemSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import crypto from 'crypto';

const CART_COOKIE = 'zs_cart_id';

// ── Full include — used only for the final cart response ─────────────────────
const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { position: 'asc' as const }, take: 1 },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'asc' as const },
  },
};

// ── Lightweight select — just what we need to do mutations ───────────────────
// Avoids fetching the heavy variant→product→images join before every mutation.
const lightCartSelect = {
  id: true,
  sessionId: true,
  items: {
    select: {
      id: true,
      variantId: true,
      quantity: true,
    },
    orderBy: { createdAt: 'asc' as const },
  },
} as const;

function formatCart(cart: any) {
  return {
    id: cart.id,
    sessionId: cart.sessionId,
    items: cart.items.map((item: any) => ({
      id: item.id,
      variantId: item.variantId,
      quantity: item.quantity,
      price: item.variant.price,
      compareAtPrice: item.variant.compareAtPrice,
      productId: item.variant.productId,
      productName: item.variant.product.name,
      slug: item.variant.product.slug,
      size: item.variant.size,
      color: item.variant.color,
      sku: item.variant.sku,
      imageUrl: item.variant.product.images[0]?.publicUrl ?? null,
    })),
  };
}

// Returns a lightweight cart object (id + slim items) for use in mutations.
// This avoids the heavy variant→product→images join on every write.
async function getOrCreateCart(request: any, reply: any) {
  let sessionId = request.cookies[CART_COOKIE];

  if (sessionId) {
    const cart = await prisma.cart.findUnique({
      where: { sessionId },
      select: lightCartSelect,
    });
    if (cart) return cart;
  }

  // Create new cart
  sessionId = crypto.randomUUID();
  const cart = await prisma.cart.create({
    data: { sessionId },
    select: lightCartSelect,
  });

  reply.setCookie(CART_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  return cart;
}

// Fetch the full cart with all display data (one heavy query, called once per handler).
async function fetchFullCart(cartId: string) {
  return prisma.cart.findUnique({
    where: { id: cartId },
    include: cartInclude,
  });
}

export async function cartRoutes(fastify: FastifyInstance) {
  // GET /cart
  fastify.get('/cart', async (request, reply) => {
    const cart = await getOrCreateCart(request, reply);
    const fullCart = await fetchFullCart(cart.id);
    return { data: formatCart(fullCart!) };
  });

  // POST /cart/items
  fastify.post('/cart/items', async (request, reply) => {
    const result = AddToCartSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    const { variantId, quantity } = result.data;

    // Verify variant exists and has stock
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) return reply.status(404).send({ error: 'גרסה לא נמצאה' });
    if (variant.stock < quantity) {
      return reply.status(400).send({ error: 'אין מספיק מלאי' });
    }

    // Lightweight fetch — no heavy joins needed yet
    const cart = await getOrCreateCart(request, reply);

    // Upsert cart item
    const existingItem = cart.items.find((i: any) => i.variantId === variantId);
    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (newQty > variant.stock) {
        return reply.status(400).send({ error: 'אין מספיק מלאי' });
      }
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, variantId, quantity },
      });
    }

    // Single heavy fetch at the end — returns authoritative data to client
    const updatedCart = await fetchFullCart(cart.id);
    return { data: formatCart(updatedCart!) };
  });

  // PUT /cart/items/:itemId
  fastify.put('/cart/items/:itemId', async (request, reply) => {
    const { itemId } = request.params as { itemId: string };
    const result = UpdateCartItemSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    const { quantity } = result.data;
    // Lightweight fetch to verify the item belongs to this cart
    const cart = await getOrCreateCart(request, reply);
    const item = cart.items.find((i: any) => i.id === itemId);
    if (!item) return reply.status(404).send({ error: 'פריט לא נמצא בעגלה' });

    if (quantity === 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
    } else {
      const variant = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
      if (variant && quantity > variant.stock) {
        return reply.status(400).send({ error: 'אין מספיק מלאי' });
      }
      await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
    }

    const updatedCart = await fetchFullCart(cart.id);
    return { data: formatCart(updatedCart!) };
  });

  // DELETE /cart/items/:itemId
  fastify.delete('/cart/items/:itemId', async (request, reply) => {
    const { itemId } = request.params as { itemId: string };
    // Lightweight fetch to verify the item belongs to this cart
    const cart = await getOrCreateCart(request, reply);
    const item = cart.items.find((i: any) => i.id === itemId);
    if (!item) return reply.status(404).send({ error: 'פריט לא נמצא בעגלה' });

    await prisma.cartItem.delete({ where: { id: itemId } });

    const updatedCart = await fetchFullCart(cart.id);
    return { data: formatCart(updatedCart!) };
  });

  // DELETE /cart (clear cart)
  fastify.delete('/cart', async (request, reply) => {
    const cart = await getOrCreateCart(request, reply);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return { data: { success: true } };
  });
}
