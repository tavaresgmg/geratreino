import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  Calendar,
  User,
  FileText,
  Download
} from "lucide-react";

export default async function CommissionsPage() {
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
    .select("user_type, professional_info")
    .eq("id", user.id)
    .single();

  if (profile?.user_type !== 'personal') {
    redirect("/dashboard");
  }

  // Buscar todas as comissões
  const { data: commissions } = await supabase
    .from("commissions")
    .select(`
      *,
      payments (
        user_id,
        created_at
      ),
      workouts (
        tipo_treino,
        user_id,
        profiles!inner (
          full_name
        )
      )
    `)
    .eq("personal_id", user.id)
    .order("created_at", { ascending: false });

  // Calcular totais
  const totalEarned = commissions?.reduce((sum, c) => sum + (c.amount || 0), 0) || 0;
  const pendingAmount = commissions?.filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;
  const paidAmount = commissions?.filter(c => c.status === 'paid')
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;
  const approvedAmount = commissions?.filter(c => c.status === 'approved')
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline"><Clock className="mr-1 h-3 w-3" />Pendente</Badge>;
      case 'approved':
        return <Badge variant="secondary"><CheckCircle className="mr-1 h-3 w-3" />Aprovado</Badge>;
      case 'paid':
        return <Badge variant="default"><DollarSign className="mr-1 h-3 w-3" />Pago</Badge>;
      default:
        return <Badge variant="destructive">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Minhas Comissões</h1>
        <p className="mt-2 text-muted-foreground">
          Acompanhe seus ganhos e pagamentos
        </p>
      </div>

      {/* Cards de Resumo */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <DollarSign className="mb-1 h-4 w-4" />
              Total Ganho
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              R$ {(totalEarned / 100).toFixed(2)}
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
              R$ {(pendingAmount / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">Aguardando aprovação</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              <CheckCircle className="mb-1 h-4 w-4" />
              Aprovado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              R$ {(approvedAmount / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">Próximo pagamento</p>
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
              R$ {(paidAmount / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">Total pago</p>
          </CardContent>
        </Card>
      </div>

      {/* Informações de Pagamento */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Informações de Pagamento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Chave PIX:</span>
              <span className="font-medium">
                {profile?.professional_info?.pix_key || "Não configurada"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Dia de Pagamento:</span>
              <span className="font-medium">Todo dia 5</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Taxa de Comissão:</span>
              <span className="font-medium">30%</span>
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-4">
            Atualizar Dados Bancários
          </Button>
        </CardContent>
      </Card>

      {/* Tabs de Comissões */}
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Comissões</CardTitle>
          <CardDescription>
            Todas as comissões geradas pelos treinos dos seus clientes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="pending">Pendentes</TabsTrigger>
              <TabsTrigger value="approved">Aprovadas</TabsTrigger>
              <TabsTrigger value="paid">Pagas</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {commissions && commissions.length > 0 ? (
                commissions.map((commission) => (
                  <div
                    key={commission.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium">
                          {commission.workouts?.profiles?.full_name || "Cliente"}
                        </h4>
                        {getStatusBadge(commission.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          Treino gerado
                        </span>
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
                        {(commission.rate * 100).toFixed(0)}% de R$ {((commission.amount / commission.rate) / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <DollarSign className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">
                    Nenhuma comissão ainda
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Suas comissões aparecerão aqui quando seus clientes gerarem treinos
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending" className="space-y-4">
              {commissions?.filter(c => c.status === 'pending').map((commission) => (
                <div
                  key={commission.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium">
                        {commission.workouts?.profiles?.full_name || "Cliente"}
                      </h4>
                      {getStatusBadge(commission.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="approved" className="space-y-4">
              {commissions?.filter(c => c.status === 'approved').map((commission) => (
                <div
                  key={commission.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium">
                        {commission.workouts?.profiles?.full_name || "Cliente"}
                      </h4>
                      {getStatusBadge(commission.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="paid" className="space-y-4">
              {commissions?.filter(c => c.status === 'paid').map((commission) => (
                <div
                  key={commission.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium">
                        {commission.workouts?.profiles?.full_name || "Cliente"}
                      </h4>
                      {getStatusBadge(commission.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Pago em {commission.paid_at ? new Date(commission.paid_at).toLocaleDateString('pt-BR') : '-'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      R$ {(commission.amount / 100).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Botão de Exportar */}
      <div className="mt-6 flex justify-end">
        <Button variant="outline" disabled>
          <Download className="mr-2 h-4 w-4" />
          Exportar Relatório
        </Button>
      </div>
    </div>
  );
}