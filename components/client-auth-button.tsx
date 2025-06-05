"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { LogoutButton } from "./logout-button";
import { useSupabaseAuth } from "@/lib/hooks/use-supabase-auth";
import { User } from "lucide-react";

export function ClientAuthButton() {
  const { user, loading } = useSupabaseAuth();

  // Mostra skeleton loader enquanto carrega
  if (loading) {
    return (
      <div className="flex gap-2">
        <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
      </div>
    );
  }

  return user ? (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 text-sm">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="hidden lg:inline text-muted-foreground">
          {user.full_name || user.email?.split('@')[0]}
        </span>
      </div>
      <LogoutButton />
    </div>
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant="outline">
        <Link href="/auth/login">Entrar</Link>
      </Button>
      <Button asChild size="sm">
        <Link href="/auth/sign-up">Cadastrar</Link>
      </Button>
    </div>
  );
}