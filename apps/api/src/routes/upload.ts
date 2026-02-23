import type { FastifyInstance } from 'fastify';
import { uploadImage, deleteImage } from '../lib/supabase.js';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';
import crypto from 'crypto';

export async function uploadRoutes(fastify: FastifyInstance) {
  // POST /upload/product-image/:productId (admin)
  fastify.post('/upload/product-image/:productId', { preHandler: requireAdmin }, async (request, reply) => {
    const { productId } = request.params as { productId: string };

    const data = await (request as any).file();
    if (!data) return reply.status(400).send({ error: 'לא נשלח קובץ' });

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(data.mimetype)) {
      return reply.status(400).send({ error: 'סוג קובץ לא נתמך. השתמש ב-JPEG, PNG, או WebP' });
    }

    const buffer = await data.toBuffer();
    if (buffer.length > 5 * 1024 * 1024) {
      return reply.status(400).send({ error: 'גודל קובץ מקסימלי הוא 5MB' });
    }

    const ext = data.mimetype.split('/')[1];
    const filename = `${productId}/${crypto.randomUUID()}.${ext}`;

    const { storagePath, publicUrl } = await uploadImage(buffer, filename, data.mimetype);

    // Get current max position
    const maxPos = await prisma.productImage.findFirst({
      where: { productId },
      orderBy: { position: 'desc' },
    });

    const image = await prisma.productImage.create({
      data: {
        productId,
        storagePath,
        publicUrl,
        position: (maxPos?.position ?? -1) + 1,
      },
    });

    return { data: image };
  });

  // DELETE /upload/product-image/:imageId (admin)
  fastify.delete('/upload/product-image/:imageId', { preHandler: requireAdmin }, async (request, reply) => {
    const { imageId } = request.params as { imageId: string };

    const image = await prisma.productImage.findUnique({ where: { id: imageId } });
    if (!image) return reply.status(404).send({ error: 'תמונה לא נמצאה' });

    // Delete from Supabase Storage (skip if it's a seed URL)
    if (!image.storagePath.startsWith('seed/')) {
      try {
        await deleteImage(image.storagePath);
      } catch (err) {
        console.warn('Storage delete failed (continuing):', err);
      }
    }

    await prisma.productImage.delete({ where: { id: imageId } });
    return { data: { success: true } };
  });
}
