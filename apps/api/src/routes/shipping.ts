import type { FastifyInstance } from 'fastify';
import { ShippingSettingsSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

export async function shippingRoutes(fastify: FastifyInstance) {
  // GET /shipping/settings (public)
  fastify.get('/shipping/settings', async () => {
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

  // PUT /shipping/settings (admin)
  fastify.put('/shipping/settings', { preHandler: requireAdmin }, async (request, reply) => {
    const result = ShippingSettingsSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    const existing = await prisma.shippingSettings.findFirst();
    const settings = existing
      ? await prisma.shippingSettings.update({ where: { id: existing.id }, data: result.data })
      : await prisma.shippingSettings.create({ data: result.data });

    return { data: settings };
  });
}
