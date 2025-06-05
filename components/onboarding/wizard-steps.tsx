"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { ProfileData } from "@/app/(app)/perfil/onboarding/page";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

interface WizardStepsProps {
  currentStep: number;
  profileData: ProfileData;
  setProfileData: (data: ProfileData) => void;
  onNext: () => void;
  onBack: () => void;
  onSave: () => void;
  isLoading?: boolean;
  error?: string | null;
}

const restricoesOptions = [
  "Lesão no joelho",
  "Lesão no ombro",
  "Lesão nas costas",
  "Hipertensão",
  "Diabetes",
  "Problemas cardíacos",
  "Gestação",
  "Pós-operatório",
  "Artrite/Artrose",
  "Outra"
];

export function OnboardingWizard({
  currentStep,
  profileData,
  setProfileData,
  onNext,
  onBack,
  onSave,
  isLoading,
  error
}: WizardStepsProps) {
  const updateField = (field: keyof ProfileData, value: any) => {
    setProfileData({ ...profileData, [field]: value });
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return profileData.full_name && profileData.idade && profileData.sexo;
      case 1:
        return profileData.peso && profileData.altura && profileData.nivel_experiencia;
      case 2:
        return profileData.objetivo;
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {currentStep === 0 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="full_name">Nome completo</Label>
            <Input
              id="full_name"
              value={profileData.full_name}
              onChange={(e) => updateField("full_name", e.target.value)}
              placeholder="João Silva"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="idade">Idade</Label>
            <Input
              id="idade"
              type="number"
              min="14"
              max="100"
              value={profileData.idade}
              onChange={(e) => updateField("idade", e.target.value)}
              placeholder="25"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label>Sexo</Label>
            <RadioGroup
              value={profileData.sexo}
              onValueChange={(value) => updateField("sexo", value)}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="masculino" id="masculino" />
                <Label htmlFor="masculino">Masculino</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="feminino" id="feminino" />
                <Label htmlFor="feminino">Feminino</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="outro" id="outro" />
                <Label htmlFor="outro">Outro</Label>
              </div>
            </RadioGroup>
          </div>
        </div>
      )}

      {currentStep === 1 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="peso">Peso (kg)</Label>
            <Input
              id="peso"
              type="number"
              min="30"
              max="300"
              step="0.1"
              value={profileData.peso}
              onChange={(e) => updateField("peso", e.target.value)}
              placeholder="75.5"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="altura">Altura (m)</Label>
            <Input
              id="altura"
              type="number"
              min="1"
              max="2.5"
              step="0.01"
              value={profileData.altura}
              onChange={(e) => updateField("altura", e.target.value)}
              placeholder="1.75"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label>Nível de experiência</Label>
            <RadioGroup
              value={profileData.nivel_experiencia}
              onValueChange={(value) => updateField("nivel_experiencia", value)}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="iniciante" id="iniciante" />
                <Label htmlFor="iniciante">Iniciante (menos de 6 meses)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="intermediario" id="intermediario" />
                <Label htmlFor="intermediario">Intermediário (6 meses a 2 anos)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="avancado" id="avancado" />
                <Label htmlFor="avancado">Avançado (mais de 2 anos)</Label>
              </div>
            </RadioGroup>
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="objetivo">Objetivo principal</Label>
            <Input
              id="objetivo"
              value={profileData.objetivo}
              onChange={(e) => updateField("objetivo", e.target.value)}
              placeholder="Ex: Hipertrofia, Emagrecimento, Condicionamento..."
              className="mt-1"
            />
          </div>
          
          <div>
            <Label>Restrições médicas ou lesões</Label>
            <div className="mt-2 space-y-2">
              {restricoesOptions.map((restricao) => (
                <div key={restricao} className="flex items-center space-x-2">
                  <Checkbox
                    id={restricao}
                    checked={profileData.restricoes_medicas.includes(restricao)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        updateField("restricoes_medicas", [...profileData.restricoes_medicas, restricao]);
                      } else {
                        updateField(
                          "restricoes_medicas",
                          profileData.restricoes_medicas.filter((r) => r !== restricao)
                        );
                      }
                    }}
                  />
                  <Label htmlFor={restricao} className="text-sm font-normal cursor-pointer">
                    {restricao}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-4">
          <h3 className="font-semibold">Confirme seus dados:</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Nome:</span> {profileData.full_name}
            </div>
            <div>
              <span className="font-medium">Idade:</span> {profileData.idade} anos
            </div>
            <div>
              <span className="font-medium">Sexo:</span> {profileData.sexo}
            </div>
            <div>
              <span className="font-medium">Peso:</span> {profileData.peso} kg
            </div>
            <div>
              <span className="font-medium">Altura:</span> {profileData.altura} m
            </div>
            <div>
              <span className="font-medium">Experiência:</span> {profileData.nivel_experiencia}
            </div>
            <div>
              <span className="font-medium">Objetivo:</span> {profileData.objetivo}
            </div>
            {profileData.restricoes_medicas.length > 0 && (
              <div>
                <span className="font-medium">Restrições:</span>{" "}
                {profileData.restricoes_medicas.join(", ")}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={currentStep === 0 || isLoading}
        >
          Voltar
        </Button>
        
        {currentStep < 3 ? (
          <Button onClick={onNext} disabled={!isStepValid() || isLoading}>
            Próximo
          </Button>
        ) : (
          <Button onClick={onSave} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar Perfil"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}