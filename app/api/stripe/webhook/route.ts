import { NextRequest, NextResponse } from 'next/server';
import { stripe, STRIPE_WEBHOOK_SECRET } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import Stripe from 'stripe';
import { createLogger } from '@/lib/logger';
import { stripeWebhookHeadersSchema } from '@/lib/validations/stripe';

const logger = createLogger('api/stripe/webhook');

export async function POST(request: NextRequest) {
  // Validar headers
  const headersValidation = stripeWebhookHeadersSchema.safeParse({
    'stripe-signature': request.headers.get('stripe-signature')
  });
  
  if (!headersValidation.success) {
    logger.warn('Missing Stripe signature header');
    return NextResponse.json(
      { error: 'Missing required headers' },
      { status: 400 }
    );
  }
  
  const body = await request.text();
  const signature = headersValidation.data['stripe-signature'];

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error({ error: err }, 'Webhook signature verification failed');
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  // Use admin client for webhook operations
  const supabase = createAdminClient();

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        
        // Buscar ou criar pagamento
        const { data: existingPayment } = await supabase
          .from('payments')
          .select('id')
          .eq('stripe_payment_intent_id', session.id)
          .single();

        if (!existingPayment && session.metadata?.user_id) {
          // Criar novo pagamento se não existir
          const { data: payment, error: paymentError } = await supabase
            .from('payments')
            .insert({
              user_id: session.metadata.user_id,
              stripe_payment_intent_id: session.id,
              amount: session.amount_total || 0,
              status: 'completed',
              workout_id: session.metadata.workout_id || null,
              pack_type: session.metadata.pack_type || 'single',
              workouts_quantity: parseInt(session.metadata.workouts_quantity || '1')
            })
            .select()
            .single();

          if (paymentError) {
            logger.error({ error: paymentError, sessionId: session.id }, 'Error creating payment');
            throw paymentError;
          }

          // Trigger de comissão será executado automaticamente
          logger.info({ sessionId: session.id, userId: session.metadata.user_id }, 'Payment created successfully');
        } else if (existingPayment) {
          // Atualizar status do pagamento existente
          const { error: updateError } = await supabase
            .from('payments')
            .update({
              status: 'completed',
              updated_at: new Date().toISOString(),
            })
            .eq('stripe_payment_intent_id', session.id);

          if (updateError) {
            logger.error({ error: updateError, sessionId: session.id }, 'Error updating payment');
            throw updateError;
          }

          logger.info({ sessionId: session.id }, 'Payment updated successfully');
        }
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        
        // Atualizar status do pagamento para failed
        await supabase
          .from('payments')
          .update({
            status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_payment_intent_id', session.id);

        logger.info({ sessionId: session.id }, 'Payment expired');
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        // Atualizar pagamento com payment intent
        await supabase
          .from('payments')
          .update({
            status: 'completed',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_payment_intent_id', paymentIntent.id);

        logger.info({ paymentIntentId: paymentIntent.id }, 'Payment intent succeeded');
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        
        // Atualizar status para failed
        await supabase
          .from('payments')
          .update({
            status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_payment_intent_id', paymentIntent.id);

        logger.warn({ paymentIntentId: paymentIntent.id }, 'Payment intent failed');
        break;
      }

      default:
        logger.debug({ eventType: event.type }, 'Unhandled webhook event type');
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error({ error, eventType: event.type }, 'Webhook handler error');
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}