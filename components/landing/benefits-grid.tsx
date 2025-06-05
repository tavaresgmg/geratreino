import { 
  Zap, 
  Brain, 
  Shield, 
  Smartphone, 
  Users, 
  BarChart3 
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

const benefits = [
  {
    icon: Zap,
    title: "Geração Instantânea",
    description: "Crie treinos completos em menos de 2 minutos, economizando horas de trabalho manual."
  },
  {
    icon: Brain,
    title: "IA Avançada",
    description: "Algoritmos treinados com milhares de treinos reais de profissionais renomados."
  },
  {
    icon: Shield,
    title: "100% Personalizado",
    description: "Cada treino é único, adaptado ao perfil, objetivos e limitações do aluno."
  },
  {
    icon: Smartphone,
    title: "Acesso Móvel",
    description: "Visualize, edite e compartilhe treinos de qualquer dispositivo, a qualquer hora."
  },
  {
    icon: Users,
    title: "Para Profissionais",
    description: "Ferramenta desenvolvida por e para personal trainers e educadores físicos."
  },
  {
    icon: BarChart3,
    title: "Resultados Comprovados",
    description: "Aumente sua produtividade em 40% e atenda mais alunos com qualidade."
  }
];

export function BenefitsGrid() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8" id="beneficios">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Por que escolher o GeraTreino?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Tecnologia de ponta para revolucionar sua forma de criar treinos
          </p>
        </div>
        
        <div className="mt-16 grid lg:grid-cols-2 gap-12 items-center">
          {/* Benefits Cards */}
          <div className="grid gap-8 sm:grid-cols-2">
            {benefits.map((benefit, index) => (
              <Card key={index} className="group relative overflow-hidden border-border/50 transition-all hover:border-primary/50 hover:shadow-lg">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <CardContent className="relative p-6">
                  <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Benefits Image */}
          <div className="relative lg:block hidden">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/images/landing/benefits.jpg"
                alt="Personal trainer analisando dados no tablet"
                width={600}
                height={600}
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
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