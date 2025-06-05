"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbsProps {
  className?: string;
  customItems?: Array<{ href: string; label: string }>;
}

export function Breadcrumbs({ className, customItems }: BreadcrumbsProps) {
  const pathname = usePathname();
  
  // Generate breadcrumb items based on pathname if not custom
  const generateBreadcrumbs = () => {
    const paths = pathname.split("/").filter(Boolean);
    const items: Array<{ href: string; label: string }> = [];
    
    // Add home
    items.push({ href: "/", label: "Início" });
    
    // Build path progressively
    let currentPath = "";
    paths.forEach((path) => {
      currentPath += `/${path}`;
      
      // Map path segments to readable labels
      const labelMap: Record<string, string> = {
        dashboard: "Dashboard",
        "gerar-treino": "Gerar Treino",
        checkout: "Pagamento",
        confirmar: "Confirmação",
        treino: "Treino",
        perfil: "Perfil",
        onboarding: "Completar Perfil",
        personal: "Personal",
        clientes: "Clientes",
        comissoes: "Comissões",
        auth: "Autenticação",
        login: "Login",
        "sign-up": "Cadastro",
        "forgot-password": "Recuperar Senha",
      };
      
      // Skip auth segment and IDs
      if (path === "auth" || path.match(/^[0-9a-f-]{36}$/)) return;
      
      items.push({
        href: currentPath,
        label: labelMap[path] || path.charAt(0).toUpperCase() + path.slice(1),
      });
    });
    
    return items;
  };
  
  const items = customItems || generateBreadcrumbs();
  
  // Don't show breadcrumbs on landing page or if only one item
  if (pathname === "/" || items.length <= 1) return null;
  
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center space-x-2 text-sm text-muted-foreground", className)}
    >
      {items.map((item, index) => (
        <div key={item.href} className="flex items-center">
          {index > 0 && <ChevronRight className="mx-2 h-4 w-4" />}
          
          {index === items.length - 1 ? (
            // Current page - not a link
            <span className="font-medium text-foreground">
              {item.label}
            </span>
          ) : (
            // Linkable breadcrumb
            <Link
              href={item.href}
              className="hover:text-foreground transition-colors flex items-center gap-1"
            >
              {index === 0 && <Home className="h-4 w-4" />}
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}