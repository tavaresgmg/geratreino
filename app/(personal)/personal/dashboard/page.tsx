import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  UserPlus, 
  FileText,
  Clock,
  CheckCircle
} from "lucide-react";

export default async function PersonalDashboardPage() {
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
    .select("*")
    .eq("id", user.id)
    .single();

  if (profile?.user_type !== 'personal') {
    redirect("/dashboard");
  }

  // Buscar clientes vinculados
  const { data: clients } = await supabase
    .from("profiles")
    .select("id, full_name, created_at")
    .eq("personal_id", user.id);

  // Buscar comissões
  const { data: commissions } = await supabase
    .from("commissions")
    .select("*, payments(amount)")
    .eq("personal_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  // Calcular totais
  const totalClients = clients?.length || 0;
  const totalCommissions = commissions?.reduce((sum, c) => sum + (c.amount || 0), 0) || 0;
  const pendingCommissions = commissions?.filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;
  const paidCommissions = commissions?.filter(c => c.status === 'paid')
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

  // Buscar convites pendentes
  const { data: invitations } = await supabase
    .from("invitations")
    .select("*")
    .eq("personal_id", user.id)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard Personal</h1>
        <p className="mt-2 text-muted-foreground">
          Bem-vindo, {profile?.full_name || user.email}!
        </p>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Users className="mb-1 h-4 w-4" />
              Total de Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalClients}</p>
            <p className="text-xs text-muted-foreground">Clientes ativos</p>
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
            <p className="text-xs text-muted-foreground">Desde o início</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <Clock className="mb-1 h-4 w-4" />
              Pendente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              R$ {(pendingCommissions / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">A receber</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <CheckCircle className="mb-1 h-4 w-4" />
              Recebido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              R$ {(paidCommissions / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">Total pago</p>
          </CardContent>
        </Card>
      </div>

      {/* Ações Rápidas */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Convidar Cliente
            </CardTitle>
            <CardDescription>
              Envie um convite para novos clientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/personal/clientes/convidar">
                Enviar Convite
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Gerar Treino
            </CardTitle>
            <CardDescription>
              Crie um treino para você ou seus clientes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="outline">
              <Link href="/gerar-treino">
                Criar Treino
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Convites Pendentes */}
      {invitations && invitations.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Convites Pendentes</CardTitle>
            <CardDescription>
              Clientes que ainda não aceitaram o convite
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-medium">{invitation.client_name || invitation.client_email}</p>
                    <p className="text-sm text-muted-foreground">
                      Enviado em {new Date(invitation.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <Badge variant="outline">Pendente</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Clientes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Meus Clientes</CardTitle>
              <CardDescription>Clientes vinculados à sua conta</CardDescription>
            </div>
            <Button asChild size="sm">
              <Link href="/personal/clientes">Ver Todos</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {clients && clients.length > 0 ? (
            <div className="space-y-4">
              {clients.slice(0, 5).map((client) => (
                <div
                  key={client.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-medium">{client.full_name || "Cliente sem nome"}</p>
                    <p className="text-sm text-muted-foreground">
                      Cliente desde {new Date(client.created_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/personal/clientes/${client.id}`}>
                      Ver Detalhes
                    </Link>
                  </Button>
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
                  Convidar Primeiro Cliente
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}