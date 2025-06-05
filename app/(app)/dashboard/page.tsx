import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Plus, User, Dumbbell, Calendar, Clock } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Buscar perfil do usuário
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Redirecionar se for personal trainer
  if (profile?.user_type === 'personal') {
    redirect("/personal/dashboard");
  }

  // Buscar treinos do usuário
  const { data: workouts } = await supabase
    .from("workouts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const hasCompleteProfile = profile && 
    profile.full_name && 
    profile.idade && 
    profile.sexo && 
    profile.peso && 
    profile.altura && 
    profile.nivel_experiencia && 
    profile.objetivo;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Bem-vindo de volta, {profile?.full_name || user.email}!
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Card de Ação Rápida */}
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle>Ação Rápida</CardTitle>
            <CardDescription>Comece agora</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" size="lg">
              <Link href="/gerar-treino">
                <Plus className="mr-2 h-4 w-4" />
                Gerar Novo Treino
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Card de Perfil */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Perfil
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hasCompleteProfile ? (
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Idade:</span> {profile.idade} anos</p>
                <p><span className="font-medium">Experiência:</span> {profile.nivel_experiencia}</p>
                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <Link href="/perfil">Editar Perfil</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Badge variant="destructive">Perfil Incompleto</Badge>
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href="/perfil/onboarding">Completar Perfil</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Card de Estatísticas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5" />
              Treinos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{workouts?.length || 0}</div>
            <p className="text-sm text-muted-foreground">Treinos gerados</p>
          </CardContent>
        </Card>

        {/* Card de Último Treino */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Último Treino
            </CardTitle>
          </CardHeader>
          <CardContent>
            {workouts && workouts.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {(workouts[0].treino_completo as any)?.nome || 'Treino Personalizado'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(workouts[0].created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhum treino ainda</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Lista de Treinos */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Histórico de Treinos</CardTitle>
          <CardDescription>Seus treinos gerados recentemente</CardDescription>
        </CardHeader>
        <CardContent>
          {workouts && workouts.length > 0 ? (
            <div className="space-y-4">
              {workouts.map((workout) => (
                <div
                  key={workout.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <p className="font-medium">
                      {(workout.treino_completo as any)?.nome || 'Treino Personalizado'}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(workout.created_at).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {workout.duracao_semanas} semanas
                      </span>
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/treino/${workout.id}`}>Visualizar</Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <Dumbbell className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">
                Você ainda não gerou nenhum treino
              </p>
              <Button asChild className="mt-4">
                <Link href="/gerar-treino">Gerar Primeiro Treino</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}