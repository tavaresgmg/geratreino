# Configuração do Stripe em Produção

## Criando o Produto GeraTreino em Produção

Para criar produtos em produção, você precisa fazer isso diretamente no Dashboard do Stripe:

### 1. Acesse o Dashboard do Stripe
1. Vá para https://dashboard.stripe.com
2. **IMPORTANTE**: Certifique-se de estar no modo **"Produção"** (não "Teste")
   - Veja no canto superior direito
   - Se estiver em "Teste", clique e mude para "Produção"

### 2. Criar o Produto
1. Vá em **Produtos** → **Criar produto**
2. Configure:
   - **Nome**: `GeraTreino - Treinos Personalizados`
   - **Descrição**: `Gerador de treinos personalizados com Inteligência Artificial`
   - **Tipo**: Serviço
   - **Statement descriptor**: `GERATREINO`

### 3. Adicionar Preço
1. Na página do produto, clique em **"Adicionar preço"**
2. Configure:
   - **Preço**: `R$ 9,99`
   - **Tipo**: Pagamento único
   - **Moeda**: BRL

### 4. Copiar IDs de Produção
Após criar, você terá:
- Product ID: `prod_XXXXX` (produção)
- Price ID: `price_XXXXX` (produção)

### 5. Configurar Variáveis de Ambiente

Para usar em produção, atualize seu `.env.local`:

```bash
# Stripe - Modo Produção
STRIPE_SECRET_KEY=sk_live_XXXXX  # Obtenha em Developers > API keys
STRIPE_PRICE_ID=price_XXXXX      # ID do preço criado em produção
STRIPE_WEBHOOK_SIGNING_SECRET=whsec_XXXXX  # Após configurar webhook
```

### 6. Configurar Webhook de Produção
1. Em **Desenvolvedores** → **Webhooks**
2. Clique em **"Adicionar endpoint"**
3. Configure:
   - **URL do endpoint**: `https://seu-dominio.com/api/stripe/webhook`
   - **Eventos**:
     - `checkout.session.completed`
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
4. Copie o **Signing secret** e adicione ao `.env.local`

### 7. Obter API Key de Produção
1. Vá em **Desenvolvedores** → **Chaves de API**
2. Copie a **Secret key** (começa com `sk_live_`)
3. **NUNCA** compartilhe ou commite essa chave!

## Alternando entre Teste e Produção

### Durante Desenvolvimento
Use sempre modo teste:
```bash
STRIPE_SECRET_KEY=sk_test_...
```

### Para Produção
Mude para chaves live:
```bash
STRIPE_SECRET_KEY=sk_live_...
```

## Segurança

1. **NUNCA** commite chaves de produção no git
2. Use variáveis de ambiente do servidor (Vercel, etc)
3. Adicione `.env.local` ao `.gitignore`
4. Restrinja acesso às chaves de produção

## Checklist de Produção

- [ ] Produto criado no modo Produção
- [ ] Preço configurado corretamente
- [ ] Webhook de produção configurado
- [ ] API Key de produção obtida
- [ ] Variáveis de ambiente atualizadas
- [ ] Teste de pagamento realizado
- [ ] SSL/HTTPS configurado no domínio
- [ ] Backup das configurações