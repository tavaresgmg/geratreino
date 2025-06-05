import OpenAI from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface WorkoutProfile {
  full_name: string;
  idade: number;
  sexo: string;
  peso: number;
  altura: number;
  nivel_experiencia: string;
  objetivo: string;
  restricoes_medicas: string[];
  dias_treino?: number;
  tempo_treino?: string;
  equipamentos?: string;
  observacoes?: string;
}

export interface Exercise {
  nome: string;
  series: number;
  repeticoes: string;
  descanso: string;
  observacoes?: string;
}

export interface WorkoutDay {
  dia: string;
  foco: string;
  exercicios: Exercise[];
  duracao_estimada: string;
}

export interface GeneratedWorkout {
  nome: string;
  objetivo: string;
  duracao_semanas: number;
  frequencia_semanal: number;
  nivel: string;
  divisao: WorkoutDay[];
  observacoes_gerais: string[];
  data_criacao: string;
}