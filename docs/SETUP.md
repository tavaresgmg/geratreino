# Setup do GeraTreino

## Pré-requisitos

- Node.js 18+ 
- NPM ou Yarn
- Conta no Supabase
- Conta no Stripe
- Chave de API da OpenAI

## Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/geratreino.git
cd geratreino
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env.local
```

4. Edite o arquivo `.env.local` com suas credenciais:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=sua_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role

# Stripe
STRIPE_SECRET_KEY=sua_chave_secreta_stripe
STRIPE_PRICE_ID=id_do_preco_stripe
STRIPE_WEBHOOK_SECRET=secret_do_webhook

# OpenAI
OPENAI_API_KEY=sua_chave_openai
```

## Configuração do Banco de Dados

1. Execute as migrations no Supabase:
```bash
npx supabase db push
```

2. As migrations criarão:
   - Tabela `profiles` com campos para user_type (personal/client)
   - Tabela `workouts` para armazenar treinos gerados
   - Tabela `payments` para controle de pagamentos
   - Tabela `invitations` para convites de personais
   - Tabela `commissions` para comissões
   - Políticas RLS para segurança
   - Triggers automáticos

## Configuração do Stripe

1. Crie um produto no Stripe Dashboard:
   - Nome: "Treino Personalizado"
   - Preço: R$ 9,99
   - Modo: Pagamento único

2. Configure o webhook:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

3. Copie o webhook secret e adicione ao `.env.local`

## Configuração da OpenAI

1. Obtenha uma chave de API em https://platform.openai.com
2. Adicione a chave ao `.env.local`

## Executando o Projeto

1. Modo desenvolvimento:
```bash
npm run dev
```

2. Build para produção:
```bash
npm run build
npm start
```

## Estrutura de Diretórios

```
/app
  /(public)         # Páginas públicas
  /(auth)           # Autenticação
  /(app)            # Área do cliente
  /(personal)       # Área do personal trainer
  /api              # API routes
/components
  /ui               # Componentes shadcn/ui
  /navigation       # Header e breadcrumbs
  /workout          # PDF e compartilhamento
/lib
  /supabase         # Clientes Supabase
  /stripe.ts        # Configuração Stripe
  /openai.ts        # Integração OpenAI
/docs               # Documentação completa
/supabase
  /migrations       # Scripts SQL
```

## Fluxos Principais

### Cliente Direto
1. Cadastro → Escolhe "Cliente"
2. Completa perfil
3. Paga R$ 9,99
4. Gera treino personalizado
5. Baixa PDF

### Cliente via Personal
1. Recebe convite do personal
2. Cadastra com link especial
3. Vinculado automaticamente
4. Personal recebe 30% de comissão

### Personal Trainer
1. Cadastro → Escolhe "Personal"
2. Completa perfil profissional
3. Convida clientes
4. Acompanha comissões
5. Recebe pagamentos mensais