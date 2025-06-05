"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Package, Crown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const features = [
  "Treino 100% personalizado com IA",
  "Baseado no perfil completo do aluno",
  "Divisão semanal otimizada",
  "Exercícios com séries e repetições",
  "Dicas de execução incluídas",
  "Download em PDF",
  "Válido por 90 dias"
];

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

export function PricingCard() {
  const [selectedPlan, setSelectedPlan] = useState('pack30');

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8" id="preco">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Escolha seu Plano
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Sem mensalidades. Pague apenas pelos treinos que gerar.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Personal trainers ganham 5 treinos grátis ao se cadastrar!
          </p>
        </div>
        
        <div className="mx-auto mt-16 grid gap-8 lg:grid-cols-3 max-w-5xl">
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
                  {features.slice(0, 4).map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter>
                <Button 
                  asChild 
                  className="w-full" 
                  size="lg"
                  variant={selectedPlan === option.id ? 'default' : 'outline'}
                >
                  <Link href={`/auth/sign-up?plan=${option.id}`}>
                    Escolher Plano
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        
        <div className="mt-16 mx-auto max-w-3xl">
          <div className="rounded-lg bg-muted/50 p-6">
            <h3 className="text-lg font-semibold mb-4">Todos os planos incluem:</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
          
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Pagamento seguro via Stripe. Aceita cartão de crédito e PIX.
          </p>
        </div>
      </div>
    </section>
  );
}