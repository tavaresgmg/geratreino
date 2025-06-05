import { SignUpForm } from "@/components/sign-up-form";
import { createClient } from "@/lib/supabase/server";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, Star, TrendingUp, Users, Zap } from "lucide-react";
import Link from "next/link";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string; type?: string }>;
}) {
  const { invite, type } = await searchParams;
  let inviteData = null;
  let inviteError = null;

  if (invite) {
    const supabase = await createClient();
    
    // Buscar dados do convite
    const { data, error } = await supabase
      .from("invitations")
      .select(`
        *,
        profiles:personal_id (
          full_name
        )
      `)
      .eq("token", invite)
      .eq("status", "pending")
      .single();

    if (data && !error) {
      inviteData = data;
    } else {
      inviteError = "Convite inválido ou expirado";
    }
  }

  const isPersonal = type === 'personal';

  const benefits = isPersonal ? [
    { icon: Users, text: "Gerencie clientes ilimitados" },
    { icon: TrendingUp, text: "30% de comissão em cada treino" },
    { icon: Zap, text: "Dashboard profissional exclusivo" },
  ] : [
    { icon: Star, text: "Treinos 100% personalizados" },
    { icon: Zap, text: "Gerados em 2 minutos" },
    { icon: TrendingUp, text: "Evolua com treinos adaptados" },
  ];

  return (
    <div className="flex min-h-screen w-full">
      {/* Left side - Form */}
      <div className="flex w-full flex-col justify-center p-6 md:w-1/2 md:p-10 lg:p-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8">
            <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
              <span className="text-primary">Gera</span>
              <span>Treino</span>
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              {isPersonal ? "Transforme sua carreira de personal" : "Comece sua jornada fitness hoje"}
            </p>
          </div>

          {inviteData && (
            <Alert className="mb-6 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                Você foi convidado por <strong>{inviteData.profiles?.full_name}</strong>
              </AlertDescription>
            </Alert>
          )}
          {inviteError && (
            <Alert className="mb-6" variant="destructive">
              <AlertDescription>{inviteError}</AlertDescription>
            </Alert>
          )}
          
          <SignUpForm inviteToken={invite} userType={type} />
        </div>
      </div>

      {/* Right side - Benefits */}
      <div className="hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background p-10 md:flex md:w-1/2 lg:p-16">
        <div className="mx-auto flex max-w-md flex-col justify-center">
          <h2 className="mb-8 text-3xl font-bold">
            {isPersonal ? "Revolucione seu trabalho como Personal" : "Seu treino perfeito está aqui"}
          </h2>
          
          <div className="space-y-6">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="rounded-lg bg-primary/20 p-3">
                  <benefit.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{benefit.text}</h3>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-lg bg-background/50 p-6 backdrop-blur">
            <p className="mb-2 text-sm text-muted-foreground">Junte-se a</p>
            <p className="text-3xl font-bold text-primary">+2.800</p>
            <p className="text-sm text-muted-foreground">
              {isPersonal ? "profissionais aumentando sua renda" : "pessoas transformando seus treinos"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
