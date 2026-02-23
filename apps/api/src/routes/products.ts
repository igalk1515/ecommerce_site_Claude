import type { FastifyInstance } from 'fastify';
import { ProductSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

const productInclude = {
  category: true,
  brand: true,
  variants: { orderBy: { createdAt: 'asc' as const } },
  images: { orderBy: { position: 'asc' as const } },
};

export async function productRoutes(fastify: FastifyInstance) {
  // GET /products  (public, with filters)
  fastify.get('/products', async (request) => {
    const q = request.query as Record<string, string>;
    const page = Math.max(1, Number(q.page ?? 1));
    const pageSize = Math.min(48, Math.max(1, Number(q.pageSize ?? 24)));

    const where: any = { isActive: true };

    if (q.category) {
      where.category = { slug: q.category };
    }
    if (q.brand) {
      where.brand = { slug: q.brand };
    }
    if (q.search) {
      where.name = { contains: q.search, mode: 'insensitive' };
    }
    if (q.inStock === 'true') {
      where.variants = { some: { stock: { gt: 0 } } };
    }
    if (q.size || q.color || q.minPrice || q.maxPrice) {
      const variantWhere: any = {};
      if (q.size) variantWhere.size = q.size;
      if (q.color) variantWhere.color = q.color;
      if (q.minPrice || q.maxPrice) {
        variantWhere.price = {};
        if (q.minPrice) variantWhere.price.gte = Number(q.minPrice);
        if (q.maxPrice) variantWhere.price.lte = Number(q.maxPrice);
      }
      where.variants = { some: variantWhere };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (q.sort === 'price_asc') orderBy = { variants: { _min: { price: 'asc' } } };
    else if (q.sort === 'price_desc') orderBy = { variants: { _min: { price: 'desc' } } };
    else if (q.sort === 'name') orderBy = { name: 'asc' };

    const [total, products] = await prisma.$transaction([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: productInclude,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return { data: products, total, page, pageSize };
  });

  // GET /products/featured (homepage)
  fastify.get('/products/featured', async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: productInclude,
      orderBy: { createdAt: 'desc' },
      take: 8,
    });
    return { data: products };
  });

  // GET /products/:slug (public)
  fastify.get('/products/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const product = await prisma.product.findUnique({
      where: { slug, isActive: true },
      include: productInclude,
    });
    if (!product) return reply.status(404).send({ error: 'מוצר לא נמצא' });
    return { data: product };
  });

  // GET /admin/products (admin list - includes inactive)
  fastify.get('/admin/products', { preHandler: requireAdmin }, async (request) => {
    const q = request.query as Record<string, string>;
    const page = Math.max(1, Number(q.page ?? 1));
    const pageSize = Math.min(50, Math.max(1, Number(q.pageSize ?? 20)));

    const where: any = {};
    if (q.search) where.name = { contains: q.search, mode: 'insensitive' };
    if (q.category) where.category = { slug: q.category };

    const [total, products] = await prisma.$transaction([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return { data: products, total, page, pageSize };
  });

  // GET /admin/products/:id (admin)
  fastify.get('/admin/products/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const product = await prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });
    if (!product) return reply.status(404).send({ error: 'מוצר לא נמצא' });
    return { data: product };
  });

  // POST /products (admin)
  fastify.post('/products', { preHandler: requireAdmin }, async (request, reply) => {
    const result = ProductSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }
    const { variants, ...productData } = result.data;
    const product = await prisma.product.create({
      data: {
        ...productData,
        variants: { create: variants },
      },
      include: productInclude,
    });
    return reply.status(201).send({ data: product });
  });

  // PUT /products/:id (admin)
  fastify.put('/products/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = ProductSchema.partial().safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }
    const { variants, ...productData } = result.data;
    try {
      const product = await prisma.product.update({
        where: { id },
        data: productData,
        include: productInclude,
      });
      return { data: product };
    } catch {
      return reply.status(404).send({ error: 'מוצר לא נמצא' });
    }
  });

  // PUT /products/:id/variants/:variantId (admin)
  fastify.put('/products/:id/variants/:variantId', { preHandler: requireAdmin }, async (request, reply) => {
    const { variantId } = request.params as { id: string; variantId: string };
    const body = request.body as any;
    try {
      const variant = await prisma.productVariant.update({
        where: { id: variantId },
        data: {
          size: body.size,
          color: body.color,
          sku: body.sku,
          price: body.price,
          compareAtPrice: body.compareAtPrice,
          stock: body.stock,
        },
      });
      return { data: variant };
    } catch {
      return reply.status(404).send({ error: 'גרסה לא נמצאה' });
    }
  });

  // POST /products/:id/variants (admin)
  fastify.post('/products/:id/variants', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as any;
    const variant = await prisma.productVariant.create({
      data: { productId: id, ...body },
    });
    return reply.status(201).send({ data: variant });
  });

  // DELETE /products/:id/variants/:variantId (admin)
  fastify.delete('/products/:id/variants/:variantId', { preHandler: requireAdmin }, async (request, reply) => {
    const { variantId } = request.params as { id: string; variantId: string };
    try {
      await prisma.productVariant.delete({ where: { id: variantId } });
      return { data: { success: true } };
    } catch {
      return reply.status(404).send({ error: 'גרסה לא נמצאה' });
    }
  });

  // DELETE /products/:id (admin)
  fastify.delete('/products/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      await prisma.product.delete({ where: { id } });
      return { data: { success: true } };
    } catch {
      return reply.status(404).send({ error: 'מוצר לא נמצא' });
    }
  });
}
