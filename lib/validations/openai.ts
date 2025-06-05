import { z } from 'zod';

// Schema para perfil customizado (usado por Personal Trainers)
export const customProfileSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  idade: z.number().min(10).max(100),
  sexo: z.enum(['masculino', 'feminino', 'outro']),
  peso: z.number().min(20).max(300),
  altura: z.number().min(100).max(250),
  nivel_experiencia: z.enum(['iniciante', 'intermediario', 'avancado']),
  objetivo: z.string().min(1, 'Objetivo é obrigatório'),
  lesoes: z.array(z.string()).optional().default([]),
  dias_treino: z.number().min(2).max(7).optional().default(3),
  tempo_treino: z.string().optional().default('60'),
  equipamentos: z.enum(['completa', 'basica', 'casa']).optional().default('completa'),
  observacoes: z.string().optional().default('')
});

// Schema para requisição de geração de treino
export const generateWorkoutSchema = z.object({
  sessionId: z.string().optional(),
  customProfile: customProfileSchema.optional()
});

export type GenerateWorkoutRequest = z.infer<typeof generateWorkoutSchema>;
export type CustomProfile = z.infer<typeof customProfileSchema>;