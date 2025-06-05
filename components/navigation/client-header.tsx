"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ClientAuthButton } from "@/components/client-auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Logo } from "@/components/logo";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useSupabaseAuth } from "@/lib/hooks/use-supabase-auth";

export function ClientHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, loading } = useSupabaseAuth();
  
  // Define navigation items based on user status and type
  const navigationItems = user
    ? user.user_type === "personal"
      ? [
          { href: "/personal/dashboard", label: "Dashboard" },
          { href: "/personal/clientes", label: "Clientes" },
          { href: "/personal/comissoes", label: "Comissões" },
          { href: "/gerar-treino", label: "Gerar Treino" },
        ]
      : [
          { href: "/dashboard", label: "Dashboard" },
          { href: "/gerar-treino", label: "Gerar Treino" },
        ]
    : [
        { href: "/#beneficios", label: "Benefícios" },
        { href: "/#preco", label: "Preços" },
        { href: "/#depoimentos", label: "Depoimentos" },
        { href: "/sobre", label: "Sobre" },
      ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href={user ? (user.user_type === "personal" ? "/personal/dashboard" : "/dashboard") : "/"}
            className="flex items-center"
          >
            <Logo />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  pathname === item.href
                    ? "text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
            
            {/* Perfil link para usuários logados */}
            {user && (
              <Link
                href="/perfil"
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  pathname === "/perfil"
                    ? "text-foreground"
                    : "text-muted-foreground"
                )}
              >
                Perfil
              </Link>
            )}
          </nav>

          {/* Right section */}
          <div className="flex items-center gap-4">
            <ThemeSwitcher />
            
            {/* Desktop auth button */}
            <div className="hidden md:block">
              <ClientAuthButton />
            </div>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container mx-auto px-4 py-4 space-y-2">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "block px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent",
                  pathname === item.href
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
            
            {/* Perfil link no mobile para usuários logados */}
            {user && (
              <Link
                href="/perfil"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "block px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent",
                  pathname === "/perfil"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground"
                )}
              >
                Perfil
              </Link>
            )}
            
            <div className="pt-4 border-t">
              <ClientAuthButton />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}