import type { FastifyInstance } from 'fastify';
import { CategorySchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

export async function categoryRoutes(fastify: FastifyInstance) {
  // GET /categories
  fastify.get('/categories', async () => {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { position: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return { data: categories };
  });

  // GET /categories/all (admin - includes inactive)
  fastify.get('/categories/all', { preHandler: requireAdmin }, async () => {
    const categories = await prisma.category.findMany({
      orderBy: { position: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return { data: categories };
  });

  // POST /categories (admin)
  fastify.post('/categories', { preHandler: requireAdmin }, async (request, reply) => {
    const result = CategorySchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }
    const category = await prisma.category.create({ data: result.data });
    return reply.status(201).send({ data: category });
  });

  // PUT /categories/:id (admin)
  fastify.put('/categories/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = CategorySchema.partial().safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }
    try {
      const category = await prisma.category.update({ where: { id }, data: result.data });
      return { data: category };
    } catch {
      return reply.status(404).send({ error: 'קטגוריה לא נמצאה' });
    }
  });

  // DELETE /categories/:id (admin)
  fastify.delete('/categories/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      await prisma.category.delete({ where: { id } });
      return { data: { success: true } };
    } catch {
      return reply.status(404).send({ error: 'קטגוריה לא נמצאה' });
    }
  });
}
