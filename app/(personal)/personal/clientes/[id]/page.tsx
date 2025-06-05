import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { 
  User, 
  Calendar, 
  Target, 
  Activity,
  FileText,
  Download,
  Clock,
  DollarSign,
  TrendingUp,
  Weight,
  Ruler,
  AlertCircle
} from "lucide-react";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: clientId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Verificar se é personal trainer
  const { data: personalProfile } = await supabase
    .from("profiles")
    .select("user_type")
    .eq("id", user.id)
    .single();

  if (personalProfile?.user_type !== 'personal') {
    redirect("/dashboard");
  }

  // Buscar dados do cliente
  const { data: client } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", clientId)
    .eq("personal_id", user.id)
    .single();

  if (!client) {
    notFound();
  }

  // Buscar treinos do cliente
  const { data: workouts } = await supabase
    .from("workouts")
    .select(`
      *,
      payments (
        amount,
        status,
        created_at
      )
    `)
    .eq("user_id", clientId)
    .order("created_at", { ascending: false });

  // Buscar comissões deste cliente
  const { data: commissions } = await supabase
    .from("commissions")
    .select("*")
    .eq("personal_id", user.id)
    .in("workout_id", workouts?.map(w => w.id) || [])
    .order("created_at", { ascending: false });

  // Calcular estatísticas
  const totalWorkouts = workouts?.length || 0;
  const totalCommissions = commissions?.reduce((sum, c) => sum + (c.amount || 0), 0) || 0;
  const paidCommissions = commissions?.filter(c => c.status === 'paid')
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

  const getNivelBadge = (nivel: string) => {
    const colors = {
      iniciante: "secondary",
      intermediario: "default",
      avancado: "destructive"
    };
    return <Badge variant={colors[nivel as keyof typeof colors] || "outline"}>{nivel}</Badge>;
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <Button asChild variant="ghost" size="sm" className="mb-4">
          <Link href="/personal/clientes">
            ← Voltar para Clientes
          </Link>
        </Button>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{client.full_name || "Cliente sem nome"}</h1>
            <p className="mt-2 text-muted-foreground">
              Cliente desde {new Date(client.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <Button asChild>
            <Link href="/gerar-treino">
              <FileText className="mr-2 h-4 w-4" />
              Gerar Novo Treino
            </Link>
          </Button>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Activity className="mb-1 h-4 w-4" />
              Treinos Gerados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalWorkouts}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <DollarSign className="mb-1 h-4 w-4" />
              Comissões Totais
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              R$ {(totalCommissions / 100).toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <TrendingUp className="mb-1 h-4 w-4" />
              Já Recebido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              R$ {(paidCommissions / 100).toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Target className="mb-1 h-4 w-4" />
              Objetivo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold truncate">
              {client.objetivo || "Não definido"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="workouts">Treinos</TabsTrigger>
          <TabsTrigger value="commissions">Comissões</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Cliente</CardTitle>
              <CardDescription>
                Dados pessoais e características físicas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Nome Completo</Label>
                    <p className="font-medium">{client.full_name || "Não informado"}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Idade</Label>
                      <p className="font-medium">{client.idade ? `${client.idade} anos` : "Não informado"}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Sexo</Label>
                      <p className="font-medium capitalize">{client.sexo || "Não informado"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        <Weight className="inline h-3 w-3 mr-1" />
                        Peso
                      </Label>
                      <p className="font-medium">{client.peso ? `${client.peso} kg` : "Não informado"}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        <Ruler className="inline h-3 w-3 mr-1" />
                        Altura
                      </Label>
                      <p className="font-medium">{client.altura ? `${client.altura} m` : "Não informado"}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Nível de Experiência</Label>
                    <div className="mt-1">
                      {client.nivel_experiencia ? getNivelBadge(client.nivel_experiencia) : "Não informado"}
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Objetivo Principal</Label>
                    <p className="font-medium">{client.objetivo || "Não informado"}</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">
                      <AlertCircle className="inline h-3 w-3 mr-1" />
                      Restrições Médicas
                    </Label>
                    {client.restricoes_medicas && client.restricoes_medicas.length > 0 ? (
                      <div className="mt-1 space-y-1">
                        {client.restricoes_medicas.map((restricao: string, index: number) => (
                          <Badge key={index} variant="outline">
                            {restricao}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Nenhuma restrição informada</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workouts">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Treinos</CardTitle>
              <CardDescription>
                Todos os treinos gerados para este cliente
              </CardDescription>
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
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">
                            Treino de {workout.tipo_treino}
                          </h4>
                          <Badge variant="outline">
                            {workout.frequencia_semanal}x/semana
                          </Badge>
                          <Badge variant="outline">
                            {workout.duracao_semanas} semanas
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(workout.created_at).toLocaleDateString('pt-BR')}
                          </span>
                          {workout.payments?.[0]?.status === 'completed' ? (
                            <Badge variant="default" className="text-xs">
                              <DollarSign className="h-3 w-3 mr-1" />
                              Pago
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              Pendente
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/treino/${workout.id}`}>
                            Ver Treino
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" disabled>
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">
                    Nenhum treino gerado ainda
                  </p>
                  <Button asChild className="mt-4">
                    <Link href="/gerar-treino">
                      Gerar Primeiro Treino
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions">
          <Card>
            <CardHeader>
              <CardTitle>Comissões deste Cliente</CardTitle>
              <CardDescription>
                Seus ganhos com os treinos deste cliente
              </CardDescription>
            </CardHeader>
            <CardContent>
              {commissions && commissions.length > 0 ? (
                <div className="space-y-4">
                  {commissions.map((commission) => (
                    <div
                      key={commission.id}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-medium">
                            Comissão de treino
                          </h4>
                          {commission.status === 'paid' ? (
                            <Badge variant="default">Pago</Badge>
                          ) : commission.status === 'approved' ? (
                            <Badge variant="secondary">Aprovado</Badge>
                          ) : (
                            <Badge variant="outline">Pendente</Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(commission.created_at).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          R$ {(commission.amount / 100).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(commission.rate * 100).toFixed(0)}% de comissão
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between font-semibold">
                      <span>Total de Comissões</span>
                      <span>R$ {(totalCommissions / 100).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <DollarSign className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">
                    Nenhuma comissão ainda
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Você ganhará 30% quando este cliente gerar treinos
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper component
function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={className}>{children}</p>;
}