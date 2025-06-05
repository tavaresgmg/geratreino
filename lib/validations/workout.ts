import { z } from 'zod';

// Schema para validar ID de treino (UUID v4)
export const workoutIdSchema = z.object({
  id: z.string().uuid('ID do treino deve ser um UUID válido')
});

// Schema para parâmetros de download
export const downloadParamsSchema = z.object({
  format: z.enum(['pdf', 'png']).optional().default('pdf'),
  quality: z.enum(['low', 'medium', 'high']).optional().default('high')
});

export type WorkoutIdParams = z.infer<typeof workoutIdSchema>;
export type DownloadParams = z.infer<typeof downloadParamsSchema>;