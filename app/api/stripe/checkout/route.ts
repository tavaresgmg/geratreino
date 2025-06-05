import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';
import { createLogger } from '@/lib/logger';
import { validateRequest } from '@/lib/validations';
import { createCheckoutSchema } from '@/lib/validations/stripe';

const logger = createLogger('api/stripe/checkout');

// Price mapping based on pack type
const PRICE_MAPPING: Record<string, { priceId: string; amount: number; workouts: number }> = {
  single: {
    priceId: process.env.STRIPE_PRICE_ID_SINGLE!,
    amount: 799,
    workouts: 1
  },
  pack30: {
    priceId: process.env.STRIPE_PRICE_ID_PACK30!,
    amount: 4999,
    workouts: 30
  },
  pack100: {
    priceId: process.env.STRIPE_PRICE_ID_PACK100!,
    amount: 9999,
    workouts: 100
  }
};

export async function POST(request: NextRequest) {
  try {
    // Get pack type from request
    const { searchParams } = new URL(request.url);
    const packType = searchParams.get('pack') || 'single';
    
    // Validate pack type
    if (!PRICE_MAPPING[packType]) {
      return NextResponse.json(
        { error: 'Invalid pack type' },
        { status: 400 }
      );
    }
    
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is a personal trainer with free workouts available
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, user_type, workout_credits, free_workouts_used')
      .eq('id', user.id)
      .single();

    // If personal trainer with free workouts, don't charge
    if (profile?.user_type === 'personal' && 
        profile.free_workouts_used < 5 && 
        packType === 'single') {
      // Create a free workout record
      await supabase.from('payments').insert({
        user_id: user.id,
        amount: 0,
        status: 'completed',
        pack_type: 'single',
        workouts_quantity: 1,
        metadata: { free_workout: true }
      });

      // Update free workouts used
      await supabase.rpc('consume_workout_credit', { p_user_id: user.id });

      return NextResponse.json({ 
        url: `${request.headers.get('origin')}/gerar-treino/confirmar?success=true&free=true` 
      });
    }

    const selectedPack = PRICE_MAPPING[packType];

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: selectedPack.priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${request.headers.get('origin')}/gerar-treino/confirmar?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.headers.get('origin')}/gerar-treino?canceled=true`,
      metadata: {
        user_id: user.id,
        user_email: user.email || '',
        pack_type: packType,
        workouts_quantity: selectedPack.workouts.toString(),
        company: process.env.NEXT_PUBLIC_COMPANY_NAME || 'Gtech GT',
        product: process.env.NEXT_PUBLIC_PRODUCT_NAME || 'GeraTreino',
        product_type: 'workout_pack',
      },
      customer_email: user.email,
      locale: 'pt-BR',
    });

    // Create pending payment record
    await supabase.from('payments').insert({
      user_id: user.id,
      stripe_payment_intent_id: session.id,
      amount: selectedPack.amount,
      status: 'pending',
      pack_type: packType,
      workouts_quantity: selectedPack.workouts,
    });

    logger.info({ sessionId: session.id, packType }, 'Checkout session created successfully');
    return NextResponse.json({ url: session.url });
  } catch (error) {
    logger.error({ error }, 'Checkout error');
    return NextResponse.json(
      { error: 'Error creating checkout session' },
      { status: 500 }
    );
  }
}