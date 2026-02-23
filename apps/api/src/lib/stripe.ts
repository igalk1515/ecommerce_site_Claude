import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

// Abstraction interface so we can swap providers later
export interface PaymentProvider {
  createPaymentIntent(params: {
    amount: number; // in smallest currency unit (agorot)
    currency: string;
    metadata?: Record<string, string>;
  }): Promise<{ clientSecret: string; paymentIntentId: string }>;

  constructEvent(payload: string | Buffer, signature: string, secret: string): Stripe.Event;
}

export const stripeProvider: PaymentProvider = {
  async createPaymentIntent({ amount, currency, metadata }) {
    const pi = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: metadata ?? {},
    });
    return { clientSecret: pi.client_secret!, paymentIntentId: pi.id };
  },

  constructEvent(payload, signature, secret) {
    return stripe.webhooks.constructEvent(payload, signature, secret);
  },
};
