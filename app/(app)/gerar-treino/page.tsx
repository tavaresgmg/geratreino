"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Sparkles, Loader2 } from "lucide-react";
import Link from "next/link";

export default function GerarTreinoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [userType, setUserType] = useState<'personal' | 'client' | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const success = searchParams.get('success');
  const canceled = searchParams.get('canceled');

  useEffect(() => {
    checkProfile();
  }, []);

  const checkProfile = async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, idade, sexo, peso, altura, nivel_experiencia, objetivo, user_type')
        .eq('id', user.id)
        .single();

      setUserType(profile?.user_type || 'client');

      // Personal Trainers não precisam completar perfil próprio
      if (profile?.user_type === 'personal') {
        setHasProfile(true);
      } else {
        // Clientes precisam ter perfil completo
        const isComplete = profile && 
          profile.full_name && 
          profile.idade && 
          profile.sexo && 
          profile.peso && 
          profile.altura && 
          profile.nivel_experiencia && 
          profile.objetivo;

        setHasProfile(!!isComplete);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error checking profile:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateWorkout = async () => {
    setGenerating(true);
    setGenerateError(null);

    try {
      // Pegar session_id da URL
      const sessionId = searchParams.get('session_id') || '';
      
      const response = await fetch('/api/openai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao gerar treino');
      }

      // Redirecionar para a página do treino
      router.push(`/treino/${data.workoutId}`);
    } catch (error) {
      setGenerateError(error instanceof Error ? error.message : 'Erro ao gerar treino');
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-3xl px-4">

        {canceled && (
          <Alert className="mb-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
            <XCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            <AlertDescription className="text-yellow-800 dark:text-yellow-200">
              Pagamento cancelado. Você pode tentar novamente quando quiser.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-primary/10 p-4">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl">Gerar Treino Personalizado</CardTitle>
            <CardDescription>
              Nossa IA criará um treino único baseado no seu perfil
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {userType === 'personal' ? (
              // Fluxo para Personal Trainer
              <div className="space-y-6">
                <div className="rounded-lg bg-muted p-6">
                  <h3 className="mb-4 font-semibold">Como funciona para Personal Trainers:</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Preencha os dados do seu cliente</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>IA gera treino personalizado instantaneamente</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Envie o PDF para seu cliente</span>
                    </li>
                  </ul>
                </div>

                <div className="text-center">
                  <p className="mb-4 text-2xl font-bold">A partir de R$ 7,99</p>
                  <Button asChild size="lg" className="w-full sm:w-auto">
                    <Link href="/gerar-treino/confirmar">
                      Criar Treino para Cliente
                    </Link>
                  </Button>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Pagamento seguro via Stripe • Aceita cartão e PIX
                  </p>
                </div>
              </div>
            ) : !hasProfile ? (
              // Cliente sem perfil completo
              <div className="space-y-4">
                <Alert>
                  <AlertDescription>
                    Você precisa completar seu perfil antes de gerar um treino.
                  </AlertDescription>
                </Alert>
                <Button asChild className="w-full" size="lg">
                  <Link href="/perfil/onboarding">
                    Completar Perfil
                  </Link>
                </Button>
              </div>
            ) : (
              // Cliente com perfil completo
              <div className="space-y-6">
                <div className="rounded-lg bg-muted p-6">
                  <h3 className="mb-4 font-semibold">O que está incluído:</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Treino 100% personalizado para seu perfil</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Divisão semanal otimizada</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Exercícios com séries, repetições e descanso</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Dicas de execução e cuidados</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Download em PDF para impressão</span>
                    </li>
                  </ul>
                </div>

                <div className="text-center">
                  <p className="mb-4 text-2xl font-bold">A partir de R$ 7,99</p>
                  <Button asChild size="lg" className="w-full sm:w-auto">
                    <Link href="/gerar-treino/planos">
                      Escolher Plano
                    </Link>
                  </Button>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Pagamento seguro via Stripe • Aceita cartão e PIX
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Link 
            href={userType === 'personal' ? '/personal/dashboard' : '/dashboard'} 
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Voltar ao Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}