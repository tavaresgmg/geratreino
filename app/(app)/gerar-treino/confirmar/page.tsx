"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface WorkoutParams {
  nome: string;
  idade: number;
  sexo: string;
  peso: number;
  altura: number;
  nivel_experiencia: string;
  objetivo: string;
  dias_treino: number;
  tempo_treino: string;
  equipamentos: string;
  lesoes: string[];
  formato_corpo: string;
  observacoes: string;
}

const lesoesList = [
  "Joelho direito",
  "Joelho esquerdo",
  "Ombro direito",
  "Ombro esquerdo",
  "Coluna lombar",
  "Coluna cervical",
  "Tornozelo",
  "Cotovelo",
  "Punho",
  "Quadril",
  "Nenhuma"
];

export default function ConfirmarTreinoPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userType, setUserType] = useState<'personal' | 'client'>('client');
  const [profile, setProfile] = useState<WorkoutParams>({
    nome: "",
    idade: 0,
    sexo: "",
    peso: 0,
    altura: 0,
    nivel_experiencia: "",
    objetivo: "",
    dias_treino: 3,
    tempo_treino: "60",
    equipamentos: "completa",
    lesoes: [],
    formato_corpo: "mesomorfo",
    observacoes: ""
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) {
        setUserType(data.user_type || 'client');
        
        // Se for Personal, limpa os dados para preencher dados do cliente
        if (data.user_type === 'personal') {
          setProfile({
            nome: "",
            idade: 0,
            sexo: "",
            peso: 0,
            altura: 0,
            nivel_experiencia: "",
            objetivo: "",
            dias_treino: 3,
            tempo_treino: "60",
            equipamentos: "completa",
            lesoes: [],
            formato_corpo: "mesomorfo",
            observacoes: ""
          });
        } else {
          // Se for cliente, carrega seus próprios dados
          setProfile({
            nome: data.full_name || "",
            idade: data.idade || 0,
            sexo: data.sexo || "",
            peso: data.peso || 0,
            altura: data.altura || 0,
            nivel_experiencia: data.nivel_experiencia || "",
            objetivo: data.objetivo || "",
            dias_treino: 3,
            tempo_treino: "60",
            equipamentos: "completa",
            lesoes: data.restricoes_medicas || [],
            formato_corpo: "mesomorfo",
            observacoes: ""
          });
        }
      }
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading profile:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/openai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          sessionId,
          customProfile: {
            ...profile,
            // Converter altura de metros para centímetros
            altura: profile.altura * 100
          }
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao gerar treino');
      }

      router.push(`/treino/${data.workoutId}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro ao gerar treino');
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>
            {userType === 'personal' 
              ? 'Dados do Cliente para o Treino' 
              : 'Confirme seus dados para o treino'}
          </CardTitle>
          <CardDescription>
            {userType === 'personal'
              ? 'Preencha as informações do seu cliente para gerar um treino personalizado'
              : 'Revise e ajuste as informações para gerar um treino perfeito para você'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="nome">
                {userType === 'personal' ? 'Nome do Cliente' : 'Nome completo'}
              </Label>
              <Input
                id="nome"
                value={profile.nome}
                onChange={(e) => setProfile({...profile, nome: e.target.value})}
                placeholder={userType === 'personal' ? 'Ex: João Silva' : ''}
              />
            </div>
            
            <div>
              <Label htmlFor="idade">Idade</Label>
              <Input
                id="idade"
                type="number"
                value={profile.idade}
                onChange={(e) => setProfile({...profile, idade: Number(e.target.value)})}
              />
            </div>
            
            <div>
              <Label htmlFor="peso">Peso (kg)</Label>
              <Input
                id="peso"
                type="number"
                step="0.1"
                value={profile.peso}
                onChange={(e) => setProfile({...profile, peso: Number(e.target.value)})}
              />
            </div>
            
            <div>
              <Label htmlFor="altura">Altura (m)</Label>
              <Input
                id="altura"
                type="number"
                step="0.01"
                value={profile.altura}
                onChange={(e) => setProfile({...profile, altura: Number(e.target.value)})}
              />
            </div>
          </div>

          <div>
            <Label>Sexo</Label>
            <RadioGroup 
              value={profile.sexo} 
              onValueChange={(value) => setProfile({...profile, sexo: value})}
              className="flex gap-4 mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="masculino" id="masculino" />
                <Label htmlFor="masculino">Masculino</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="feminino" id="feminino" />
                <Label htmlFor="feminino">Feminino</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="objetivo">Objetivo principal</Label>
            <Input
              id="objetivo"
              value={profile.objetivo}
              onChange={(e) => setProfile({...profile, objetivo: e.target.value})}
              placeholder="Ex: Hipertrofia, Emagrecimento, Condicionamento..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="dias_treino">Dias disponíveis por semana</Label>
              <Select 
                value={profile.dias_treino.toString()} 
                onValueChange={(value) => setProfile({...profile, dias_treino: Number(value)})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 dias</SelectItem>
                  <SelectItem value="4">4 dias</SelectItem>
                  <SelectItem value="5">5 dias</SelectItem>
                  <SelectItem value="6">6 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="tempo_treino">Tempo disponível por treino</Label>
              <Select 
                value={profile.tempo_treino} 
                onValueChange={(value) => setProfile({...profile, tempo_treino: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="45">45 minutos</SelectItem>
                  <SelectItem value="60">60 minutos</SelectItem>
                  <SelectItem value="75">75 minutos</SelectItem>
                  <SelectItem value="90">90 minutos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Nível de experiência</Label>
            <RadioGroup 
              value={profile.nivel_experiencia} 
              onValueChange={(value) => setProfile({...profile, nivel_experiencia: value})}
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

          <div>
            <Label>Equipamentos disponíveis</Label>
            <RadioGroup 
              value={profile.equipamentos} 
              onValueChange={(value) => setProfile({...profile, equipamentos: value})}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="completa" id="completa" />
                <Label htmlFor="completa">Academia completa</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="basica" id="basica" />
                <Label htmlFor="basica">Academia básica (sem alguns equipamentos)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="casa" id="casa" />
                <Label htmlFor="casa">Treino em casa (halteres e elásticos)</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label>Lesões ou limitações</Label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {lesoesList.map((lesao) => (
                <div key={lesao} className="flex items-center space-x-2">
                  <Checkbox
                    id={lesao}
                    checked={profile.lesoes.includes(lesao)}
                    onCheckedChange={(checked) => {
                      if (lesao === "Nenhuma") {
                        setProfile({...profile, lesoes: checked ? ["Nenhuma"] : []});
                      } else {
                        const newLesoes = checked 
                          ? [...profile.lesoes.filter(l => l !== "Nenhuma"), lesao]
                          : profile.lesoes.filter(l => l !== lesao);
                        setProfile({...profile, lesoes: newLesoes});
                      }
                    }}
                  />
                  <Label htmlFor={lesao} className="text-sm font-normal">
                    {lesao}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="observacoes">Observações adicionais (opcional)</Label>
            <Input
              id="observacoes"
              value={profile.observacoes}
              onChange={(e) => setProfile({...profile, observacoes: e.target.value})}
              placeholder="Ex: Prefiro treinos com superséries, não gosto de leg press..."
            />
          </div>

          <Button 
            onClick={handleGenerate} 
            disabled={generating} 
            className="w-full"
            size="lg"
          >
            {generating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Gerando seu treino personalizado...
              </>
            ) : (
              "Gerar Meu Treino Personalizado"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}