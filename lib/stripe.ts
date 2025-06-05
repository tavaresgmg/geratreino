import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-01-27.acacia',
  typescript: true,
});

export const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID || 'price_test_123';
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SIGNING_SECRET!;