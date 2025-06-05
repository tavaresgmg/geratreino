import { LoginForm } from "@/components/login-form";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Star, Users } from "lucide-react";

export default function Page() {
  const testimonials = [
    {
      name: "Carlos Silva",
      role: "Personal Trainer",
      content: "Aumentei minha renda em 40% no primeiro mês usando o GeraTreino.",
      rating: 5,
    },
    {
      name: "Ana Costa",
      role: "Cliente",
      content: "Treinos perfeitos para meu nível. Já perdi 8kg em 2 meses!",
      rating: 5,
    },
  ];

  return (
    <div className="flex min-h-screen w-full">
      {/* Left side - Benefits */}
      <div className="hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background p-10 md:flex md:w-1/2 lg:p-16">
        <div className="mx-auto flex max-w-md flex-col justify-center">
          <Link href="/" className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início
          </Link>
          
          <h2 className="mb-8 text-3xl font-bold">
            Bem-vindo de volta!
          </h2>
          
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-primary" />
              <span>Acesse seus treinos salvos</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-primary" />
              <span>Continue de onde parou</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-primary" />
              <span>Acompanhe seu progresso</span>
            </div>
          </div>

          <div className="mt-12 space-y-6">
            <h3 className="text-lg font-semibold">O que nossos usuários dizem</h3>
            {testimonials.map((testimonial, index) => (
              <div key={index} className="rounded-lg bg-background/50 p-4 backdrop-blur">
                <div className="mb-2 flex items-center gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="mb-2 text-sm">{testimonial.content}</p>
                <p className="text-xs text-muted-foreground">
                  {testimonial.name} • {testimonial.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex w-full flex-col justify-center p-6 md:w-1/2 md:p-10 lg:p-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8">
            <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
              <span className="text-primary">Gera</span>
              <span>Treino</span>
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">
              Entre na sua conta para continuar
            </p>
          </div>
          
          <LoginForm />
          
          <div className="mt-8 rounded-lg border bg-muted/50 p-4 text-center">
            <p className="mb-2 text-sm font-medium">É Personal Trainer?</p>
            <p className="mb-3 text-xs text-muted-foreground">
              Ganhe 30% de comissão em cada treino
            </p>
            <Link 
              href="/auth/sign-up?type=personal" 
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <Users className="h-4 w-4" />
              Cadastre-se como Personal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
