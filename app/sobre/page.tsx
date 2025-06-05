import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Target, 
  Users, 
  Zap,
  Award,
  TrendingUp,
  Clock,
  Shield
} from "lucide-react";
import Link from "next/link";

export default function SobrePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 bg-gradient-to-b from-primary/10 to-background">
        <div className="container mx-auto max-w-6xl text-center">
          <Badge className="mb-4" variant="secondary">Sobre Nós</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Revolucionando a Forma de Criar Treinos
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            O GeraTreino nasceu da necessidade real de Personal Trainers que perdiam 
            horas criando planilhas personalizadas para cada cliente.
          </p>
        </div>
      </section>

      {/* História Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Nossa História</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Fundado em 2025, o GeraTreino surgiu quando nossos fundadores, 
                  profissionais da área de tecnologia e fitness, perceberam o tempo 
                  desperdiçado em tarefas repetitivas na criação de treinos.
                </p>
                <p>
                  Com a missão de democratizar o acesso a treinos personalizados de 
                  qualidade, desenvolvemos uma IA treinada com mais de 10.000 treinos 
                  profissionais, capaz de gerar programas únicos em minutos.
                </p>
                <p>
                  Hoje, mais de 2.800 profissionais confiam no GeraTreino para 
                  otimizar seu tempo e oferecer o melhor serviço aos seus clientes.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <CardTitle>2.847+</CardTitle>
                  <CardDescription>Profissionais Ativos</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="text-center">
                  <Zap className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <CardTitle>10.000+</CardTitle>
                  <CardDescription>Treinos Gerados</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="text-center">
                  <Clock className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <CardTitle>3h/dia</CardTitle>
                  <CardDescription>Economia de Tempo</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <CardTitle>40%</CardTitle>
                  <CardDescription>Aumento Produtividade</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Valores Section */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nossos Valores</h2>
            <p className="text-muted-foreground">
              Princípios que guiam cada linha de código e cada interação
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Target className="h-10 w-10 mb-4 text-primary" />
                <CardTitle>Personalização</CardTitle>
                <CardDescription>
                  Cada pessoa é única. Nossos treinos respeitam individualidades, 
                  objetivos e limitações específicas.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Award className="h-10 w-10 mb-4 text-primary" />
                <CardTitle>Qualidade Profissional</CardTitle>
                <CardDescription>
                  IA treinada com metodologias comprovadas e validadas por 
                  profissionais experientes da área.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 mb-4 text-primary" />
                <CardTitle>Segurança & Privacidade</CardTitle>
                <CardDescription>
                  Seus dados e de seus clientes são tratados com máxima 
                  segurança e confidencialidade.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Contato Section */}
      <section className="py-16 px-4" id="contato">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Entre em Contato</h2>
            <p className="text-muted-foreground">
              Estamos aqui para ajudar você a revolucionar seus treinos
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email
                </CardTitle>
                <CardDescription>
                  Para dúvidas, sugestões ou suporte técnico
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link 
                  href="mailto:contato@gtechgo.com"
                  className="text-lg font-medium hover:text-primary transition-colors"
                >
                  contato@gtechgo.com
                </Link>
                <p className="text-sm text-muted-foreground mt-2">
                  Respondemos em até 24 horas úteis
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  WhatsApp
                </CardTitle>
                <CardDescription>
                  Atendimento rápido e personalizado
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link 
                  href="https://wa.me/5562992120296"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-medium hover:text-primary transition-colors"
                >
                  (62) 99212-0296
                </Link>
                <p className="text-sm text-muted-foreground mt-2">
                  Segunda a Sexta, 9h às 18h
                </p>
                <Button asChild className="mt-4 w-full" variant="outline">
                  <Link 
                    href="https://wa.me/5562992120296?text=Olá! Gostaria de saber mais sobre o GeraTreino."
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Chamar no WhatsApp
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-8 max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Localização
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                GTech Solutions<br />
                Goiânia, GO - Brasil<br />
                Atendimento 100% Online
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-4">
            Pronto para Revolucionar seus Treinos?
          </h2>
          <p className="text-muted-foreground mb-8">
            Junte-se a milhares de profissionais que já economizam horas por dia
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/auth/sign-up">
                Começar Agora
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/#preco">
                Ver Planos e Preços
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}