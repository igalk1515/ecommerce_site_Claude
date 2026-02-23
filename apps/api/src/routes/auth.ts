import type { FastifyInstance } from 'fastify';
import * as argon2 from 'argon2';
import { AdminLoginSchema } from '@zol-sport/shared';
import { prisma } from '../lib/prisma.js';

export async function authRoutes(fastify: FastifyInstance) {
  // POST /auth/login
  fastify.post('/auth/login', async (request, reply) => {
    const result = AdminLoginSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: result.error.errors[0].message });
    }

    const { email, password } = result.data;

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      return reply.status(401).send({ error: 'אימייל או סיסמה שגויים' });
    }

    const valid = await argon2.verify(admin.passwordHash, password);
    if (!valid) {
      return reply.status(401).send({ error: 'אימייל או סיסמה שגויים' });
    }

    const token = fastify.jwt.sign(
      { sub: admin.id, email: admin.email, name: admin.name },
      { expiresIn: '7d' }
    );

    reply.setCookie('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return {
      data: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    };
  });

  // POST /auth/logout
  fastify.post('/auth/logout', async (request, reply) => {
    reply.clearCookie('admin_token', { path: '/' });
    return { data: { success: true } };
  });

  // GET /auth/me
  fastify.get('/auth/me', async (request, reply) => {
    try {
      await request.jwtVerify();
      const payload = request.user as any;
      const admin = await prisma.adminUser.findUnique({ where: { id: payload.sub } });
      if (!admin) return reply.status(404).send({ error: 'לא נמצא' });
      return {
        data: { id: admin.id, email: admin.email, name: admin.name },
      };
    } catch {
      return reply.status(401).send({ error: 'לא מחובר' });
    }
  });
}
