# Sistema de Packs para Personal Trainers

## 📦 Visão Geral

Sistema de créditos pré-pagos que permite Personal Trainers comprarem treinos em volume com desconto.

## 🗄️ Estrutura do Banco de Dados

### Nova Tabela: `credit_packs`
```sql
CREATE TABLE public.credit_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  credits INTEGER NOT NULL,
  price INTEGER NOT NULL, -- em centavos
  discount_percentage INTEGER DEFAULT 0,
  stripe_price_id TEXT UNIQUE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Nova Tabela: `user_credits`
```sql
CREATE TABLE public.user_credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  total_credits INTEGER DEFAULT 0,
  used_credits INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Nova Tabela: `credit_transactions`
```sql
CREATE TABLE public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  type TEXT CHECK (type IN ('purchase', 'use', 'refund', 'bonus')),
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  payment_id UUID REFERENCES payments(id),
  workout_id UUID REFERENCES workouts(id),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 💳 Produtos no Stripe

### Packs para Personal Trainers

1. **Pack Iniciante**
   - 10 créditos
   - R$ 79,90 (20% desconto)
   - Economia: R$ 19,90

2. **Pack Profissional**
   - 25 créditos
   - R$ 179,90 (28% desconto)
   - Economia: R$ 69,85

3. **Pack Elite**
   - 50 créditos
   - R$ 299,90 (40% desconto)
   - Economia: R$ 199,60

4. **Pack Custom**
   - 100+ créditos
   - Preço especial negociado

## 🔄 Fluxo de Uso

### Compra de Pack
1. Personal acessa `/personal/packs`
2. Escolhe pack desejado
3. Checkout via Stripe
4. Webhook credita na conta
5. Email de confirmação

### Uso de Créditos
1. Personal gera treino para cliente
2. Sistema verifica créditos disponíveis
3. Se tem crédito:
   - Debita 1 crédito
   - Gera treino
   - Registra transação
4. Se não tem crédito:
   - Oferece comprar pack
   - Ou cliente paga direto

## 💰 Vantagens Financeiras

### Para o Personal
- Economia de até 40%
- Fluxo de caixa previsível
- Facilita venda para clientes
- Relatórios de uso

### Para o GeraTreino
- Receita antecipada
- Maior ticket médio
- Reduz custo de transação
- Aumenta retenção

## 📊 Dashboard de Créditos

### Widgets Principais
```typescript
interface CreditDashboard {
  availableCredits: number;
  usedThisMonth: number;
  averageUsagePerDay: number;
  projectedEndDate: Date;
  topClients: Client[];
  savingsAmount: number;
}
```

### Relatórios
- Histórico de compras
- Uso por cliente
- Economia acumulada
- Projeção de uso

## 🚀 Implementação

### Fase 1: Backend (1 semana)
- [ ] Criar tabelas no Supabase
- [ ] Implementar lógica de créditos
- [ ] Criar produtos no Stripe
- [ ] Configurar webhooks

### Fase 2: Frontend (1 semana)
- [ ] Página de packs
- [ ] Widget de créditos
- [ ] Fluxo de compra
- [ ] Histórico de transações

### Fase 3: Otimizações (1 semana)
- [ ] Notificações de créditos baixos
- [ ] Renovação automática
- [ ] Programa de fidelidade
- [ ] API para integrações

## 📈 Métricas de Sucesso

### KPIs Principais
- Adoção: % de personals usando packs
- Ticket médio: valor médio por compra
- Recorrência: frequência de recompra
- NPS: satisfação com o sistema

### Metas (3 meses)
- 50% dos personals ativos usando packs
- Ticket médio de R$ 150
- Taxa de recompra > 70%
- NPS > 8.5

## 🔔 Notificações

### Email
- Compra confirmada
- Créditos acabando (< 5)
- Resumo mensal de uso
- Ofertas especiais

### In-app
- Badge com créditos disponíveis
- Alerta ao usar último crédito
- Sugestão de recompra
- Conquistas desbloqueadas

## 💡 Ideias Futuras

1. **Créditos com validade**
   - Incentiva uso rápido
   - Renovação automática

2. **Compartilhamento de créditos**
   - Entre personals da mesma academia
   - Modelo de franquia

3. **Marketplace de treinos**
   - Personals vendem templates
   - Comissão por venda

4. **Gamificação**
   - Níveis de personal (Bronze, Prata, Ouro)
   - Benefícios por volume