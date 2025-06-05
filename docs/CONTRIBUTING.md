# Guia de Contribuição - GeraTreino

## Como Contribuir

Agradecemos seu interesse em contribuir com o GeraTreino! Este documento fornece diretrizes para contribuições.

## Processo de Desenvolvimento

### 1. Fork e Clone
```bash
# Fork o repositório no GitHub
# Clone seu fork
git clone https://github.com/seu-usuario/geratreino.git
cd geratreino

# Adicione o repositório original como upstream
git remote add upstream https://github.com/geratreino/geratreino.git
```

### 2. Branch de Feature
```bash
# Crie uma branch para sua feature
git checkout -b feature/minha-feature

# Ou para correção de bug
git checkout -b fix/meu-bugfix
```

### 3. Desenvolvimento

#### Padrões de Código

**TypeScript:**
- Use tipos explícitos sempre que possível
- Evite `any`, use `unknown` quando necessário
- Interfaces para objetos, types para unions

```typescript
// ✅ Bom
interface UserProfile {
  id: string;
  name: string;
  age: number;
}

// ❌ Evitar
const user: any = { id: '123' };
```

**Componentes React:**
- Componentes funcionais com hooks
- Props tipadas com interface
- Use `"use client"` apenas quando necessário

```tsx
// ✅ Bom
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}
```

**Estilização:**
- Tailwind CSS para estilos
- shadcn/ui para componentes base
- Evite CSS inline

```tsx
// ✅ Bom
<div className="flex items-center gap-4 p-4">

// ❌ Evitar
<div style={{ display: 'flex', alignItems: 'center' }}>
```

#### Estrutura de Arquivos

```
/app
  /(group)          # Route groups
    /page           # Páginas
    /layout         # Layouts
  /api              # API routes
    /[resource]     # RESTful structure
/components
  /ui               # Componentes base (shadcn)
  /feature          # Componentes específicos
/lib
  /utils            # Funções utilitárias
  /hooks            # Custom hooks
  /types            # Tipos TypeScript
```

#### Banco de Dados

- Sempre crie migrations para mudanças no schema
- Use RLS (Row Level Security) para todas as tabelas
- Nomeie tabelas no plural: `users`, `workouts`

```sql
-- Migration example
CREATE TABLE public.features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- RLS
ALTER TABLE public.features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view features" ON public.features
  FOR SELECT USING (true);
```

### 4. Testes

Execute os testes antes de commitar:
```bash
npm run test
npm run lint
npm run type-check
```

### 5. Commits

Use mensagens de commit semânticas:

```
feat: adiciona sistema de notificações
fix: corrige erro no cálculo de comissões
docs: atualiza documentação da API
style: formata código com prettier
refactor: melhora performance da geração de PDF
test: adiciona testes para webhook Stripe
chore: atualiza dependências
```

### 6. Pull Request

1. Atualize sua branch com upstream/main
```bash
git fetch upstream
git rebase upstream/main
```

2. Push para seu fork
```bash
git push origin feature/minha-feature
```

3. Crie o PR com:
   - Título descritivo
   - Descrição do que foi feito
   - Screenshots se houver mudanças visuais
   - Referência a issues relacionadas

## Ambiente de Desenvolvimento

### Variáveis de Ambiente

Nunca commite `.env.local`. Use `.env.example` como template.

### Dependências

- Sempre use `--legacy-peer-deps` se houver conflitos
- Documente novas dependências no PR

## Code Review

### O que procuramos:

- ✅ Código limpo e legível
- ✅ Tipos TypeScript corretos
- ✅ Sem código duplicado
- ✅ Padrões consistentes
- ✅ Performance otimizada
- ✅ Segurança (sem expor keys/secrets)

### Checklist do PR:

- [ ] Testes passando
- [ ] Sem warnings do linter
- [ ] Documentação atualizada
- [ ] Migrations testadas
- [ ] Responsivo em mobile
- [ ] Acessível (a11y)

## Segurança

- Nunca exponha chaves de API
- Use variáveis de ambiente
- Valide todos os inputs
- Sanitize dados do usuário
- Use HTTPS sempre

## Dúvidas?

- Abra uma issue para discussão
- Entre no Discord da comunidade
- Consulte a documentação em `/docs`

## Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a mesma licença do projeto.