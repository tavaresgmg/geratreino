import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { pdf } from '@react-pdf/renderer';
import { GeneratedWorkout } from '@/lib/openai';
import { WorkoutPDF } from '@/components/workout/workout-pdf';
import { createLogger } from '@/lib/logger';
import { validateParams } from '@/lib/validations';
import { workoutIdSchema } from '@/lib/validations/workout';

const logger = createLogger('api/treino/pdf');

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    
    // Validar parâmetros
    const { data: validatedParams, error: validationError } = validateParams(
      resolvedParams,
      workoutIdSchema
    );
    
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }
    
    const { id } = validatedParams;
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Buscar treino
    const { data: workout, error } = await supabase
      .from("workouts")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !workout) {
      return NextResponse.json(
        { error: 'Workout not found' },
        { status: 404 }
      );
    }

    const treino = workout.treino_completo as GeneratedWorkout;
    const profile = workout.perfil_snapshot;

    // Gerar PDF
    const pdfDoc = WorkoutPDF({ workout: treino, profile: profile });
    const pdfBuffer = await pdf(pdfDoc).toBuffer();

    // Retornar PDF
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="treino-${new Date().toISOString().split('T')[0]}.pdf"`,
      },
    });
  } catch (error) {
    logger.error({ error }, 'PDF generation error');
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}