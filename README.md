# Governança & Auditoria de Produção e Estoque

Sistema administrativo para controle completo de entradas de insumos, produção, perdas, subprodutos/refugos e ciclo de estoque com foco em governança, rastreabilidade e detecção de anomalias.

## 🚀 Tecnologias

- **Frontend**: Next.js 14 (App Router) + React + TypeScript
- **Backend**: Node.js Serverless Functions (Vercel)
- **Banco de Dados**: Firestore
- **Autenticação**: Firebase Authentication + Custom Claims (RBAC)
- **Deploy**: Vercel
- **UI**: Tailwind CSS + Lucide Icons

## 📋 Pré-requisitos

- Node.js 18+ 
- pnpm (ou npm/yarn)
- Conta Firebase com projeto configurado
- Conta Vercel

## 🛠️ Setup Local

1. **Clone e instale dependências:**
```bash
pnpm install
```

2. **Configure variáveis de ambiente:**
```bash
cp .env.example .env.local
# Edite .env.local com suas credenciais Firebase
```

3. **Execute o projeto:**
```bash
pnpm dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Rotas de autenticação
│   ├── (dashboard)/       # Rotas do dashboard (protegidas)
│   └── api/               # API Routes (Serverless Functions)
├── components/            # Componentes React reutilizáveis
│   ├── ui/               # Componentes base (Button, Card, etc.)
│   └── modules/          # Componentes por módulo
├── lib/                   # Utilitários e configurações
│   ├── firebase/         # Configuração Firebase
│   ├── auth/             # Lógica de autenticação
│   └── utils/            # Funções auxiliares
├── types/                 # Tipos TypeScript
├── hooks/                 # Custom React Hooks
└── services/              # Serviços de API
```

## 👥 Perfis de Acesso

- **Operador de Recebimento**: Lança entradas, pesagens e inspeção visual
- **Líder de Produção**: Registra rendimento, perdas (com foto), subprodutos
- **Estoquista/Fiscal**: Movimentações, inventários, checagem de vencimentos
- **Gestor/Qualidade/Auditoria**: Define referências, revisa trilhas, aprova ajustes

## 🔐 Segurança

- Autenticação via Firebase Auth
- RBAC com Custom Claims
- Firestore Security Rules
- Validações server-side em todas as APIs
- Trilha de auditoria completa

## 📊 Módulos Principais

1. **Entradas de Insumos**: Recebimento, conferência, divergências
2. **Produção**: Lotes, rendimento, perdas (com evidências), subprodutos
3. **Estoque**: Movimentações, inventários, saldo diário
4. **Anomalias**: Detecção automática e alertas
5. **Auditoria**: Trilha completa de todas as operações

## 🚢 Deploy

O projeto está configurado para deploy na Vercel:

```bash
vercel deploy
```

Configure as variáveis de ambiente na Vercel Dashboard.

## 📝 Licença

Proprietário - Uso interno

