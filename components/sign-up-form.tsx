"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignUpForm({
  className,
  inviteToken,
  userType,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & { inviteToken?: string; userType?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [cref, setCref] = useState("");
  const [isStudent, setIsStudent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("As senhas não coincidem");
      setIsLoading(false);
      return;
    }

    try {
      // Se houver token de convite, salvar no localStorage para usar após confirmação
      if (inviteToken) {
        localStorage.setItem('inviteToken', inviteToken);
      }
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            user_type: userType || 'client',
            cref: userType === 'personal' ? (isStudent ? 'ESTUDANTE' : cref) : null,
          }
        },
      });
      if (error) throw error;
      router.push("/auth/sign-up-success");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Ocorreu um erro");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="space-y-1 pb-6">
          <CardTitle className="text-2xl">Criar Conta</CardTitle>
          <CardDescription>
            {userType === 'personal' 
              ? "Comece a aumentar sua renda com treinos personalizados" 
              : "Transforme seu corpo com treinos feitos para você"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignUp}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Senha</Label>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="repeat-password">Confirmar Senha</Label>
                </div>
                <Input
                  id="repeat-password"
                  type="password"
                  required
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                />
              </div>
              {userType === 'personal' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="cref">CREF (Registro Profissional)</Label>
                    <Input
                      id="cref"
                      type="text"
                      placeholder="Ex: 123456-G/SP"
                      value={cref}
                      onChange={(e) => setCref(e.target.value)}
                      disabled={isStudent}
                      required={!isStudent}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="is-student" 
                      checked={isStudent}
                      onCheckedChange={(checked) => {
                        setIsStudent(checked as boolean);
                        if (checked) setCref("");
                      }}
                    />
                    <Label 
                      htmlFor="is-student" 
                      className="text-sm font-normal cursor-pointer"
                    >
                      Ainda estou estudando / Não possuo CREF ainda
                    </Label>
                  </div>
                </>
              )}
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                {isLoading ? "Criando conta..." : "Começar Agora"}
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">ou</span>
                </div>
              </div>
              <Button variant="outline" className="w-full" type="button" onClick={() => window.location.href = userType === 'personal' ? '/auth/sign-up' : '/auth/sign-up?type=personal'}>
                {userType === 'personal' ? "Sou Cliente" : "Sou Personal Trainer"}
              </Button>
            </div>
            <div className="mt-6 space-y-4">
              <div className="text-center text-sm">
                Já tem uma conta?{" "}
                <Link href="/auth/login" className="font-medium text-primary underline underline-offset-4">
                  Fazer Login
                </Link>
              </div>
              <p className="text-center text-xs text-muted-foreground">
                Ao criar uma conta, você concorda com nossos{" "}
                <Link href="/termos" className="underline underline-offset-2">
                  Termos de Uso
                </Link>{" "}
                e{" "}
                <Link href="/privacidade" className="underline underline-offset-2">
                  Política de Privacidade
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
