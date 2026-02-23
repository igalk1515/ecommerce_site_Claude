import type { FastifyInstance } from 'fastify';
import { OrderStatusUpdateSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

export async function orderRoutes(fastify: FastifyInstance) {
  const orderInclude = {
    items: true,
    address: true,
  };

  // GET /admin/orders (admin)
  fastify.get('/admin/orders', { preHandler: requireAdmin }, async (request) => {
    const q = request.query as Record<string, string>;
    const page = Math.max(1, Number(q.page ?? 1));
    const pageSize = Math.min(50, Math.max(1, Number(q.pageSize ?? 20)));

    const where: any = {};
    if (q.status) where.status = q.status;
    if (q.search) {
      where.OR = [
        { orderNumber: { contains: q.search, mode: 'insensitive' } },
        { email: { contains: q.search, mode: 'insensitive' } },
      ];
    }

    const [total, orders] = await prisma.$transaction([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return { data: orders, total, page, pageSize };
  });

  // GET /admin/orders/:id (admin)
  fastify.get('/admin/orders/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const order = await prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    if (!order) return reply.status(404).send({ error: 'הזמנה לא נמצאה' });
    return { data: order };
  });

  // PATCH /admin/orders/:id/status (admin)
  fastify.patch('/admin/orders/:id/status', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = OrderStatusUpdateSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    try {
      const order = await prisma.order.update({
        where: { id },
        data: { status: result.data.status },
        include: orderInclude,
      });
      return { data: order };
    } catch {
      return reply.status(404).send({ error: 'הזמנה לא נמצאה' });
    }
  });

  // GET /admin/dashboard/stats
  fastify.get('/admin/dashboard/stats', { preHandler: requireAdmin }, async () => {
    const [totalOrders, totalRevenue, pendingOrders, totalProducts] = await prisma.$transaction([
      prisma.order.count({ where: { status: { not: 'CANCELED' } } }),
      prisma.order.aggregate({
        where: { status: { in: ['PAID', 'FULFILLED'] } },
        _sum: { total: true },
      }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.product.count({ where: { isActive: true } }),
    ]);

    return {
      data: {
        totalOrders,
        totalRevenue: totalRevenue._sum.total ?? 0,
        pendingOrders,
        totalProducts,
      },
    };
  });
}
