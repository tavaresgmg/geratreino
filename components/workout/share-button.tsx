"use client";

import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ShareButtonProps {
  workoutId: string;
  workoutName: string;
}

export function ShareButton({ workoutId, workoutName }: ShareButtonProps) {
  const shareUrl = `${window.location.origin}/treino/${workoutId}`;
  const shareText = `Confira meu treino personalizado: ${workoutName}`;

  const handleWhatsApp = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      `${shareText}\n\nGerado pelo GeraTreino - Treinos com IA\n${shareUrl}`
    )}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Link copiado!');
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Erro ao copiar:', err);
      }
    }
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Meu treino: ${workoutName}`);
    const body = encodeURIComponent(
      `Olá!\n\nCompartilho meu treino personalizado gerado pelo GeraTreino:\n\n${shareUrl}\n\nAtenciosamente`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="mr-2 h-4 w-4" />
          Compartilhar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={handleWhatsApp}>
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEmail}>
          Email
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopyLink}>
          Copiar Link
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}