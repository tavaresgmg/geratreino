"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";

interface FormData {
  full_name: string;
  cpf: string;
  phone: string;
  cref: string;
  bio: string;
  specialties: string[];
  experience_years: number;
  instagram: string;
  pix_key: string;
}

const SPECIALTIES = [
  "Musculação",
  "Emagrecimento",
  "Hipertrofia",
  "Condicionamento Físico",
  "Funcional",
  "Idosos",
  "Reabilitação",
  "Esportes",
  "Gestantes",
  "Nutrição Esportiva"
];

export default function PersonalOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    full_name: "",
    cpf: "",
    phone: "",
    cref: "",
    bio: "",
    specialties: [],
    experience_years: 0,
    instagram: "",
    pix_key: ""
  });

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.full_name && formData.cpf && formData.phone;
      case 2:
        return formData.cref && formData.experience_years > 0 && formData.specialties.length > 0;
      case 3:
        return formData.pix_key;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      // Atualizar perfil
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.full_name,
          professional_info: {
            cpf: formData.cpf,
            phone: formData.phone,
            cref: formData.cref,
            bio: formData.bio,
            specialties: formData.specialties,
            experience_years: formData.experience_years,
            instagram: formData.instagram,
            pix_key: formData.pix_key
          }
        })
        .eq("id", user.id);

      if (error) throw error;

      router.push("/personal/dashboard");
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error updating profile:", error);
      }
      alert("Erro ao salvar perfil. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Complete seu Perfil Profissional</CardTitle>
          <CardDescription>
            Preencha suas informações para começar a usar o GeraTreino como Personal Trainer
          </CardDescription>
          <Progress value={progress} className="mt-4" />
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Informações Pessoais</h3>
              
              <div className="space-y-2">
                <Label htmlFor="full_name">Nome Completo</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  placeholder="João Silva"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpf">CPF</Label>
                <Input
                  id="cpf"
                  name="cpf"
                  value={formData.cpf}
                  onChange={handleInputChange}
                  placeholder="123.456.789-00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="(11) 98765-4321"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Informações Profissionais</h3>
              
              <div className="space-y-2">
                <Label htmlFor="cref">CREF</Label>
                <Input
                  id="cref"
                  name="cref"
                  value={formData.cref}
                  onChange={handleInputChange}
                  placeholder="123456-G/SP"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_years">Anos de Experiência</Label>
                <Input
                  id="experience_years"
                  name="experience_years"
                  type="number"
                  value={formData.experience_years}
                  onChange={handleInputChange}
                  min="0"
                  max="50"
                />
              </div>

              <div className="space-y-2">
                <Label>Especialidades</Label>
                <div className="grid grid-cols-2 gap-2">
                  {SPECIALTIES.map(specialty => (
                    <Button
                      key={specialty}
                      type="button"
                      variant={formData.specialties.includes(specialty) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleSpecialty(specialty)}
                      className="justify-start"
                    >
                      {formData.specialties.includes(specialty) && (
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                      )}
                      {specialty}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Biografia (opcional)</Label>
                <Textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Conte um pouco sobre você e sua experiência..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram (opcional)</Label>
                <Input
                  id="instagram"
                  name="instagram"
                  value={formData.instagram}
                  onChange={handleInputChange}
                  placeholder="@seuinstagram"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Informações de Pagamento</h3>
              
              <div className="rounded-lg bg-muted p-4 mb-4">
                <p className="text-sm">
                  Você receberá <span className="font-semibold">30% de comissão</span> sobre cada treino 
                  gerado pelos seus clientes. Os pagamentos são processados mensalmente.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pix_key">Chave PIX</Label>
                <Input
                  id="pix_key"
                  name="pix_key"
                  value={formData.pix_key}
                  onChange={handleInputChange}
                  placeholder="CPF, Email, Telefone ou Chave Aleatória"
                />
                <p className="text-xs text-muted-foreground">
                  Esta chave será usada para receber suas comissões
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>

            {step < totalSteps ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
              >
                Próximo
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed() || loading}
              >
                {loading ? "Salvando..." : "Concluir Cadastro"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}