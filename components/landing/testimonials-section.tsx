import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import Image from "next/image";

const testimonials = [
  {
    name: "Carlos Silva",
    role: "Personal Trainer - SP",
    content: "O GeraTreino revolucionou meu trabalho. Consigo atender 3x mais alunos mantendo a qualidade personalizada. Recomendo!",
    rating: 5,
    avatar: "CS"
  },
  {
    name: "Ana Beatriz",
    role: "Educadora Física - RJ", 
    content: "Economizo pelo menos 3 horas por dia. A IA entende perfeitamente as necessidades de cada aluno. Ferramenta indispensável!",
    rating: 5,
    avatar: "AB"
  },
  {
    name: "Roberto Lima",
    role: "Dono de Academia - MG",
    content: "Implementamos o GeraTreino para nossa equipe. A produtividade aumentou 40% e os alunos adoram a personalização.",
    rating: 5,
    avatar: "RL"
  }
];

export function TestimonialsSection() {
  return (
    <section className="bg-muted/50 px-4 py-24 sm:px-6 lg:px-8" id="depoimentos">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            O que dizem nossos clientes
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Mais de 2.800 profissionais já transformaram sua rotina
          </p>
        </div>
        
        <div className="mt-16 grid lg:grid-cols-2 gap-12 items-center">
          {/* Testimonials Cards */}
          <div className="grid gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-border/50">
                <CardContent className="p-6">
                  <div className="mb-4 flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                    ))}
                  </div>
                  
                  <p className="mb-6 text-muted-foreground">
                    "{testimonial.content}"
                  </p>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Testimonial Image */}
          <div className="relative lg:block hidden">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/images/landing/depoiment.jpg"
                alt="Profissionais satisfeitos usando GeraTreino"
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