# Fluxos de Usuário - GeraTreino

## 🎯 Tipos de Usuário

### 1. Cliente Final (`client`)
Pessoa que quer gerar treinos para si mesma.

### 2. Personal Trainer (`personal`)
Profissional que gera treinos para seus clientes e ganha comissão.

---

## 📊 Fluxo Atual Implementado

### 🔵 Cliente Final

#### Jornada Completa:
1. **Cadastro**
   - Acessa site → Clica em "Cadastrar"
   - Preenche email/senha
   - Escolhe tipo "Cliente Final"
   - Vai para onboarding

2. **Onboarding** (`/perfil/onboarding`)
   - Preenche dados pessoais: nome, idade, sexo, peso, altura
   - Define objetivo (hipertrofia, emagrecimento, etc)
   - Informa nível de experiência
   - Lista restrições médicas

3. **Dashboard** (`/dashboard`)
   - Vê ação rápida: "Gerar Novo Treino"
   - Visualiza histórico de treinos
   - Acessa perfil

4. **Geração de Treino** (`/gerar-treino`)
   - Escolhe tipo de treino
   - Define frequência semanal
   - Confirma pagamento (R$ 9,99)
   - Recebe treino em PDF

#### Preço: R$ 9,99 por treino

---

### 🟢 Personal Trainer

#### Jornada Completa:
1. **Cadastro**
   - Acessa site → Clica em "Cadastrar"
   - Preenche email/senha
   - Escolhe tipo "Personal Trainer"
   - Vai para onboarding

2. **Onboarding** (`/personal/onboarding`)
   - Preenche dados profissionais
   - CREF (opcional)
   - Informações para receber comissão

3. **Dashboard Personal** (`/personal/dashboard`)
   - Vê total de clientes
   - Comissões pendentes/pagas
   - Ações: Convidar Cliente, Ver Comissões

4. **Convidar Clientes** (`/personal/clientes/convidar`)
   - Envia convite por email
   - Cliente recebe link especial
   - Ao se cadastrar, fica vinculado ao Personal

5. **Sistema de Comissão**
   - Personal ganha 30% de cada treino
   - Cliente paga R$ 9,99
   - Personal recebe R$ 3,00
   - GeraTreino fica com R$ 6,99

#### Benefícios:
- Dashboard exclusivo
- Gestão de clientes
- Relatório de comissões
- Convites ilimitados

---

## 🚀 Melhorias Propostas

### 1. Sistema de Packs para Personal

#### Pack Básico (10 treinos)
- Preço: R$ 79,90 (economia de R$ 19,90)
- Personal paga antecipado
- Distribui créditos para clientes

#### Pack Pro (25 treinos)
- Preço: R$ 179,90 (economia de R$ 69,85)
- Melhor custo-benefício

#### Pack Premium (50 treinos)
- Preço: R$ 299,90 (economia de R$ 199,60)
- Para personals com muitos clientes

### 2. Fluxo com Créditos

1. Personal compra pack
2. Recebe créditos na conta
3. Ao gerar treino para cliente:
   - Se tem crédito: usa 1 crédito
   - Se não tem: cliente paga direto

### 3. Dashboard Melhorado

#### Para Personal:
- Widget de créditos disponíveis
- Histórico de uso de créditos
- ROI por cliente
- Métricas de engajamento

#### Para Cliente:
- Indicador se tem Personal vinculado
- Histórico com nome do Personal
- Avaliação do treino

### 4. Programa de Indicação

- Personal que traz outro Personal: 10% de comissão por 6 meses
- Cliente que indica outro: 1 treino grátis

---

## 💰 Estrutura de Preços

### Cliente Final (Direto)
- Treino avulso: R$ 9,99
- Pack 5 treinos: R$ 44,90 (10% desc.)
- Pack 10 treinos: R$ 79,90 (20% desc.)

### Personal Trainer
- Comissão: 30% por treino de cliente vinculado
- Packs com até 40% de desconto
- Pagamento de comissões: mensal via Stripe

### Fluxo Financeiro
```
Cliente paga R$ 9,99
  ├── Personal recebe R$ 3,00 (30%)
  └── GeraTreino R$ 6,99 (70%)
      ├── Stripe ~R$ 0,50 (taxas)
      ├── OpenAI ~R$ 0,20 (API)
      └── Lucro ~R$ 6,29
```

---

## 🔄 Próximos Passos

1. **Implementar Sistema de Créditos**
   - Tabela `credits` no banco
   - Interface de compra de packs
   - Lógica de consumo

2. **Melhorar Dashboard Personal**
   - Métricas detalhadas
   - Exportação de relatórios
   - Gráficos de performance

3. **Sistema de Notificações**
   - Email quando cliente gera treino
   - Alerta de créditos acabando
   - Resumo mensal de comissões

4. **App Mobile**
   - Versão simplificada para clientes
   - QR Code para acessar treino
   - Push notifications