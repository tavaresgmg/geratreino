"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Como a IA personaliza os treinos?",
    answer: "Nossa IA analisa o perfil completo do aluno incluindo idade, sexo, peso, altura, nível de experiência, objetivos e restrições médicas. Com base nesses dados e em milhares de treinos de referência, gera um programa único e otimizado."
  },
  {
    question: "Posso editar o treino depois de gerado?",
    answer: "Sim! Após a geração, você pode visualizar o treino completo e fazer ajustes conforme necessário. O treino fica disponível por 90 dias para consulta e download."
  },
  {
    question: "O treino substitui um personal trainer?",
    answer: "Não. O GeraTreino é uma ferramenta para auxiliar profissionais, não substituí-los. Ele acelera o processo de criação, mas a supervisão e ajustes do profissional continuam essenciais."
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer: "Aceitamos cartões de crédito, débito e PIX através do Stripe, garantindo segurança total nas transações. O pagamento é processado instantaneamente."
  },
  {
    question: "Quantos treinos posso gerar?",
    answer: "Não há limite! Oferecemos treino único por R$ 7,99 ou pacotes com melhor custo-benefício: 30 treinos por R$ 49,99 e 100 treinos por R$ 99,99. Sem mensalidades ou compromissos."
  },
  {
    question: "Os treinos são baseados em quê?",
    answer: "Nossa IA foi treinada com mais de 10.000 treinos reais criados por profissionais certificados, seguindo as melhores práticas da educação física e musculação."
  }
];

export function FAQSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8" id="faq">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Perguntas Frequentes
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Tire suas dúvidas sobre o GeraTreino
          </p>
        </div>
        
        <Accordion type="single" collapsible className="mt-16">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        
        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            Ainda tem dúvidas?{" "}
            <a href="mailto:contato@geratreino.com" className="font-medium text-primary hover:underline">
              Entre em contato
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}