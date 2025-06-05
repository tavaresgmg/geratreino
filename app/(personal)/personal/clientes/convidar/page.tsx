"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Send, UserPlus, Copy, CheckCircle } from "lucide-react";

export default function InviteClientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    client_name: "",
    client_email: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      // Criar convite
      const { data: invitation, error } = await supabase
        .from("invitations")
        .insert({
          personal_id: user.id,
          client_email: formData.client_email,
          client_name: formData.client_name
        })
        .select()
        .single();

      if (error) throw error;

      // Gerar link de convite
      const baseUrl = window.location.origin;
      const link = `${baseUrl}/auth/sign-up?invite=${invitation.token}`;
      setInviteLink(link);
      setSuccess(true);

      // Enviar email (implementar depois com serviço de email)
      // Por enquanto, apenas mostrar o link para copiar
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error creating invitation:", error);
      }
      alert("Erro ao criar convite. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Failed to copy:", err);
      }
    }
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Convidar Cliente</h1>
        <p className="mt-2 text-muted-foreground">
          Envie um convite para novos clientes se cadastrarem vinculados a você
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Novo Convite
          </CardTitle>
          <CardDescription>
            Ao aceitar o convite, o cliente será automaticamente vinculado a você
            e você receberá 30% de comissão em cada treino gerado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="client_name">Nome do Cliente</Label>
                <Input
                  id="client_name"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  placeholder="João Silva"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="client_email">Email do Cliente</Label>
                <Input
                  id="client_email"
                  type="email"
                  value={formData.client_email}
                  onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                  placeholder="cliente@email.com"
                  required
                />
              </div>

              <Alert>
                <AlertDescription>
                  O cliente receberá um email com o link de cadastro. 
                  Após o cadastro, ele será automaticamente vinculado a você.
                </AlertDescription>
              </Alert>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/personal/dashboard")}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>Enviando...</>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Enviar Convite
                    </>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  Convite criado com sucesso!
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>Link do Convite</Label>
                <div className="flex gap-2">
                  <Input
                    value={inviteLink}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={copyToClipboard}
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Compartilhe este link com seu cliente ou aguarde o email ser enviado.
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => router.push("/personal/dashboard")}
                >
                  Voltar ao Dashboard
                </Button>
                <Button
                  onClick={() => {
                    setSuccess(false);
                    setFormData({ client_name: "", client_email: "" });
                  }}
                >
                  Enviar Novo Convite
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}