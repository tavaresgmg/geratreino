# API do GeraTreino

## Visão Geral

A API do GeraTreino segue padrões RESTful e utiliza autenticação JWT via Supabase Auth. Todas as respostas são em JSON.

## Base URL

```
Desenvolvimento: http://localhost:3000/api
Produção: https://geratreino.com.br/api
```

## Autenticação

Todas as rotas protegidas requerem um token JWT válido:

```typescript
// Headers
{
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

## Endpoints

### Stripe - Pagamentos

#### POST `/api/stripe/checkout`
Cria sessão de checkout para pagamento de pacotes.

**Query Parameters:**
- `pack`: Tipo do pacote (`single` | `pack30` | `pack100`)

**Headers:**
- Authorization: Bearer token

**Response (200):**
```json
{
  "url": "https://checkout.stripe.com/..."
}
```

**Notas:**
- Personal trainers com créditos gratuitos disponíveis são redirecionados sem cobrança
- Preços: Single R$ 7,99 | Pack30 R$ 49,99 | Pack100 R$ 99,99

#### POST `/api/stripe/webhook`
Webhook para processar eventos do Stripe (uso interno).

**Headers:**
- stripe-signature: Assinatura do webhook

**Eventos processados:**
- `checkout.session.completed`: Confirma pagamento e adiciona créditos
- `checkout.session.expired`: Marca pagamento como falhado
- `payment_intent.succeeded`: Confirma pagamento
- `payment_intent.payment_failed`: Marca pagamento como falhado

### OpenAI - Geração de Treinos

#### POST `/api/openai/generate`
Gera treino personalizado usando IA.

**Headers:**
- Authorization: Bearer token

**Body:**
```json
{
  "sessionId": "stripe_session_id",
  "customProfile": {
    "diasTreino": 3,
    "tempoDisponivel": "45-60",
    "equipamentos": ["Academia completa"],
    "lesoes": ["Nenhuma"],
    "observacoes": "Foco em hipertrofia"
  }
}
```

**Validações:**
- `diasTreino`: 1-7 (obrigatório)
- `tempoDisponivel`: string (obrigatório)
- `equipamentos`: array de strings (obrigatório)
- `lesoes`: array de strings (obrigatório)
- `observacoes`: string até 500 caracteres (opcional)

**Response (200):**
```json
{
  "workoutId": "uuid",
  "workout": {
    "nome": "Treino ABC - Hipertrofia",
    "objetivo": "Hipertrofia",
    "nivel": "Intermediário",
    "duracao_semanas": 8,
    "frequencia_semanal": 3,
    "divisao": [
      {
        "dia": "Dia A - Peito e Tríceps",
        "foco": "Peito, Tríceps, Ombros anterior",
        "duracao_estimada": "45-60 minutos",
        "exercicios": [
          {
            "nome": "Supino reto com barra",
            "series": "4",
            "repeticoes": "8-10",
            "descanso": "2-3 min",
            "observacoes": "Controle a descida, explosão na subida"
          }
        ]
      }
    ],
    "observacoes_gerais": [
      "Sempre faça aquecimento antes",
      "Hidrate-se durante o treino",
      "Respeite os tempos de descanso"
    ]
  }
}
```

**Erros:**
- 400: Dados inválidos ou sessão não encontrada
- 401: Não autorizado
- 402: Sem créditos disponíveis
- 429: Rate limit excedido (10 req/hora)
- 500: Erro na geração

### Treinos

#### GET `/api/treino/[id]/pdf`
Gera e retorna PDF do treino.

**Headers:**
- Authorization: Bearer token

**Response (200):**
- Content-Type: application/pdf
- PDF binário

**Erros:**
- 401: Não autorizado
- 403: Sem permissão (não é dono do treino)
- 404: Treino não encontrado

## Modelos de Dados

### Profile
```typescript
interface Profile {
  id: string;
  full_name: string;
  idade: number;
  sexo: 'masculino' | 'feminino' | 'outro';
  peso: number; // kg
  altura: number; // cm
  nivel_experiencia: 'iniciante' | 'intermediario' | 'avancado';
  objetivo: string;
  restricoes_medicas?: string[];
  user_type: 'personal' | 'client';
  cref?: string; // Para personal trainers
  workout_credits: number;
  free_workouts_used: number;
  personal_id?: string; // Cliente vinculado a personal
}
```

### Workout
```typescript
interface Workout {
  id: string;
  user_id: string;
  tipo_treino: string;
  duracao_semanas: number;
  frequencia_semanal: number;
  perfil_snapshot: Profile;
  treino_completo: GeneratedWorkout;
  prompt_usado: string;
  created_at: string;
  expires_at: string; // 90 dias após criação
}
```

### Payment
```typescript
interface Payment {
  id: string;
  user_id: string;
  workout_id?: string;
  stripe_payment_intent_id: string;
  amount: number; // centavos
  status: 'pending' | 'completed' | 'failed';
  pack_type: 'single' | 'pack30' | 'pack100';
  workouts_quantity: number;
  created_at: string;
  updated_at: string;
}
```

### WorkoutPack
```typescript
interface WorkoutPack {
  id: string;
  user_id: string;
  payment_id?: string;
  pack_type: 'single' | 'pack30' | 'pack100' | 'free';
  workouts_total: number;
  workouts_used: number;
  price_paid?: number;
  status: 'active' | 'depleted' | 'expired';
  expires_at: string; // 1 ano após compra
  created_at: string;
}
```

### Commission
```typescript
interface Commission {
  id: string;
  personal_id: string;
  payment_id: string;
  workout_id: string;
  amount: number; // 30% do pagamento
  rate: number; // 0.30
  status: 'pending' | 'approved' | 'paid' | 'cancelled';
  paid_at?: string;
  payout_id?: string; // Stripe payout ID
  created_at: string;
}
```

### Invitation
```typescript
interface Invitation {
  id: string;
  personal_id: string;
  client_email: string;
  client_name?: string;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  token: string;
  expires_at: string; // 7 dias
  created_at: string;
  accepted_at?: string;
}
```

## Rate Limiting

Implementado via Upstash Redis quando disponível:

- **Geração de treinos**: 10 requisições por hora por usuário
- **API geral**: 100 requisições por minuto por IP
- **Autenticação**: 5 tentativas por IP por hora

## Códigos de Status HTTP

- **200**: OK - Requisição bem-sucedida
- **201**: Created - Recurso criado
- **400**: Bad Request - Dados inválidos
- **401**: Unauthorized - Token inválido/expirado
- **402**: Payment Required - Sem créditos
- **403**: Forbidden - Sem permissão
- **404**: Not Found - Recurso não encontrado
- **429**: Too Many Requests - Rate limit excedido
- **500**: Internal Server Error - Erro no servidor

## Padrão de Erro

```json
{
  "error": "Mensagem descritiva do erro",
  "code": "ERROR_CODE",
  "details": {} // Opcional, informações adicionais
}
```

## Exemplos de Uso

### Criar sessão de checkout
```typescript
const response = await fetch('/api/stripe/checkout?pack=pack30', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { url } = await response.json();
window.location.href = url;
```

### Gerar treino
```typescript
const response = await fetch('/api/openai/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    sessionId: 'cs_test_...',
    customProfile: {
      diasTreino: 4,
      tempoDisponivel: '60-90',
      equipamentos: ['Academia completa'],
      lesoes: ['Dor no ombro direito'],
      observacoes: 'Foco em ganho de massa muscular'
    }
  })
});

const { workoutId, workout } = await response.json();
```

### Baixar PDF
```typescript
const response = await fetch(`/api/treino/${workoutId}/pdf`, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const blob = await response.blob();
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'treino.pdf';
a.click();
```

## Webhooks

### Stripe Webhook

Configure no Dashboard do Stripe:

```
Endpoint: https://seu-dominio.com/api/stripe/webhook
Eventos: checkout.session.completed, payment_intent.*
```

O webhook automaticamente:
- Confirma pagamentos
- Adiciona créditos ao usuário
- Calcula comissões para personal trainers
- Atualiza status de pagamentos