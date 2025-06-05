import { WorkoutProfile } from '@/lib/openai';

export function generateWorkoutPrompt(profile: WorkoutProfile): string {
  const experienciaMap = {
    iniciante: 'Iniciante (menos de 6 meses de treino)',
    intermediario: 'Intermediário (6 meses a 2 anos de treino)',
    avancado: 'Avançado (mais de 2 anos de treino)'
  };

  const restricoesText = profile.restricoes_medicas.length > 0
    ? `\nRESTRIÇÕES MÉDICAS IMPORTANTES: ${profile.restricoes_medicas.join(', ')}`
    : '';

  const equipamentosMap = {
    completa: 'Academia completa com todos os equipamentos',
    basica: 'Academia básica (pode faltar alguns equipamentos específicos)',
    casa: 'Treino em casa com halteres e elásticos'
  };

  return `Você é um personal trainer brasileiro especializado em musculação e condicionamento físico.
Crie um treino personalizado para o seguinte perfil:

DADOS DO ALUNO:
- Nome: ${profile.full_name}
- Idade: ${profile.idade} anos
- Sexo: ${profile.sexo}
- Peso: ${profile.peso} kg
- Altura: ${profile.altura} m
- IMC: ${(profile.peso / (profile.altura * profile.altura)).toFixed(1)}
- Experiência: ${experienciaMap[profile.nivel_experiencia as keyof typeof experienciaMap]}
- Objetivo principal: ${profile.objetivo}
- Dias disponíveis: ${profile.dias_treino || 3} dias por semana
- Tempo por treino: ${profile.tempo_treino || '60'} minutos
- Equipamentos: ${equipamentosMap[profile.equipamentos as keyof typeof equipamentosMap] || equipamentosMap.completa}
${profile.observacoes ? `- Observações do aluno: ${profile.observacoes}` : ''}${restricoesText}

INSTRUÇÕES PARA O TREINO:
1. Crie um treino adequado ao nível de experiência e objetivo
2. Considere TODAS as restrições médicas mencionadas
3. Use nomenclatura brasileira para os exercícios
4. Inclua aquecimento apropriado
5. Sugira progressão de cargas
6. Adapte volume e intensidade ao perfil

FORMATO DE RESPOSTA:
Retorne APENAS um JSON válido no seguinte formato exato:

{
  "nome": "Nome descritivo do treino",
  "objetivo": "Objetivo principal reformulado",
  "duracao_semanas": número de semanas (4-12),
  "frequencia_semanal": dias por semana (3-6),
  "nivel": "iniciante" ou "intermediario" ou "avancado",
  "divisao": [
    {
      "dia": "Segunda-feira",
      "foco": "Grupos musculares do dia",
      "exercicios": [
        {
          "nome": "Nome do exercício em português",
          "series": número de séries,
          "repeticoes": "8-10" ou "10-12" ou "12-15",
          "descanso": "60s" ou "90s" ou "120s",
          "observacoes": "Dicas de execução ou cuidados"
        }
      ],
      "duracao_estimada": "45-60 min"
    }
  ],
  "observacoes_gerais": [
    "Observação importante 1",
    "Observação importante 2",
    "Progressão sugerida"
  ],
  "data_criacao": "${new Date().toISOString()}"
}

IMPORTANTE: 
- Para iniciantes: 3-4 exercícios por grupo muscular, foco em movimentos compostos
- Para intermediários: 4-5 exercícios, mix de compostos e isolados
- Para avançados: 5-6 exercícios, técnicas avançadas quando apropriado
- SEMPRE adapte para as restrições médicas mencionadas`;
}

export function generateSimplifiedPrompt(profile: WorkoutProfile): string {
  // Versão simplificada para fallback ou testes
  return `Crie um treino de musculação personalizado para:
- ${profile.sexo}, ${profile.idade} anos
- Objetivo: ${profile.objetivo}
- Nível: ${profile.nivel_experiencia}
- Restrições: ${profile.restricoes_medicas.join(', ') || 'Nenhuma'}

Retorne um JSON com a divisão semanal de treinos.`;
}