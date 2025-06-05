# 🔧 Documentação Técnica - GeraTreino

## Índice
1. [Arquitetura Geral](#arquitetura-geral)
2. [Estrutura do Projeto](#estrutura-do-projeto)
3. [Banco de Dados](#banco-de-dados)
4. [APIs e Integrações](#apis-e-integrações)
5. [Fluxos de Negócio](#fluxos-de-negócio)
6. [Segurança](#segurança)
7. [Performance](#performance)
8. [Deploy e CI/CD](#deploy-e-cicd)

## Arquitetura Geral

### Visão de Alto Nível

```mermaid
graph TB
    subgraph "Client Layer"
        A[Web App - Next.js]
        B[Mobile PWA]
    end
    
    subgraph "Application Layer"
        C[API Routes]
        D[Middleware]
        E[Auth Service]
    end
    
    subgraph "Business Logic"
        F[Workout Generator]
        G[Payment Processor]
        H[Commission Calculator]
        I[User Manager]
    end
    
    subgraph "Data Layer"
        J[(PostgreSQL)]
        K[Redis Cache]
        L[File Storage]
    end
    
    subgraph "External Services"
        M[OpenAI API]
        N[Stripe API]
        O[Email Service]
    end
    
    A --> C
    B --> C
    C --> D
    D --> E
    C --> F
    C --> G
    C --> H
    C --> I
    F --> M
    G --> N
    H --> J
    I --> J
    I --> K
    F --> L
```

### Stack Tecnológica Detalhada

#### Frontend
- **Next.js 15.3.3**: Framework React com App Router
- **React 19.0**: Biblioteca UI com Server Components
- **TypeScript 5.3**: Type safety e melhor DX
- **Tailwind CSS 3.4**: Utility-first CSS framework
- **shadcn/ui**: Componentes acessíveis e customizáveis
- **React Hook Form**: Gerenciamento de formulários
- **Zod**: Schema validation e type inference

#### Backend
- **Next.js API Routes**: Serverless functions
- **Supabase**: Backend as a Service
  - PostgreSQL 15
  - Realtime subscriptions
  - Row Level Security
  - Edge Functions
- **Stripe**: Processamento de pagamentos
- **OpenAI GPT-4**: Geração de treinos

#### Infraestrutura
- **Vercel**: Hosting e Edge Network
- **Upstash Redis**: Rate limiting e cache
- **GitHub Actions**: CI/CD pipeline
- **Sentry**: Error tracking
- **Vercel Analytics**: Métricas de uso

## Estrutura do Projeto

```
geratreino/
├── app/                    # Next.js App Router
│   ├── (app)/             # Rotas autenticadas - clientes
│   │   ├── dashboard/     # Dashboard principal
│   │   ├── gerar-treino/  # Fluxo de geração
│   │   ├── perfil/        # Gestão de perfil
│   │   └── treino/        # Visualização de treinos
│   ├── (personal)/        # Rotas para personal trainers
│   │   └── personal/      
│   │       ├── dashboard/ # Dashboard do personal
│   │       ├── clientes/  # Gestão de clientes
│   │       └── comissoes/ # Relatório de comissões
│   ├── api/               # API Routes
│   │   ├── openai/        # Integração com OpenAI
│   │   ├── stripe/        # Webhooks e checkout
│   │   └── treino/        # Operações de treino
│   └── auth/              # Páginas de autenticação
├── components/            # Componentes React
│   ├── landing/          # Componentes da landing page
│   ├── navigation/       # Header, breadcrumbs
│   ├── ui/              # shadcn/ui components
│   └── workout/         # Componentes de treino
├── lib/                  # Utilitários e configurações
│   ├── hooks/           # Custom React hooks
│   ├── prompts/         # Prompts para IA
│   ├── supabase/        # Cliente e helpers
│   └── validations/     # Schemas Zod
├── docs/                # Documentação completa
├── public/              # Assets estáticos
└── supabase/           # Migrations e seeds
```

### Padrões de Código

#### Naming Conventions
- **Componentes**: PascalCase (`UserProfile.tsx`)
- **Utilitários**: camelCase (`formatDate.ts`)
- **Tipos**: PascalCase com sufixo (`UserType`, `PaymentStatus`)
- **Hooks**: camelCase com prefixo use (`useAuth`, `useWorkout`)

#### Estrutura de Componentes
```typescript
// components/exemplo/ExemploComponent.tsx
import { FC } from 'react'
import { z } from 'zod'

// Types
interface ExemploProps {
  title: string
  onAction: () => void
}

// Schema validation
const exemploSchema = z.object({
  title: z.string().min(1),
})

// Component
export const ExemploComponent: FC<ExemploProps> = ({ 
  title, 
  onAction 
}) => {
  // Hooks primeiro
  const { user } = useAuth()
  
  // State
  const [loading, setLoading] = useState(false)
  
  // Effects
  useEffect(() => {
    // ...
  }, [])
  
  // Handlers
  const handleClick = async () => {
    // ...
  }
  
  // Render
  return (
    <div className="...">
      {/* JSX */}
    </div>
  )
}
```

## Banco de Dados

### Schema Principal

```sql
-- Usuários e Perfis
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    user_type user_type_enum NOT NULL,
    full_name TEXT,
    idade INTEGER,
    sexo TEXT,
    peso DECIMAL,
    altura DECIMAL,
    nivel_experiencia TEXT,
    objetivo TEXT,
    restricoes_medicas TEXT[],
    cref TEXT, -- Para personal trainers
    workout_credits INTEGER DEFAULT 0,
    free_workouts_used INTEGER DEFAULT 0,
    personal_id UUID REFERENCES profiles(id),
    commission_rate DECIMAL DEFAULT 0.30,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Treinos
CREATE TABLE workouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    tipo_treino TEXT,
    duracao_semanas INTEGER,
    frequencia_semanal INTEGER,
    perfil_snapshot JSONB,
    treino_completo JSONB,
    prompt_usado TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '90 days'
);

-- Pagamentos
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id),
    workout_id UUID REFERENCES workouts(id),
    stripe_payment_intent_id TEXT UNIQUE,
    amount DECIMAL,
    status payment_status_enum,
    pack_type pack_type_enum,
    workouts_quantity INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comissões
CREATE TABLE commissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    personal_id UUID REFERENCES profiles(id),
    payment_id UUID REFERENCES payments(id),
    workout_id UUID REFERENCES workouts(id),
    amount DECIMAL,
    rate DECIMAL DEFAULT 0.30,
    status commission_status_enum,
    paid_at TIMESTAMPTZ,
    payout_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Row Level Security (RLS)

```sql
-- Profiles: usuários só veem seu próprio perfil
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

-- Workouts: usuários veem seus treinos ou de clientes (personal)
CREATE POLICY "Users can view own workouts" ON workouts
    FOR SELECT USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.user_type = 'personal'
            AND workouts.user_id IN (
                SELECT id FROM profiles WHERE personal_id = auth.uid()
            )
        )
    );

-- Payments: apenas próprios pagamentos
CREATE POLICY "Users can view own payments" ON payments
    FOR SELECT USING (auth.uid() = user_id);

-- Commissions: personal vê suas comissões
CREATE POLICY "Personal can view own commissions" ON commissions
    FOR SELECT USING (auth.uid() = personal_id);
```

## APIs e Integrações

### OpenAI - Geração de Treinos

```typescript
// lib/prompts/workout-generator.ts
export const generateWorkoutPrompt = (profile: UserProfile): string => {
  return `
    Você é um personal trainer experiente brasileiro.
    
    Crie um treino personalizado com base no perfil:
    - Idade: ${profile.idade} anos
    - Sexo: ${profile.sexo}
    - Peso: ${profile.peso}kg
    - Altura: ${profile.altura}cm
    - Nível: ${profile.nivel_experiencia}
    - Objetivo: ${profile.objetivo}
    - Restrições: ${profile.restricoes_medicas?.join(', ') || 'Nenhuma'}
    
    O treino deve incluir:
    1. Nome descritivo
    2. Divisão semanal
    3. Exercícios com séries, repetições e descanso
    4. Observações importantes
    
    Formato JSON esperado:
    {
      "nome": "string",
      "objetivo": "string",
      "nivel": "string",
      "duracao_semanas": number,
      "frequencia_semanal": number,
      "divisao": [...],
      "observacoes_gerais": [...]
    }
  `
}
```

### Stripe - Processamento de Pagamentos

```typescript
// app/api/stripe/checkout/route.ts
export async function POST(req: Request) {
  const { pack } = await req.json()
  
  const prices = {
    single: process.env.STRIPE_PRICE_ID_SINGLE,
    pack30: process.env.STRIPE_PRICE_ID_PACK30,
    pack100: process.env.STRIPE_PRICE_ID_PACK100,
  }
  
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price: prices[pack],
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/gerar-treino/confirmar`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/gerar-treino/checkout`,
    metadata: {
      userId: user.id,
      pack,
    },
  })
  
  return NextResponse.json({ url: session.url })
}
```

### Rate Limiting

```typescript
// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export const rateLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '1 h'), // 10 requests per hour
  analytics: true,
})

// Uso em API route
export async function POST(req: Request) {
  const identifier = req.headers.get('x-forwarded-for') ?? 'anonymous'
  const { success } = await rateLimiter.limit(identifier)
  
  if (!success) {
    return new Response('Too Many Requests', { status: 429 })
  }
  
  // Continue with request...
}
```

## Fluxos de Negócio

### Fluxo de Geração de Treino

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as API
    participant S as Stripe
    participant O as OpenAI
    participant D as Database
    
    U->>F: Clica "Gerar Treino"
    F->>A: POST /api/stripe/checkout
    A->>S: Create Checkout Session
    S-->>A: Session URL
    A-->>F: Redirect URL
    F->>S: Pagamento
    S->>A: Webhook payment_intent.succeeded
    A->>D: Create payment record
    A->>D: Add workout credits
    A-->>S: 200 OK
    
    U->>F: Preenche dados do treino
    F->>A: POST /api/openai/generate
    A->>D: Check credits
    A->>O: Generate workout
    O-->>A: Workout JSON
    A->>D: Save workout
    A->>D: Deduct credit
    A-->>F: Workout data
    F->>U: Mostra treino
```

### Sistema de Comissões

```mermaid
graph LR
    A[Cliente paga] --> B[Payment criado]
    B --> C{Cliente tem personal?}
    C -->|Sim| D[Calcular 30%]
    C -->|Não| E[Sem comissão]
    D --> F[Criar commission]
    F --> G[Status: pending]
    G --> H[Batch mensal]
    H --> I[Payout via Stripe]
    I --> J[Status: paid]
```

## Segurança

### Autenticação e Autorização

1. **JWT Tokens**: Gerenciados pelo Supabase Auth
2. **Cookies HTTPOnly**: Prevenção contra XSS
3. **CSRF Protection**: Tokens em formulários
4. **Rate Limiting**: Proteção contra brute force

### Validação de Dados

```typescript
// lib/validations/workout.ts
import { z } from 'zod'

export const workoutGenerationSchema = z.object({
  diasTreino: z.number().min(1).max(7),
  tempoDisponivel: z.string().min(1),
  equipamentos: z.array(z.string()).min(1),
  lesoes: z.array(z.string()),
  observacoes: z.string().max(500).optional(),
})

// Uso
const result = workoutGenerationSchema.safeParse(data)
if (!result.success) {
  return { error: result.error.flatten() }
}
```

### Compliance LGPD

1. **Consentimento**: Termos aceitos no cadastro
2. **Portabilidade**: Export de dados em JSON
3. **Exclusão**: Soft delete com anonimização
4. **Transparência**: Política de privacidade clara

## Performance

### Otimizações Implementadas

1. **Static Generation**: Landing page e páginas públicas
2. **Dynamic Imports**: Code splitting automático
3. **Image Optimization**: Next.js Image com lazy loading
4. **Font Optimization**: Next.js Font com preload
5. **Database Indexes**: Em campos de busca frequente

### Métricas Target

- **LCP**: < 2.5s
- **FID**: < 100ms
- **CLS**: < 0.1
- **TTI**: < 3.5s

### Caching Strategy

```typescript
// Exemplo de cache headers
export async function GET(request: Request) {
  const data = await fetchData()
  
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
```

## Deploy e CI/CD

### Pipeline de Deploy

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

### Variáveis de Ambiente

```bash
# Production
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
STRIPE_SECRET_KEY=sk_live_xxx
OPENAI_API_KEY=sk-xxx

# Development
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
STRIPE_SECRET_KEY=sk_test_xxx
OPENAI_API_KEY=sk-xxx
```

### Monitoramento

1. **Vercel Analytics**: Métricas de performance
2. **Sentry**: Error tracking em produção
3. **Stripe Dashboard**: Métricas de pagamento
4. **Supabase Dashboard**: Queries e performance DB

## Considerações Finais

Este documento fornece uma visão técnica completa do GeraTreino. Para informações específicas sobre implementação, consulte o código-fonte e os comentários inline. Para questões de negócio, veja o [Modelo de Negócio](./BUSINESS_MODEL.md).