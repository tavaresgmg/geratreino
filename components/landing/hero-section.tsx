"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Sparkles, TrendingUp } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
      <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-24 left-0 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
      
      <div className="relative mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>IA treinada com +10.000 treinos profissionais</span>
            </div>
            
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Crie treinos <span className="text-primary">personalizados</span>
              <br />
              em apenas 2 minutos
            </h1>
            
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl lg:mx-0">
              Economize horas de trabalho. Nossa IA gera treinos únicos baseados no perfil, 
              objetivos e limitações de cada pessoa. Usado por +2.800 profissionais.
            </p>
            
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
              <Button asChild size="lg" className="min-w-[200px]">
                <Link href="/auth/sign-up">
                  Sou Cliente
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-w-[200px]">
                <Link href="/auth/sign-up?type=personal">
                  Sou Personal Trainer
                </Link>
              </Button>
            </div>
            
            <div className="mt-12 flex flex-col items-center gap-6 sm:flex-row lg:justify-start">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">
                  Economize <span className="text-primary">3h por dia</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">
                  Aumente em <span className="text-primary">40%</span> sua produtividade
                </span>
              </div>
            </div>
          </div>
          
          {/* Hero Image */}
          <div className="relative lg:block hidden">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/images/landing/hero.jpg"
                alt="Personal trainer usando GeraTreino no tablet"
                width={600}
                height={400}
                className="w-full h-auto object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent" />
            </div>
            {/* Decorative elements */}
            <div className="absolute -z-10 top-10 right-10 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
            <div className="absolute -z-10 bottom-10 left-10 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
}