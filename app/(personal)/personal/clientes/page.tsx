import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { 
  Users, 
  UserPlus, 
  Calendar, 
  Mail,
  Search,
  Activity,
  Clock
} from "lucide-react";

export default async function ClientsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Verificar se é personal trainer
  const { data: profile } = await supabase
    .from("profiles")
    .select("user_type")
    .eq("id", user.id)
    .single();

  if (profile?.user_type !== 'personal') {
    redirect("/dashboard");
  }

  // Buscar clientes vinculados
  const { data: clients } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      idade,
      objetivo,
      nivel_experiencia,
      created_at,
      workouts (count)
    `)
    .eq("personal_id", user.id)
    .order("created_at", { ascending: false });

  // Buscar convites pendentes
  const { data: pendingInvites } = await supabase
    .from("invitations")
    .select("*")
    .eq("personal_id", user.id)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  const activeClients = clients?.filter(c => c.full_name) || [];
  const totalWorkouts = clients?.reduce((sum, c) => sum + (c.workouts?.[0]?.count || 0), 0) || 0;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Meus Clientes</h1>
          <p className="mt-2 text-muted-foreground">
            Gerencie seus clientes e acompanhe seu progresso
          </p>
        </div>
        <Button asChild>
          <Link href="/personal/clientes/convidar">
            <UserPlus className="mr-2 h-4 w-4" />
            Convidar Cliente
          </Link>
        </Button>
      </div>

      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Users className="mb-1 h-4 w-4" />
              Clientes Ativos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeClients.length}</p>
          </CardContent>
        </Card>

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
              <Clock className="mb-1 h-4 w-4" />
              Convites Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pendingInvites?.length || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Busca */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar clientes..."
              className="pl-10"
              disabled
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de Clientes */}
      <Card>
        <CardHeader>
          <CardTitle>Clientes Ativos</CardTitle>
          <CardDescription>
            Clientes vinculados à sua conta
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeClients.length > 0 ? (
            <div className="space-y-4">
              {activeClients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-semibold">
                        {client.full_name || "Cliente sem nome"}
                      </h4>
                      {client.nivel_experiencia && (
                        <Badge variant="outline">
                          {client.nivel_experiencia}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {client.idade && (
                        <span>{client.idade} anos</span>
                      )}
                      {client.objetivo && (
                        <span>• {client.objetivo}</span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Cliente desde {new Date(client.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {client.workouts?.[0]?.count || 0} treinos
                    </Badge>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/personal/clientes/${client.id}`}>
                        Ver Detalhes
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <Users className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">
                Você ainda não tem clientes vinculados
              </p>
              <Button asChild className="mt-4">
                <Link href="/personal/clientes/convidar">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Convidar Primeiro Cliente
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Convites Pendentes */}
      {pendingInvites && pendingInvites.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Convites Pendentes</CardTitle>
            <CardDescription>
              Aguardando aceitação dos clientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <p className="font-medium">
                      {invite.client_name || invite.client_email}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {invite.client_email}
                      </span>
                      <span>
                        Enviado em {new Date(invite.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline">Pendente</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}