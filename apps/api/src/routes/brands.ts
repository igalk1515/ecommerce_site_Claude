import type { FastifyInstance } from 'fastify';
import { BrandSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

export async function brandRoutes(fastify: FastifyInstance) {
  // GET /brands
  fastify.get('/brands', async () => {
    const brands = await prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return { data: brands };
  });

  // GET /brands/all (admin)
  fastify.get('/brands/all', { preHandler: requireAdmin }, async () => {
    const brands = await prisma.brand.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return { data: brands };
  });

  // POST /brands (admin)
  fastify.post('/brands', { preHandler: requireAdmin }, async (request, reply) => {
    const result = BrandSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }
    const brand = await prisma.brand.create({ data: result.data });
    return reply.status(201).send({ data: brand });
  });

  // PUT /brands/:id (admin)
  fastify.put('/brands/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = BrandSchema.partial().safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }
    try {
      const brand = await prisma.brand.update({ where: { id }, data: result.data });
      return { data: brand };
    } catch {
      return reply.status(404).send({ error: 'מותג לא נמצא' });
    }
  });

  // DELETE /brands/:id (admin)
  fastify.delete('/brands/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      await prisma.brand.delete({ where: { id } });
      return { data: { success: true } };
    } catch {
      return reply.status(404).send({ error: 'מותג לא נמצא' });
    }
  });
}
