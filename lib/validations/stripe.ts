import { z } from 'zod';

// Schema para criação de checkout session
export const createCheckoutSchema = z.object({
  priceId: z.string().optional(), // Pode vir do env ou do body
  metadata: z.object({
    referralCode: z.string().optional(),
    personalTrainerId: z.string().uuid().optional(),
  }).optional()
});

// Schema para webhook headers
export const stripeWebhookHeadersSchema = z.object({
  'stripe-signature': z.string().min(1, 'Stripe signature is required')
});

// Schema para webhook event (validação básica)
export const stripeEventSchema = z.object({
  id: z.string(),
  object: z.literal('event'),
  type: z.string(),
  data: z.object({
    object: z.record(z.any())
  })
});

export type CreateCheckoutRequest = z.infer<typeof createCheckoutSchema>;
export type StripeWebhookHeaders = z.infer<typeof stripeWebhookHeadersSchema>;