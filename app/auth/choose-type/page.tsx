"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCircle, Users, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function ChooseTypePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [inviteToken, setInviteToken] = useState<string | null>(null);

  useEffect(() => {
    checkUserAndToken();
  }, []);

  const checkUserAndToken = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth/login");
      return;
    }

    // Check if user already has a type
    const { data: profile } = await supabase
      .from("profiles")
      .select("user_type")
      .eq("id", user.id)
      .single();

    if (profile?.user_type && profile.user_type !== 'client') {
      router.push(profile.user_type === 'personal' ? '/personal/dashboard' : '/dashboard');
      return;
    }

    // Check for invite token in localStorage
    const token = localStorage.getItem('inviteToken');
    if (token) {
      setInviteToken(token);
    }

    setLoading(false);
  };

  const handleSetUserType = async (userType: string) => {
    setSubmitting(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    try {
      if (inviteToken && userType === 'client') {
        // Buscar dados do convite
        const { data: invitation } = await supabase
          .from("invitations")
          .select("personal_id, client_email")
          .eq("token", inviteToken)
          .eq("status", "pending")
          .single();

        if (invitation && invitation.client_email === user.email) {
          // Atualizar perfil com personal_id
          await supabase
            .from("profiles")
            .update({ 
              user_type: userType,
              personal_id: invitation.personal_id
            })
            .eq("id", user.id);

          // Atualizar status do convite
          await supabase
            .from("invitations")
            .update({ 
              status: "accepted",
              accepted_at: new Date().toISOString()
            })
            .eq("token", inviteToken);

          // Limpar token do localStorage
          localStorage.removeItem('inviteToken');
        } else {
          // Sem convite válido, apenas atualizar tipo
          await supabase
            .from("profiles")
            .update({ user_type: userType })
            .eq("id", user.id);
        }
      } else {
        // Sem convite, apenas atualizar tipo
        await supabase
          .from("profiles")
          .update({ user_type: userType })
          .eq("id", user.id);
      }

      router.push(userType === 'personal' ? '/personal/onboarding' : '/perfil/onboarding');
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error setting user type:", error);
      }
      alert("Erro ao configurar tipo de usuário. Tente novamente.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Escolha seu perfil</h1>
          <p className="text-muted-foreground">
            Como você pretende usar o GeraTreino?
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Trainer Option */}
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
            <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-bl-lg">
              30% de comissão
            </div>
            <CardHeader className="text-center pt-8">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-10 w-10 text-primary" />
              </div>
              <CardTitle className="text-2xl">Personal Trainer</CardTitle>
              <CardDescription className="mt-2">
                Para profissionais que querem gerar treinos para seus clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Convide clientes ilimitados</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Ganhe 30% de comissão em cada treino</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Dashboard de gestão de clientes</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Relatórios de comissões</span>
                </li>
              </ul>
              <Button 
                onClick={() => handleSetUserType('personal')} 
                className="w-full" 
                size="lg"
                disabled={submitting}
              >
                {submitting ? "Configurando..." : "Sou Personal Trainer"}
              </Button>
            </CardContent>
          </Card>

          {/* End User Option */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center pt-8">
              <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-secondary/10 flex items-center justify-center">
                <UserCircle className="h-10 w-10 text-secondary" />
              </div>
              <CardTitle className="text-2xl">Cliente Final</CardTitle>
              <CardDescription className="mt-2">
                Para quem quer gerar treinos personalizados para si mesmo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">•</span>
                  <span>Gere treinos personalizados</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">•</span>
                  <span>Baseados no seu perfil único</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">•</span>
                  <span>Download em PDF</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">•</span>
                  <span>Histórico de treinos</span>
                </li>
              </ul>
              <Button 
                onClick={() => handleSetUserType('client')} 
                className="w-full" 
                size="lg" 
                variant="secondary"
                disabled={submitting}
              >
                {submitting ? "Configurando..." : "Sou Cliente"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          Você pode alterar isso mais tarde nas configurações do perfil
        </p>
      </div>
    </div>
  );
}