"use client";

import { useEffect, useState } from "react";
import { Users, TrendingUp, Clock } from "lucide-react";

export function SocialProofBanner() {
  const [workoutCount, setWorkoutCount] = useState(2847);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setWorkoutCount(prev => prev + Math.floor(Math.random() * 3));
    }, 15000);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <section className="border-y bg-muted/50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center text-center">
            <Users className="mb-2 h-8 w-8 text-primary" />
            <div className="text-3xl font-bold">{workoutCount.toLocaleString("pt-BR")}</div>
            <div className="text-sm text-muted-foreground">Treinos Gerados</div>
          </div>
          
          <div className="flex flex-col items-center justify-center text-center">
            <TrendingUp className="mb-2 h-8 w-8 text-primary" />
            <div className="text-3xl font-bold">40%</div>
            <div className="text-sm text-muted-foreground">Aumento de Produtividade</div>
          </div>
          
          <div className="flex flex-col items-center justify-center text-center">
            <Clock className="mb-2 h-8 w-8 text-primary" />
            <div className="text-3xl font-bold">3h</div>
            <div className="text-sm text-muted-foreground">Economizadas por Dia</div>
          </div>
        </div>
      </div>
    </section>
  );
}