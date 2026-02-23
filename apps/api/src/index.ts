import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import multipart from '@fastify/multipart';

import { authRoutes } from './routes/auth.js';
import { categoryRoutes } from './routes/categories.js';
import { brandRoutes } from './routes/brands.js';
import { productRoutes } from './routes/products.js';
import { cartRoutes } from './routes/cart.js';
import { checkoutRoutes } from './routes/checkout.js';
import { orderRoutes } from './routes/orders.js';
import { uploadRoutes } from './routes/upload.js';
import { shippingRoutes } from './routes/shipping.js';
import { stripeWebhookRoutes } from './routes/stripe-webhook.js';

const PORT = Number(process.env.PORT ?? 4000);
const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:3000';

async function build() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'error' : 'info',
    },
  });

  // ─── Plugins ─────────────────────────────────────────────────────────────
  await fastify.register(cors, {
    origin: [FRONTEND_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  await fastify.register(cookie, {
    secret: process.env.JWT_SECRET ?? 'cookie-secret-change-in-production',
  });

  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET ?? 'jwt-secret-change-in-production',
    cookie: { cookieName: 'admin_token', signed: false },
  });

  await fastify.register(rateLimit, {
    global: false,
    max: 100,
    timeWindow: '1 minute',
  });

  await fastify.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  });

  // ─── Rate limit auth endpoints ─────────────────────────────────────────
  fastify.addHook('onRoute', (routeOptions) => {
    if (routeOptions.url === '/auth/login') {
      routeOptions.config = {
        ...routeOptions.config,
        rateLimit: { max: 10, timeWindow: '1 minute' },
      };
    }
  });

  // ─── Routes ──────────────────────────────────────────────────────────────
  // Health check
  fastify.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  await fastify.register(authRoutes);
  await fastify.register(categoryRoutes);
  await fastify.register(brandRoutes);
  await fastify.register(productRoutes);
  await fastify.register(cartRoutes);
  await fastify.register(checkoutRoutes);
  await fastify.register(orderRoutes);
  await fastify.register(uploadRoutes);
  await fastify.register(shippingRoutes);
  await fastify.register(stripeWebhookRoutes);

  return fastify;
}

async function main() {
  const fastify = await build();
  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`\n🚀 API server running on http://localhost:${PORT}\n`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

main();
