# Configuração do Firebase

## Passo 1: Criar arquivo .env.local

Crie um arquivo chamado `.env.local` na raiz do projeto com o seguinte conteúdo:

```env
# Firebase Client (Frontend)
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyAxbmGCsKD6qjJtyMsQ6ploutJyCwXOd2M
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=compliance-fb6f2.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=compliance-fb6f2
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=compliance-fb6f2.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=869074072526
NEXT_PUBLIC_FIREBASE_APP_ID=1:869074072526:web:8661494c7d1b3b1933719f

# Firebase Admin (Backend - Server only)
# Obtenha essas credenciais em: Firebase Console > Project Settings > Service Accounts
FIREBASE_PROJECT_ID=compliance-fb6f2
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@compliance-fb6f2.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Vercel Cron (opcional, apenas para produção)
CRON_SECRET=seu_secret_aqui
```

## Passo 2: Obter credenciais do Admin SDK

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Selecione o projeto `compliance-fb6f2`
3. Vá em **Project Settings** (ícone de engrenagem)
4. Aba **Service Accounts**
5. Clique em **Generate new private key**
6. Baixe o arquivo JSON
7. Extraia `client_email` e `private_key` do JSON
8. Cole no arquivo `.env.local`

**Importante**: O `FIREBASE_PRIVATE_KEY` deve estar entre aspas e com `\n` para quebras de linha.

## Passo 3: Configurar Authentication

1. No Firebase Console, vá em **Authentication**
2. Clique em **Get Started**
3. Habilite **Email/Password**
4. Clique em **Save**

## Passo 4: Configurar Firestore

1. No Firebase Console, vá em **Firestore Database**
2. Clique em **Create database**
3. Escolha **Start in production mode** (você pode mudar depois)
4. Selecione uma localização
5. Clique em **Enable**

## Passo 5: Configurar Firestore Rules

1. No Firestore, vá em **Rules**
2. Cole o conteúdo do arquivo `firestore.rules` do projeto
3. Clique em **Publish**

## Passo 6: Criar primeiro usuário

1. No Firebase Console, vá em **Authentication > Users**
2. Clique em **Add user**
3. Crie um usuário com email e senha
4. Anote o email e senha

## Passo 7: Configurar usuário como admin

Execute o script (após configurar as credenciais do Admin SDK):

```bash
npx tsx scripts/setup-admin.ts seu-email@example.com
```

## Passo 8: Reiniciar o servidor

```bash
# Pare o servidor (Ctrl+C) e reinicie
npm run dev
```

Agora você deve conseguir fazer login na aplicação!

