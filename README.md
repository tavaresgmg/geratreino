# GeraTreino

O GeraTreino é uma aplicação em Next.js e TypeScript para criar planos de treino a partir do perfil do aluno. Reúne os fluxos de alunos e personal trainers, autenticação com Supabase, geração com a API da OpenAI e pagamentos com Stripe.

[Ver captura completa](public/screenshots/landing.png) · [Configurar o projeto](docs/SETUP.md) · [Arquitetura](docs/ARCHITECTURE.md)

[![Página inicial do GeraTreino em uma captura do projeto](docs/images/overview.webp)](public/screenshots/landing.png)

A imagem mostra a página na época do projeto. Para experimentar a aplicação, use a [versão local](#execução-local).

## Do formulário ao plano de treino

1. A [validação de entrada](lib/validations/openai.ts) define quais dados a aplicação aceita.
2. A [rota de geração](app/api/openai/generate/route.ts) verifica a solicitação e consulta o pagamento quando necessário.
3. O [gerador de prompt](lib/prompts/workout-generator.ts) organiza os dados do perfil para o modelo.
4. As [rotas de treino](app/api/treino) permitem consultar um plano pelo identificador.

Para explorar a cobrança, comece pela [criação da sessão de pagamento](app/api/stripe/checkout) e pelo [webhook do Stripe](app/api/stripe/webhook).

## Execução local

Com Node.js e npm instalados, execute os comandos abaixo.

```sh
git clone https://github.com/tavaresgmg/geratreino.git
cd geratreino
npm install
cp .env.local.example .env.local
```

Configure o Supabase e as chaves de desenvolvimento seguindo o [guia de instalação](docs/SETUP.md). Use o modo de teste do Stripe e mantenha as chaves em `.env.local`. As chamadas à API da OpenAI podem gerar custos.

Inicie o servidor com `npm run dev` e acesse [localhost:3000](http://localhost:3000). Para gerar o pacote de produção, execute `npm run build`.

## Documentação

- [Fluxos de uso](docs/USER_FLOWS.md) e [modelo de negócio](docs/BUSINESS_MODEL.md)
- [Referência da API](docs/API.md) e [integração com Stripe](docs/STRIPE_SETUP.md)
- [Visão técnica](docs/TECHNICAL_OVERVIEW.md) e [guia de contribuição](docs/CONTRIBUTING.md)

## Licença

Este projeto é propriedade da [GTech](https://gtechgo.com/). Todos os direitos reservados.

Desenvolvido por [Guilherme Tavares](https://github.com/tavaresgmg).
