"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { OnboardingWizard } from "@/components/onboarding/wizard-steps";
import { ProgressBar } from "@/components/onboarding/progress-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export interface ProfileData {
  full_name: string;
  idade: number | "";
  sexo: "masculino" | "feminino" | "outro" | "";
  peso: number | "";
  altura: number | "";
  nivel_experiencia: "iniciante" | "intermediario" | "avancado" | "";
  objetivo: string;
  restricoes_medicas: string[];
}

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [profileData, setProfileData] = useState<ProfileData>({
    full_name: "",
    idade: "",
    sexo: "",
    peso: "",
    altura: "",
    nivel_experiencia: "",
    objetivo: "",
    restricoes_medicas: []
  });

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/auth/login");
        return;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: profileData.full_name,
          idade: Number(profileData.idade),
          sexo: profileData.sexo,
          peso: Number(profileData.peso),
          altura: Number(profileData.altura),
          nivel_experiencia: profileData.nivel_experiencia,
          objetivo: profileData.objetivo,
          restricoes_medicas: profileData.restricoes_medicas,
          updated_at: new Date().toISOString()
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      router.push("/gerar-treino");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar perfil");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          
          <h1 className="text-3xl font-bold">Complete seu Perfil</h1>
          <p className="mt-2 text-muted-foreground">
            Precisamos de algumas informações para criar treinos personalizados
          </p>
        </div>

        <ProgressBar currentStep={currentStep} totalSteps={4} />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>
              {currentStep === 0 && "Dados Básicos"}
              {currentStep === 1 && "Medidas Corporais"}
              {currentStep === 2 && "Objetivos e Experiência"}
              {currentStep === 3 && "Confirmação"}
            </CardTitle>
            <CardDescription>
              {currentStep === 0 && "Informações pessoais básicas"}
              {currentStep === 1 && "Suas medidas atuais"}
              {currentStep === 2 && "O que você busca alcançar"}
              {currentStep === 3 && "Revise seus dados antes de salvar"}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <OnboardingWizard
              currentStep={currentStep}
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
              onBack={handleBack}
              onSave={handleSave}
              isLoading={isLoading}
              error={error}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}