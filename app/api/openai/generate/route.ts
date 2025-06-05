import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { openai, WorkoutProfile, GeneratedWorkout } from '@/lib/openai';
import { generateWorkoutPrompt } from '@/lib/prompts/workout-generator';
import { stripe } from '@/lib/stripe';
import { createLogger } from '@/lib/logger';
import { validateRequest } from '@/lib/validations';
import { generateWorkoutSchema } from '@/lib/validations/openai';
import { setUserIdHeader } from '@/lib/supabase/auth-helpers';

const logger = createLogger('api/openai/generate');

export async function POST(request: NextRequest) {
  // Adicionar user ID ao header para rate limiting por usuário
  await setUserIdHeader(request);
  try {
    // Validar requisição
    const { data: validatedData, error: validationError } = await validateRequest(
      request,
      generateWorkoutSchema
    );
    
    if (validationError) {
      return validationError;
    }
    
    const supabase = await createClient();
    
    // Verificar autenticação
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { sessionId, customProfile } = validatedData;

    let payment = null;

    // Se temos sessionId, verificar o status no Stripe
    if (sessionId) {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      
      if (session.payment_status === 'paid') {
        // Buscar ou criar payment baseado na session
        const { data: existingPayment } = await supabase
          .from('payments')
          .select('id, workout_id')
          .eq('stripe_payment_intent_id', sessionId)
          .single();

        if (existingPayment) {
          payment = existingPayment;
        } else {
          // Criar payment se não existir (caso webhook atrase)
          const { data: newPayment } = await supabase
            .from('payments')
            .insert({
              user_id: user.id,
              stripe_payment_intent_id: sessionId,
              amount: session.amount_total || 799,
              status: 'completed'
            })
            .select()
            .single();
          payment = newPayment;
        }
      }
    }

    // Se ainda não temos payment, buscar o último aprovado
    if (!payment) {
      const { data: lastPayment } = await supabase
        .from('payments')
        .select('id, workout_id')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .is('workout_id', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      payment = lastPayment;
    }

    if (!payment) {
      return NextResponse.json(
        { error: 'No payment found. Please complete payment first.' },
        { status: 402 }
      );
    }

    // Buscar perfil completo do usuário
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Validar se perfil está completo
    if (!profile.full_name || !profile.idade || !profile.sexo || 
        !profile.peso || !profile.altura || !profile.nivel_experiencia || 
        !profile.objetivo) {
      return NextResponse.json(
        { error: 'Incomplete profile. Please complete your profile first.' },
        { status: 400 }
      );
    }

    // Usar perfil customizado se fornecido, senão usar do banco
    const workoutProfile: WorkoutProfile = customProfile ? {
      full_name: customProfile.nome || profile.full_name,
      idade: customProfile.idade || profile.idade,
      sexo: customProfile.sexo || profile.sexo,
      peso: customProfile.peso || profile.peso,
      altura: customProfile.altura || profile.altura,
      nivel_experiencia: customProfile.nivel_experiencia || profile.nivel_experiencia,
      objetivo: customProfile.objetivo || profile.objetivo,
      restricoes_medicas: customProfile.lesoes || profile.restricoes_medicas || [],
      // Novos campos do formulário customizado
      dias_treino: customProfile?.dias_treino || 3,
      tempo_treino: customProfile?.tempo_treino || "60",
      equipamentos: customProfile?.equipamentos || "completa",
      observacoes: customProfile?.observacoes || ""
    } : {
      full_name: profile.full_name,
      idade: profile.idade,
      sexo: profile.sexo,
      peso: profile.peso,
      altura: profile.altura,
      nivel_experiencia: profile.nivel_experiencia,
      objetivo: profile.objetivo,
      restricoes_medicas: profile.restricoes_medicas || []
    };

    // Gerar prompt
    const prompt = generateWorkoutPrompt(workoutProfile);

    // Chamar OpenAI
    logger.info('Calling OpenAI API for workout generation');
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Você é um personal trainer especializado. Responda APENAS com JSON válido, sem texto adicional."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: "json_object" }
    });

    const responseContent = completion.choices[0].message.content;
    if (!responseContent) {
      throw new Error('No response from OpenAI');
    }

    // Parsear e validar resposta
    let generatedWorkout: GeneratedWorkout;
    try {
      generatedWorkout = JSON.parse(responseContent);
    } catch (parseError) {
      logger.error({ error: parseError, response: responseContent }, 'Failed to parse OpenAI response');
      throw new Error('Invalid response format from AI');
    }

    // Salvar treino no banco
    const { data: workout, error: workoutError } = await supabase
      .from('workouts')
      .insert({
        user_id: user.id,
        tipo_treino: generatedWorkout.nome,
        duracao_semanas: generatedWorkout.duracao_semanas,
        frequencia_semanal: generatedWorkout.frequencia_semanal,
        perfil_snapshot: workoutProfile,
        treino_completo: generatedWorkout,
        prompt_usado: prompt.substring(0, 500) // Salvar apenas início do prompt
      })
      .select()
      .single();

    if (workoutError) {
      throw workoutError;
    }

    // Atualizar payment com workout_id
    await supabase
      .from('payments')
      .update({ 
        workout_id: workout.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', payment.id);

    // Retornar sucesso com ID do treino
    return NextResponse.json({
      success: true,
      workoutId: workout.id,
      message: 'Workout generated successfully'
    });

  } catch (error) {
    logger.error({ error }, 'Generate workout error');
    
    // Tratamento específico de erros
    if (error instanceof Error) {
      if (error.message.includes('Invalid API Key')) {
        return NextResponse.json(
          { error: 'OpenAI configuration error' },
          { status: 500 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to generate workout' },
      { status: 500 }
    );
  }
}