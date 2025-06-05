# Configuração do Stripe para GeraTreino

## Estrutura de Contas

O GeraTreino opera sob o CNPJ da **Gtech GT Tecnologia e Serviços**.

### 1. Criar Produto no Stripe

No dashboard da conta Gtech:

1. Acesse **Produtos** → **Criar produto**
2. Configure:
   - Nome: `GeraTreino - Treinos Personalizados`
   - Descrição: `Gerador de treinos personalizados com IA`
   - Statement descriptor: `GERATREINO`
   - Metadata:
     ```json
     {
       "product_line": "saas",
       "product_code": "geratreino",
       "website": "geratreino.com"
     }
     ```

3. Adicione o preço:
   - R$ 9,99 (pagamento único)
   - ID do preço: copie para usar no `.env.local`

### 2. Configurar Webhooks

1. Em **Desenvolvedores** → **Webhooks**
2. Adicione endpoint: `https://seu-dominio.com/api/stripe/webhook`
3. Selecione eventos:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.failed`

### 3. Variáveis de Ambiente

Atualize seu `.env.local`:

```bash
# Stripe - Conta Gtech GT
STRIPE_SECRET_KEY=sk_live_xxxxx  # Da conta Gtech
STRIPE_PRICE_ID=price_xxxxx      # ID do preço criado
STRIPE_WEBHOOK_SIGNING_SECRET=whsec_xxxxx

# Metadata para identificação
NEXT_PUBLIC_COMPANY_NAME="Gtech GT Tecnologia e Serviços"
NEXT_PUBLIC_PRODUCT_NAME="GeraTreino"
```

### 4. Atualização do Código de Checkout

O código já está preparado para usar metadata. Veja em `/app/api/stripe/checkout/route.ts`:

```typescript
metadata: {
  userId,
  company: process.env.NEXT_PUBLIC_COMPANY_NAME,
  product: process.env.NEXT_PUBLIC_PRODUCT_NAME,
}
```

### 5. Migração de Dados

Se você tem dados de teste na conta sandbox:
1. Exporte lista de clientes/pagamentos
2. Recrie manualmente na conta principal
3. Ou mantenha como histórico

### 6. Considerações Fiscais

- Todas as vendas serão faturadas pelo CNPJ da Gtech GT
- Configure emissão de NF-e com código de serviço apropriado
- Discrimine "GeraTreino - Licença de Software" na NF

### 7. Dashboard Financeiro

Para separar receitas por produto:

1. Use os filtros de metadata no Stripe
2. Exporte relatórios com:
   ```
   Filtro: metadata.product = "geratreino"
   ```

### 8. Próximos Produtos

Para adicionar novos produtos:
1. Repita o processo de criação de produto
2. Use metadata diferente para cada um
3. Mantenha tudo sob a mesma conta Gtech

## Checklist de Migração

- [ ] Criar produto GeraTreino na conta Gtech
- [ ] Copiar novo `price_id`
- [ ] Atualizar `.env.local` com novas keys
- [ ] Configurar webhooks
- [ ] Testar pagamento em modo teste
- [ ] Ativar modo produção
- [ ] Configurar emissão de NF-e

## Suporte

Em caso de dúvidas sobre a estrutura multi-produto:
- Documentação Stripe: https://stripe.com/docs/products-prices
- Suporte Stripe Brasil: support@stripe.com