import { HeroSection } from "@/components/landing/hero-section";
import { BenefitsGrid } from "@/components/landing/benefits-grid";
import { PricingCard } from "@/components/landing/pricing-card";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FAQSection } from "@/components/landing/faq-section";
import { CTAFloating } from "@/components/landing/cta-floating";
import { SocialProofBanner } from "@/components/landing/social-proof-banner";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="flex-1">
      <HeroSection />
      <SocialProofBanner />
      <BenefitsGrid />
      <PricingCard />
      <TestimonialsSection />
      <FAQSection />
      
      <section className="border-t px-4 py-24 sm:px-6 lg:px-8" id="como-funciona">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Como Funciona?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Três passos simples para revolucionar seus treinos
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Steps */}
            <div className="grid gap-8">
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  1
                </div>
                <div>
                  <h3 className="mb-2 text-xl font-semibold">Cadastre-se</h3>
                  <p className="text-muted-foreground">
                    Crie sua conta em menos de 1 minuto. Escolha se você é cliente ou personal trainer.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  2
                </div>
                <div>
                  <h3 className="mb-2 text-xl font-semibold">Preencha o Perfil</h3>
                  <p className="text-muted-foreground">
                    Informe os dados completos: objetivo, experiência, limitações, disponibilidade e preferências.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  3
                </div>
                <div>
                  <h3 className="mb-2 text-xl font-semibold">Receba o Treino</h3>
                  <p className="text-muted-foreground">
                    Nossa IA gera um treino personalizado em segundos. Visualize, edite e baixe em PDF!
                  </p>
                </div>
              </div>
            </div>
            
            {/* How it works Image */}
            <div className="relative lg:block hidden">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/landing/how.jpg"
                  alt="Interface do GeraTreino mostrando o processo"
                  width={600}
                  height={400}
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
      
      {/* Transformation CTA Section */}
      <section className="relative px-4 py-24 sm:px-6 lg:px-8 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">
                Transforme sua Carreira Hoje
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Junte-se a mais de 2.800 profissionais que já revolucionaram sua forma de trabalhar. 
                Economize tempo, aumente sua produtividade e ofereça treinos personalizados de qualidade superior.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/auth/sign-up" className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-base font-medium text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors">
                  Começar Agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link href="#preco" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-8 py-3 text-base font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
                  Ver Planos
                </Link>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                ✓ Personal trainers ganham 5 treinos grátis • ✓ Pague apenas pelo que usar • ✓ Cancele quando quiser
              </p>
            </div>
            
            {/* Transformation Image */}
            <div className="relative lg:block hidden">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/images/landing/transfomation.jpg"
                  alt="Transformação profissional com GeraTreino"
                  width={600}
                  height={400}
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
      
      <footer className="border-t bg-muted/50 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center text-sm text-muted-foreground">
          <p>&copy; 2025 GeraTreino. Todos os direitos reservados.</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <Link href="/sobre" className="hover:text-foreground">
              Sobre
            </Link>
            <Link href="/sobre#contato" className="hover:text-foreground">
              Contato
            </Link>
            <Link href="/termos" className="hover:text-foreground">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="hover:text-foreground">
              Privacidade
            </Link>
          </div>
        </div>
      </footer>
      
      <CTAFloating />
    </main>
  );
}
