# Guia de Contribuição

## Estrutura do Projeto

```
/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Rotas de autenticação
│   ├── (dashboard)/       # Rotas do dashboard
│   ├── api/               # API Routes (Serverless Functions)
│   │   ├── entries/       # Endpoints de entradas
│   │   ├── batches/       # Endpoints de produção
│   │   ├── stock-movements/ # Endpoints de estoque
│   │   └── cron/          # Cron jobs
│   ├── globals.css        # Estilos globais
│   ├── layout.tsx         # Layout raiz
│   └── page.tsx           # Página inicial
├── components/            # Componentes React
│   └── ui/               # Componentes base (Button, Card, etc.)
├── lib/                   # Utilitários e configurações
│   ├── firebase/         # Configuração Firebase
│   ├── auth/              # Lógica de autenticação e RBAC
│   ├── api/               # Middleware de API
│   ├── audit/             # Sistema de auditoria
│   ├── anomalies/         # Detecção de anomalias
│   └── utils/             # Funções auxiliares
├── types/                 # Tipos TypeScript
├── hooks/                 # Custom React Hooks
├── services/              # Serviços de API client-side
└── scripts/               # Scripts utilitários
```

## Padrões de Código

### TypeScript

- Sempre use tipos explícitos
- Evite `any` - use `unknown` com verificação de tipo
- Use interfaces para objetos, types para unions/intersections

### React

- Use functional components
- Hooks apenas no topo do componente (não em condicionais/loops)
- Prefira `useState` e `useEffect` para estado local
- Use custom hooks para lógica reutilizável

### Estilização

- Use Tailwind CSS para estilos
- Componentes base em `components/ui/`
- Use `cn()` para combinar classes condicionalmente

### API Routes

- Sempre valide entrada com Zod
- Use middleware de autenticação
- Verifique permissões com RBAC
- Crie logs de auditoria para operações mutantes
- Retorne erros apropriados (400, 401, 404, 500)

### Firestore

- Respeite limite de 1 MiB por documento
- Use subcoleções para dados grandes
- Crie índices quando necessário
- Valide dados antes de salvar

## Fluxo de Desenvolvimento

1. Crie uma branch a partir de `main`
2. Faça suas alterações seguindo os padrões
3. Teste localmente (`pnpm dev`)
4. Verifique tipos (`pnpm type-check`)
5. Verifique lint (`pnpm lint`)
6. Crie um Pull Request

## Testes

```bash
# Verificar tipos
pnpm type-check

# Verificar lint
pnpm lint

# Executar em desenvolvimento
pnpm dev
```

## Adicionando Novos Módulos

1. Crie tipos em `types/index.ts`
2. Crie API routes em `app/api/[module]/`
3. Crie serviços em `services/api.ts`
4. Crie componentes em `components/modules/[module]/`
5. Crie páginas em `app/[module]/`
6. Atualize Firestore rules se necessário
7. Adicione permissões em `lib/auth/rbac.ts`

## Permissões e RBAC

Ao adicionar novas funcionalidades:

1. Defina permissões em `lib/auth/rbac.ts`
2. Use `requirePermission()` nas API routes
3. Use `hasPermission()` no frontend
4. Atualize Firestore rules

## Auditoria

Todas as operações que modificam dados devem criar logs de auditoria:

```typescript
await createAuditLog({
  action: 'create' | 'update' | 'delete',
  entity: 'entry' | 'batch' | 'stockMovement',
  entityId: 'id',
  before: {},
  after: {},
  actorId: user.uid,
  ip: request.headers.get('x-forwarded-for'),
  userAgent: request.headers.get('user-agent'),
});
```

## Detecção de Anomalias

Ao adicionar novos tipos de verificação:

1. Crie função em `lib/anomalies/detection.ts`
2. Chame após operações relevantes
3. Crie alertas na coleção `alerts`
4. Defina severidade apropriada (info, warning, critical)

