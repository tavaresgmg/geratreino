# GeraTreino - Documentação

## Visão Geral

GeraTreino é uma plataforma SaaS B2B2C para geração de treinos personalizados usando IA, desenvolvida para atender personal trainers, academias e usuários finais.

## Quick Start

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local

# Executar migrations do Supabase
npx supabase db push

# Iniciar desenvolvimento
npm run dev
```

## Estrutura da Documentação

- [Arquitetura](./ARCHITECTURE.md) - Decisões arquiteturais e ADRs
- [API](./API.md) - Documentação das APIs
- [Setup](./SETUP.md) - Guia completo de configuração
- [Contribuindo](./CONTRIBUTING.md) - Como contribuir com o projeto

## Stack Tecnológica

- **Frontend**: Next.js 15 com App Router
- **Backend**: Supabase (PostgreSQL + Auth)
- **IA**: OpenAI GPT-4o-mini
- **Pagamentos**: Stripe
- **UI**: Tailwind CSS + shadcn/ui

## Funcionalidades Principais

1. **Geração de Treinos com IA**: Treinos personalizados baseados no perfil do usuário
2. **Multi-tenant**: Suporte para personal trainers e usuários finais
3. **Pagamentos**: Integração com Stripe (cartão e PIX)
4. **Download PDF**: Exportação dos treinos em PDF formatado

## Modelo de Negócio

- **Preço**: R$ 9,99 por treino gerado
- **Comissões**: Personal trainers recebem 30% das vendas
- **Sem plano gratuito**: Pagamento por uso