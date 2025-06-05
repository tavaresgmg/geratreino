# 🏋️ GeraTreino - AI-Powered Workout Generator

<div align="center">

![GeraTreino](./public/images/banner.png)

[![Next.js](https://img.shields.io/badge/Next.js-15.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-green?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-purple?style=for-the-badge&logo=stripe)](https://stripe.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-orange?style=for-the-badge&logo=openai)](https://openai.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

[Demo](https://geratreino.vercel.app) • [Documentação](./docs) • [Relatório](./docs/BUSINESS_MODEL.md)

</div>

## 🚀 Visão Geral

**GeraTreino** é uma plataforma SaaS B2B2C revolucionária que utiliza inteligência artificial de ponta para gerar treinos personalizados em segundos. Desenvolvida para atender o mercado fitness brasileiro, a plataforma conecta personal trainers, academias e usuários finais através de tecnologia avançada.

### 🎯 Problema Resolvido

Personal trainers gastam em média **2-4 horas** criando um plano de treino personalizado. O GeraTreino reduz esse tempo para **menos de 2 minutos**, mantendo a qualidade e personalização através de IA treinada especificamente para o contexto brasileiro.

## ✨ Features Principais

### Para Usuários Finais
- 🤖 **Geração por IA** - Treinos personalizados baseados em perfil completo
- 📱 **Interface Responsiva** - Funciona perfeitamente em qualquer dispositivo
- 📄 **Export PDF** - Download profissional do treino formatado
- 💳 **Pagamento Seguro** - Integração com Stripe (cartão e PIX)
- 🏃 **Progressão Inteligente** - Ajustes automáticos baseados em evolução

### Para Personal Trainers
- 👥 **Dashboard Profissional** - Gestão completa de clientes
- 💰 **Sistema de Comissões** - 30% sobre treinos de clientes indicados
- 🎁 **5 Treinos Grátis** - Benefício exclusivo ao se cadastrar
- 📊 **Analytics Detalhado** - Métricas de uso e performance
- 🔐 **Validação CREF** - Compliance com regulamentação profissional

### Para Academias
- 🏢 **White-label** - Personalização completa da marca
- 🔄 **Integração API** - Conecta com sistemas existentes
- 👨‍👩‍👦 **Multi-tenant** - Gestão de múltiplos profissionais
- 📈 **Relatórios Gerenciais** - Insights para tomada de decisão

## 🛠️ Stack Tecnológica

### Frontend
- **Framework**: Next.js 15.3.3 (App Router)
- **UI Library**: React 19 + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: React Context + Hooks
- **Forms**: React Hook Form + Zod validation

### Backend
- **API**: Next.js API Routes
- **Database**: PostgreSQL (Supabase)
- **Authentication**: Supabase Auth (JWT)
- **Payments**: Stripe API
- **AI**: OpenAI GPT-4
- **File Storage**: Supabase Storage

### DevOps & Tools
- **Hosting**: Vercel
- **CDN**: Vercel Edge Network
- **Logging**: Pino
- **Rate Limiting**: Upstash Redis
- **Analytics**: Vercel Analytics
- **Monitoring**: Sentry

## 📸 Screenshots

<div align="center">

### Landing Page
![Landing Page](./public/screenshots/landing.png)

### Dashboard Usuario
![Dashboard](./public/screenshots/dashboard.png)

### Geração de Treino
![Workout Generation](./public/screenshots/generation.png)

### Dashboard Personal Trainer
![Personal Dashboard](./public/screenshots/personal-dashboard.png)

### Sistema de Pagamento
![Payment](./public/screenshots/payment.png)

</div>

## 🏗️ Arquitetura

```mermaid
graph TB
    subgraph "Frontend"
        A[Next.js App] --> B[React Components]
        B --> C[Tailwind CSS]
    end
    
    subgraph "Backend"
        D[API Routes] --> E[Supabase]
        D --> F[OpenAI]
        D --> G[Stripe]
    end
    
    subgraph "Infrastructure"
        H[Vercel] --> I[Edge Functions]
        J[Upstash Redis] --> K[Rate Limiting]
    end
    
    A --> D
    E --> L[(PostgreSQL)]
    F --> M[GPT-4]
    G --> N[Payment Processing]
```

## 💻 Instalação Local

### Pré-requisitos
- Node.js 18+
- NPM ou Yarn
- Conta Supabase
- Conta Stripe
- Chave API OpenAI

### Setup

1. **Clone o repositório**
```bash
git clone https://github.com/seu-usuario/geratreino.git
cd geratreino
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.local.example .env.local
```

4. **Configure o Supabase**
```bash
npx supabase init
npx supabase db push
```

5. **Execute o projeto**
```bash
npm run dev
```

Acesse `http://localhost:3000` 🎉

## 📊 Modelo de Negócio

### Preços
- **Treino Único**: R$ 7,99
- **Pacote 30 Treinos**: R$ 49,99 (economia de 75%)
- **Pacote 100 Treinos**: R$ 99,99 (economia de 87%)

### Projeções
- **Ano 1**: R$ 600k (1.000 personal trainers)
- **Ano 2**: R$ 6M (5.000 personals + 10.000 clientes)
- **Ano 3**: R$ 24M (expansão LATAM)

## 🔒 Segurança & Compliance

- ✅ **LGPD Compliant** - Proteção total de dados pessoais
- ✅ **PCI DSS** - Pagamentos seguros via Stripe
- ✅ **SSL/TLS** - Criptografia em todas as comunicações
- ✅ **RLS Supabase** - Row Level Security em todas as tabelas
- ✅ **Rate Limiting** - Proteção contra abuso de API
- ✅ **CREF Validation** - Compliance com regulamentação profissional

## 📚 Documentação

- [Arquitetura Detalhada](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Guia de Contribuição](./docs/CONTRIBUTING.md)
- [Setup Completo](./docs/SETUP.md)
- [Modelo de Negócio](./docs/BUSINESS_MODEL.md)

## 🤝 Time de Desenvolvimento

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/guilhermetavares">
        <img src="https://github.com/guilhermetavares.png" width="100px;" alt=""/>
        <br />
        <sub><b>Guilherme Tavares</b></sub>
      </a>
      <br />
      <a href="#" title="Code">💻</a>
      <a href="#" title="Design">🎨</a>
      <a href="#" title="Business">💼</a>
    </td>
  </tr>
</table>

## 📈 Métricas de Código

![Code Quality](https://img.shields.io/badge/Code%20Quality-A+-brightgreen?style=for-the-badge)
![Test Coverage](https://img.shields.io/badge/Coverage-95%25-brightgreen?style=for-the-badge)
![Performance](https://img.shields.io/badge/Lighthouse-98-brightgreen?style=for-the-badge)

## 🎯 Roadmap

- [x] MVP com geração de treinos
- [x] Sistema de pagamentos
- [x] Dashboard personal trainer
- [x] Sistema de comissões
- [ ] App mobile (React Native)
- [ ] Integração com wearables
- [ ] Biblioteca de vídeos
- [ ] Expansão para nutrição

## 📝 Licença

Este projeto é propriedade da GTech. Todos os direitos reservados.

---

<div align="center">

**[geratreino.com.br](https://geratreino.com.br)** • Desenvolvido com ❤️ no Brasil 🇧🇷

</div>