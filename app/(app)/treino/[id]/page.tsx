import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Calendar, Clock, Dumbbell, Target } from "lucide-react";
import { GeneratedWorkout } from "@/lib/openai";
import { ShareButton } from "@/components/workout/share-button";
import { DownloadButton } from "@/components/workout/download-button";

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Buscar treino
  const { data: workout, error } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !workout) {
    redirect("/dashboard");
  }

  const treino = workout.treino_completo as GeneratedWorkout;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{treino.nome}</h1>
          <p className="mt-2 text-muted-foreground">
            Criado em {new Date(workout.created_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <div className="flex gap-2">
          <ShareButton workoutId={id} workoutName={treino.nome} />
          <DownloadButton workoutId={id} />
        </div>
      </div>

      {/* Informações Gerais */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Target className="mb-1 h-4 w-4" />
              Objetivo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{treino.objetivo}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Calendar className="mb-1 h-4 w-4" />
              Duração
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{treino.duracao_semanas} semanas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Dumbbell className="mb-1 h-4 w-4" />
              Frequência
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{treino.frequencia_semanal}x por semana</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Clock className="mb-1 h-4 w-4" />
              Nível
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary" className="text-sm">
              {treino.nivel}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Divisão do Treino */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Divisão Semanal</h2>
        
        {treino.divisao.map((dia, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{dia.dia}</CardTitle>
                <Badge>{dia.duracao_estimada}</Badge>
              </div>
              <CardDescription>{dia.foco}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dia.exercicios.map((exercicio, exercicioIndex) => (
                  <div
                    key={exercicioIndex}
                    className="flex items-start justify-between rounded-lg border p-4"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{exercicio.nome}</h4>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span>Séries: {exercicio.series}</span>
                        <span>Repetições: {exercicio.repeticoes}</span>
                        <span>Descanso: {exercicio.descanso}</span>
                      </div>
                      {exercicio.observacoes && (
                        <p className="mt-2 text-sm text-muted-foreground">
                          💡 {exercicio.observacoes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Observações Gerais */}
      {treino.observacoes_gerais && treino.observacoes_gerais.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Observações Importantes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {treino.observacoes_gerais.map((obs, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span className="text-sm">{obs}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Ações */}
      <div className="mt-8 flex justify-center gap-4">
        <Button asChild variant="outline">
          <Link href="/dashboard">Voltar ao Dashboard</Link>
        </Button>
        <Button asChild>
          <Link href="/gerar-treino">Gerar Novo Treino</Link>
        </Button>
      </div>
    </div>
  );
}