# Guia de Deploy

## Pré-requisitos

1. Conta Firebase com projeto criado
2. Conta Vercel
3. Node.js 18+ instalado localmente

## Configuração Firebase

### 1. Criar Projeto Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Crie um novo projeto
3. Ative Authentication (Email/Password)
4. Crie um banco Firestore em modo nativo
5. Configure Storage (opcional, para fotos)

### 2. Obter Credenciais

#### Frontend (Client SDK)
1. No Firebase Console, vá em Project Settings > General
2. Role até "Your apps" e adicione uma Web app
3. Copie as credenciais (apiKey, authDomain, etc.)

#### Backend (Admin SDK)
1. Vá em Project Settings > Service Accounts
2. Clique em "Generate new private key"
3. Salve o JSON (você precisará do `private_key` e `client_email`)

### 3. Configurar Firestore Rules

1. No Firebase Console, vá em Firestore Database > Rules
2. Cole o conteúdo de `firestore.rules`
3. Publique as regras

## Deploy na Vercel

### 1. Preparar Variáveis de Ambiente

Crie um arquivo `.env.local` com:

```env
# Firebase Client (Frontend)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin (Backend)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Vercel Cron
CRON_SECRET=your_random_secret_here
```

### 2. Deploy via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Para produção
vercel --prod
```

### 3. Configurar Variáveis na Vercel

1. Acesse [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecione seu projeto
3. Vá em Settings > Environment Variables
4. Adicione todas as variáveis do `.env.local`

### 4. Configurar Cron Jobs

Os cron jobs já estão configurados no `vercel.json`. Certifique-se de:

1. Adicionar `CRON_SECRET` nas variáveis de ambiente
2. Configurar o secret no Vercel Dashboard > Settings > Cron Jobs

## Pós-Deploy

### 1. Criar Usuário Admin

```bash
# Localmente, com as variáveis de ambiente configuradas
npx tsx scripts/setup-admin.ts admin@example.com
```

### 2. Seed de Dados Iniciais (Opcional)

```bash
npx tsx scripts/seed.ts
```

### 3. Verificar Funcionamento

1. Acesse a URL do deploy
2. Faça login com o usuário admin
3. Verifique se os módulos estão acessíveis

## Ambientes

Recomenda-se criar 3 projetos Firebase:
- **dev**: Desenvolvimento local
- **staging**: Testes antes de produção
- **prod**: Produção

Configure variáveis de ambiente separadas na Vercel para cada ambiente.

## Troubleshooting

### Erro de autenticação
- Verifique se as credenciais Firebase estão corretas
- Confirme que Authentication está ativado no Firebase

### Erro de permissões Firestore
- Verifique se as regras foram publicadas
- Confirme que o usuário tem os custom claims corretos

### Cron jobs não executam
- Verifique se `CRON_SECRET` está configurado
- Confirme que o `vercel.json` está no root do projeto

