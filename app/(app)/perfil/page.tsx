"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Save, User, Shield, Bell } from "lucide-react";

interface Profile {
  id: string;
  full_name: string;
  idade: number;
  sexo: string;
  peso: number;
  altura: number;
  nivel_experiencia: string;
  objetivo: string;
  restricoes_medicas: string[];
  user_type: string;
  personal_id?: string;
}

const RESTRICOES_MEDICAS_OPTIONS = [
  "Hipertensão",
  "Diabetes",
  "Problemas cardíacos",
  "Lesão no joelho",
  "Lesão no ombro",
  "Lesão na coluna",
  "Asma",
  "Artrite",
  "Osteoporose",
  "Gravidez",
  "Pós-operatório",
  "Outros"
];

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [personalInfo, setPersonalInfo] = useState<any>(null);

  useEffect(() => {
    // Timeout de segurança
    const timeoutId = setTimeout(() => {
      if (loading) {
        console.error("Profile loading timeout");
        setLoading(false);
      }
    }, 10000); // 10 segundos

    loadProfile();

    return () => clearTimeout(timeoutId);
  }, []);

  const loadProfile = async () => {
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError) {
        console.error("Auth error:", authError);
        setLoading(false);
        return;
      }

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Profile fetch error:", error);
        setLoading(false);
        return;
      }

      setProfile(data);

      // Se for cliente, carregar info do personal vinculado
      if (data?.personal_id) {
        const { data: personalData, error: personalError } = await supabase
          .from("profiles")
          .select("full_name, professional_info")
          .eq("id", data.personal_id)
          .single();
          
        if (!personalError && personalData) {
          setPersonalInfo(personalData);
        }
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name,
          idade: profile.idade,
          sexo: profile.sexo,
          peso: profile.peso,
          altura: profile.altura,
          nivel_experiencia: profile.nivel_experiencia,
          objetivo: profile.objetivo,
          restricoes_medicas: profile.restricoes_medicas
        })
        .eq("id", profile.id);

      if (error) throw error;

      alert("Perfil atualizado com sucesso!");
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error saving profile:", error);
      }
      alert("Erro ao salvar perfil. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const toggleRestricao = (restricao: string) => {
    if (!profile) return;
    
    const restricoes = profile.restricoes_medicas || [];
    const newRestricoes = restricoes.includes(restricao)
      ? restricoes.filter(r => r !== restricao)
      : [...restricoes, restricao];
    
    setProfile({ ...profile, restricoes_medicas: newRestricoes });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <p>Erro ao carregar perfil</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Meu Perfil</h1>
        <p className="mt-2 text-muted-foreground">
          Gerencie suas informações pessoais e preferências
        </p>
      </div>

      {/* Status do perfil */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Status do Perfil</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Badge variant={profile.user_type === 'personal' ? 'default' : 'secondary'}>
                {profile.user_type === 'personal' ? 'Personal Trainer' : 'Cliente'}
              </Badge>
              {personalInfo && (
                <p className="text-sm text-muted-foreground">
                  Vinculado a: <span className="font-medium">{personalInfo.full_name}</span>
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="personal" className="space-y-6">
        <TabsList>
          <TabsTrigger value="personal" className="gap-2">
            <User className="h-4 w-4" />
            Informações Pessoais
          </TabsTrigger>
          <TabsTrigger value="training" className="gap-2">
            <Shield className="h-4 w-4" />
            Treino e Saúde
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notificações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
              <CardDescription>
                Seus dados básicos para personalização dos treinos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Nome Completo</Label>
                  <Input
                    id="full_name"
                    value={profile.full_name || ""}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="idade">Idade</Label>
                  <Input
                    id="idade"
                    type="number"
                    min="14"
                    max="100"
                    value={profile.idade || ""}
                    onChange={(e) => setProfile({ ...profile, idade: parseInt(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sexo">Sexo</Label>
                  <Select
                    value={profile.sexo || ""}
                    onValueChange={(value) => setProfile({ ...profile, sexo: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="masculino">Masculino</SelectItem>
                      <SelectItem value="feminino">Feminino</SelectItem>
                      <SelectItem value="outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="peso">Peso (kg)</Label>
                  <Input
                    id="peso"
                    type="number"
                    step="0.1"
                    min="30"
                    max="300"
                    value={profile.peso || ""}
                    onChange={(e) => setProfile({ ...profile, peso: parseFloat(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="altura">Altura (cm)</Label>
                  <Input
                    id="altura"
                    type="number"
                    step="1"
                    min="100"
                    max="250"
                    value={profile.altura || ""}
                    onChange={(e) => setProfile({ ...profile, altura: parseInt(e.target.value) })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training">
          <Card>
            <CardHeader>
              <CardTitle>Informações de Treino</CardTitle>
              <CardDescription>
                Seus objetivos e restrições para treinos personalizados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="nivel_experiencia">Nível de Experiência</Label>
                  <Select
                    value={profile.nivel_experiencia || ""}
                    onValueChange={(value) => setProfile({ ...profile, nivel_experiencia: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="iniciante">Iniciante (menos de 6 meses)</SelectItem>
                      <SelectItem value="intermediario">Intermediário (6 meses a 2 anos)</SelectItem>
                      <SelectItem value="avancado">Avançado (mais de 2 anos)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="objetivo">Objetivo Principal</Label>
                  <Select
                    value={profile.objetivo || ""}
                    onValueChange={(value) => setProfile({ ...profile, objetivo: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hipertrofia">Ganhar massa muscular</SelectItem>
                      <SelectItem value="Emagrecimento">Perder peso</SelectItem>
                      <SelectItem value="Condicionamento">Melhorar condicionamento</SelectItem>
                      <SelectItem value="Força">Ganhar força</SelectItem>
                      <SelectItem value="Saúde">Saúde e bem-estar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Restrições Médicas</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {RESTRICOES_MEDICAS_OPTIONS.map((restricao) => (
                    <div key={restricao} className="flex items-center space-x-2">
                      <Checkbox
                        id={restricao}
                        checked={profile.restricoes_medicas?.includes(restricao) || false}
                        onCheckedChange={() => toggleRestricao(restricao)}
                      />
                      <Label
                        htmlFor={restricao}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {restricao}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Preferências de Notificação</CardTitle>
              <CardDescription>
                Escolha como deseja receber atualizações
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Novos treinos</p>
                    <p className="text-sm text-muted-foreground">
                      Receba notificações quando gerar novos treinos
                    </p>
                  </div>
                  <Checkbox defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Lembretes de treino</p>
                    <p className="text-sm text-muted-foreground">
                      Lembretes para não esquecer dos treinos
                    </p>
                  </div>
                  <Checkbox defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Atualizações do sistema</p>
                    <p className="text-sm text-muted-foreground">
                      Novidades e melhorias da plataforma
                    </p>
                  </div>
                  <Checkbox />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Botão salvar */}
      <div className="mt-8 flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Salvar Alterações
            </>
          )}
        </Button>
      </div>
    </div>
  );
}