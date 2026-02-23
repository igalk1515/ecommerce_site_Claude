import type { FastifyInstance } from 'fastify';
import { stripe } from '../lib/stripe.js';
import { prisma } from '../lib/prisma.js';

export async function stripeWebhookRoutes(fastify: FastifyInstance) {
  // POST /stripe/webhook
  fastify.post('/stripe/webhook', {
    config: { rawBody: true },
  }, async (request, reply) => {
    const sig = request.headers['stripe-signature'] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return reply.status(500).send({ error: 'Webhook secret not configured' });
    }

    let event: any;
    try {
      const rawBody = (request as any).rawBody ?? JSON.stringify(request.body);
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } catch (err: any) {
      return reply.status(400).send({ error: `Webhook Error: ${err.message}` });
    }

    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object;
      // Update order status if we have one linked by paymentIntentId
      await prisma.order.updateMany({
        where: { paymentIntentId: pi.id, status: 'PENDING' },
        data: { status: 'PAID' },
      });
    }

    return { data: { received: true } };
  });
}
