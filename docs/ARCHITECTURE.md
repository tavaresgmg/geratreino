# Arquitetura do GeraTreino

## Visão Geral

O GeraTreino é uma plataforma SaaS que utiliza inteligência artificial para gerar treinos personalizados. O sistema atende dois públicos: clientes finais que querem treinos personalizados e personal trainers que precisam otimizar seu tempo.

## Stack Tecnológica

### Frontend
- **Framework**: Next.js 15.3.3 com App Router
- **UI**: React 19 + TypeScript
- **Estilização**: Tailwind CSS + shadcn/ui
- **Gerenciamento de Estado**: React hooks + Context API
- **Validação**: Zod

### Backend
- **API**: Next.js API Routes
- **Banco de Dados**: PostgreSQL (Supabase)
- **Autenticação**: Supabase Auth (JWT + Cookies)
- **Pagamentos**: Stripe
- **IA**: OpenAI GPT-4
- **Cache**: Supabase Storage
- **Rate Limiting**: Upstash Redis

### Infraestrutura
- **Hospedagem**: Vercel
- **CDN**: Vercel Edge Network
- **Logs**: Pino (estruturado)
- **Monitoramento**: Vercel Analytics

## Decisões Arquiteturais (ADRs)

### ADR-001: Modelo Multi-tenant B2B2C

**Status**: Implementado

**Contexto**: O sistema precisa suportar dois tipos de usuários distintos: personal trainers (B2B) e clientes finais (B2C).

**Decisão**: 
- Campo `user_type` na tabela profiles: 'personal' | 'client'
- Personal trainers recebem:
  - 5 treinos gratuitos ao se cadastrar
  - Dashboard de gestão
  - Sistema de convites
  - 30% de comissão sobre clientes convidados
- Clientes podem:
  - Comprar pacotes de treinos
  - Ser vinculados a um personal

**Consequências**:
- Rotas separadas: `/personal/*` e `/dashboard`
- Sistema de permissões baseado em user_type
- Tracking de relação personal-cliente

### ADR-002: Sistema de Pagamentos e Pacotes

**Status**: Implementado

**Contexto**: Modelo de negócio baseado em venda de pacotes de treinos.

**Decisão**:
- Três opções de compra:
  - Treino único: R$ 7,99
  - Pacote 30: R$ 49,99
  - Pacote 100: R$ 99,99
- Sistema de créditos para controle de uso
- Personal trainers ganham 5 créditos grátis

**Tecnologia**:
- Stripe para processamento
- Webhooks para confirmação
- Sistema de créditos no banco

### ADR-003: Geração de Treinos com IA

**Status**: Implementado

**Contexto**: Core do negócio é gerar treinos personalizados de qualidade.

**Decisão**:
- OpenAI GPT-4 para geração
- Prompt engineering avançado
- Validação rigorosa de inputs
- PDF gerado server-side

**Implementação**:
- Rate limiting: 10 req/min
- Timeout: 30 segundos
- Fallback para erro de API

### ADR-004: Autenticação e Segurança

**Status**: Implementado

**Contexto**: Segurança é crítica para dados de saúde.

**Decisão**:
- Supabase Auth com cookies HTTPOnly
- RLS em todas as tabelas
- Validação com Zod em todas as APIs
- CREF obrigatório para personal trainers

## Estrutura do Banco de Dados

### Tabelas Principais

```sql
-- profiles (estende auth.users)
- id: uuid (FK auth.users)
- user_type: 'personal' | 'client'
- cref: text (para personal trainers)
- workout_credits: integer
- free_workouts_used: integer
- personal_id: uuid (FK profiles)
- commission_rate: decimal(3,2)

-- workouts
- id: uuid
- user_id: uuid (FK profiles)
- workout_data: jsonb
- created_at: timestamp

-- payments
- id: uuid
- user_id: uuid (FK profiles)
- amount: decimal
- status: text
- pack_type: 'single' | 'pack30' | 'pack100'
- workouts_quantity: integer

-- workout_packs
- id: uuid
- user_id: uuid (FK profiles)
- pack_type: text
- workouts_total: integer
- workouts_used: integer
- status: 'active' | 'depleted'

-- invitations
- id: uuid
- personal_id: uuid (FK profiles)
- client_email: text
- status: text
- token: text

-- commissions
- id: uuid
- personal_id: uuid (FK profiles)
- payment_id: uuid (FK payments)
- amount: decimal
- status: text
```

## Fluxos Principais

### Fluxo Personal Trainer
```mermaid
1. Cadastro → Escolhe "Sou Personal"
2. Preenche CREF (ou marca "estudante")
3. Recebe 5 créditos grátis
4. Dashboard personal
5. Convida clientes
6. Recebe comissões
```

### Fluxo Cliente
```mermaid
1. Cadastro → Escolhe "Sou Cliente"
2. Completa perfil
3. Escolhe pacote
4. Pagamento via Stripe
5. Gera treino com IA
6. Download PDF
```

### Fluxo de Geração
```mermaid
1. Validação de créditos
2. Coleta dados do treino
3. Validação com Zod
4. Chamada OpenAI
5. Processamento resposta
6. Geração PDF
7. Dedução de crédito
```

## Estrutura de Pastas

```
/app
  /(app)          # Área autenticada cliente
    /dashboard
    /gerar-treino
    /perfil
    /treino
  /(personal)     # Área autenticada personal
    /personal
      /dashboard
      /clientes
      /comissoes
  /api           # API Routes
    /openai
    /stripe
    /treino
  /auth          # Autenticação
/components
  /landing       # Componentes da landing page
  /navigation    # Header, breadcrumbs
  /ui            # shadcn/ui
  /workout       # Componentes de treino
/lib
  /hooks         # React hooks customizados
  /prompts       # Prompts da IA
  /supabase      # Cliente Supabase
  /validations   # Schemas Zod
/docs           # Documentação
/supabase
  /migrations    # Migrações SQL
```

## Segurança

### Autenticação
- JWT + Cookies HTTPOnly
- Refresh tokens automático
- Logout global

### Autorização
- RLS (Row Level Security) em todas as tabelas
- Middleware de proteção de rotas
- Validação de user_type

### Dados
- Inputs validados com Zod
- SQL injection impossível (Supabase)
- XSS protection (React)
- HTTPS obrigatório

### Rate Limiting
- API OpenAI: 10 req/min por usuário
- Login: 5 tentativas por IP
- Signup: 3 contas por IP/dia

## Performance

### Otimizações
- Static Generation para landing
- Dynamic imports para code splitting
- Image optimization (Next.js)
- Font optimization
- Minificação automática

### Cache
- Treinos: 90 dias
- Imagens: CDN Vercel
- API responses: Cache-Control headers

## Monitoramento

### Logs
- Pino para logs estruturados
- Níveis: error, warn, info, debug
- Contexto em todas as mensagens

### Métricas
- Vercel Analytics
- Stripe Dashboard
- Supabase Dashboard

### Alertas
- Erros de pagamento
- Falhas na API OpenAI
- Rate limit excedido