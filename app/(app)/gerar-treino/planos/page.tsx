"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Package, Crown } from "lucide-react";

const pricingOptions = [
  {
    id: 'single',
    name: 'Treino Único',
    price: 7.99,
    unit: 'por treino',
    description: 'Ideal para testar',
    workouts: 1,
    pricePerWorkout: 7.99,
    badge: null,
    icon: Zap,
  },
  {
    id: 'pack30',
    name: 'Pacote 30 Treinos',
    price: 49.99,
    unit: 'pacote',
    description: 'Para profissionais',
    workouts: 30,
    pricePerWorkout: 1.67,
    badge: 'Mais Popular',
    icon: Package,
    savings: 'Economia de R$ 189,71'
  },
  {
    id: 'pack100',
    name: 'Pacote 100 Treinos',
    price: 99.99,
    unit: 'pacote',
    description: 'Melhor custo-benefício',
    workouts: 100,
    pricePerWorkout: 1.00,
    badge: 'Melhor Valor',
    icon: Crown,
    savings: 'Economia de R$ 699,01'
  }
];

const features = [
  "Treino 100% personalizado com IA",
  "Baseado no perfil completo",
  "Divisão semanal otimizada",
  "Download em PDF",
];

export default function PlanosPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState('single');
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = () => {
    setIsLoading(true);
    router.push(`/gerar-treino/checkout?pack=${selectedPlan}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-12 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Escolha seu Plano</h1>
          <p className="text-lg text-muted-foreground">
            Selecione o plano ideal para suas necessidades
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto mb-12">
          {pricingOptions.map((option) => (
            <Card 
              key={option.id}
              className={`relative overflow-hidden cursor-pointer transition-all ${
                selectedPlan === option.id 
                  ? 'border-primary shadow-xl scale-105' 
                  : 'border-border/50 hover:border-primary/50'
              }`}
              onClick={() => setSelectedPlan(option.id)}
            >
              {option.badge && (
                <div className="absolute right-0 top-0">
                  <Badge className="rounded-bl-lg rounded-tr-none bg-primary px-3 py-1">
                    {option.badge}
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                  <option.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{option.name}</CardTitle>
                <CardDescription>{option.description}</CardDescription>
                
                <div className="mt-6">
                  <span className="text-4xl font-bold">R$ {option.price}</span>
                  <span className="ml-2 text-muted-foreground">/{option.unit}</span>
                </div>
                
                {option.workouts > 1 && (
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-muted-foreground">
                      R$ {option.pricePerWorkout.toFixed(2)} por treino
                    </p>
                    {option.savings && (
                      <p className="text-sm font-medium text-green-600">
                        {option.savings}
                      </p>
                    )}
                  </div>
                )}
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="mb-6 rounded-lg bg-muted/50 p-4 text-center">
                  <p className="text-2xl font-bold">{option.workouts}</p>
                  <p className="text-sm text-muted-foreground">
                    {option.workouts === 1 ? 'Treino' : 'Treinos'}
                  </p>
                </div>
                
                <ul className="space-y-2">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter>
                <div className={`w-full h-10 flex items-center justify-center rounded-md text-sm font-medium ${
                  selectedPlan === option.id 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {selectedPlan === option.id ? 'Selecionado' : 'Selecionar'}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="max-w-2xl mx-auto text-center">
          <Button 
            size="lg" 
            onClick={handleContinue}
            disabled={isLoading}
            className="min-w-[200px]"
          >
            {isLoading ? 'Processando...' : 'Continuar para Pagamento'}
          </Button>
          
          <p className="mt-4 text-sm text-muted-foreground">
            Pagamento seguro via Stripe. Aceita cartão de crédito e PIX.
          </p>
        </div>
      </div>
    </div>
  );
}