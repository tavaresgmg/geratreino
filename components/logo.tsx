import { Dumbbell } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <Dumbbell className="h-8 w-8 text-primary" />
        <div className="absolute inset-0 bg-primary/20 blur-xl" />
      </div>
      {showText && (
        <span className="font-bold text-xl">
          Gera<span className="text-primary">Treino</span>
        </span>
      )}
    </div>
  );
}