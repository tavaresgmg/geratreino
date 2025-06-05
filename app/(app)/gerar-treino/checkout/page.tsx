"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createCheckoutSession = async () => {
      try {
        const pack = searchParams.get('pack') || 'single';
        const response = await fetch(`/api/stripe/checkout?pack=${pack}`, {
          method: 'POST',
        });

        if (!response.ok) {
          throw new Error('Failed to create checkout session');
        }

        const { url } = await response.json();
        
        if (url) {
          window.location.href = url;
        } else {
          throw new Error('No checkout URL received');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao processar pagamento');
        setIsLoading(false);
      }
    };

    createCheckoutSession();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-destructive">Erro no Pagamento</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.back()} className="w-full">
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <div className="relative">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          </div>
          <CardTitle>Preparando seu pagamento</CardTitle>
          <CardDescription>
            Você será redirecionado para o checkout seguro do Stripe
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-center text-sm text-muted-foreground">
            <p>Por favor, aguarde enquanto preparamos tudo...</p>
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span>Pagamento 100% seguro via Stripe</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}