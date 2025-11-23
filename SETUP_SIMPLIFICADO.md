# Setup Simplificado - Apenas Authentication

Esta versão funciona apenas com Firebase Authentication (Client SDK), sem necessidade do Admin SDK inicialmente.

## ✅ O que está funcionando:

- ✅ Login/Logout com Firebase Authentication
- ✅ Interface completa da aplicação
- ✅ Navegação entre páginas
- ✅ Componentes e UI

## ⚠️ O que precisa do Admin SDK (pode configurar depois):

- Validação server-side completa nas APIs
- Verificação de permissões no backend
- Operações administrativas

## Passo 1: Configurar Authentication no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Selecione o projeto `compliance-fb6f2`
3. Vá em **Authentication**
4. Clique em **Get Started**
5. Habilite **Email/Password**
6. Clique em **Save**

## Passo 2: Criar primeiro usuário

1. No Firebase Console, vá em **Authentication > Users**
2. Clique em **Add user**
3. Crie um usuário com:
   - Email: `admin@example.com` (ou o email que preferir)
   - Senha: (crie uma senha forte)
4. Anote o email e senha

## Passo 3: Reiniciar o servidor

```bash
# Pare o servidor (Ctrl+C) e reinicie
npm run dev
```

## Passo 4: Fazer login

1. Acesse `http://localhost:3000`
2. Clique em "Entrar" ou vá para `/login`
3. Use o email e senha criados no Firebase
4. Você será redirecionado para o dashboard

## Próximos passos (opcional)

### Configurar Firestore (para dados persistentes)

1. No Firebase Console, vá em **Firestore Database**
2. Clique em **Create database**
3. Escolha **Start in test mode** (para desenvolvimento)
4. Selecione uma localização
5. Clique em **Enable**

### Configurar Roles (opcional)

Se quiser configurar roles diferentes por usuário:

1. Crie uma coleção `users` no Firestore
2. Crie um documento com ID = UID do usuário
3. Adicione o campo `roles` como array: `["admin", "gestor"]`

Exemplo de documento:
```json
{
  "displayName": "Administrador",
  "email": "admin@example.com",
  "roles": ["admin"],
  "status": "active",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

## Nota sobre Segurança

⚠️ **Importante**: A versão atual das APIs aceita qualquer token válido. Para produção, você precisará:

1. Configurar o Admin SDK
2. Validar tokens server-side
3. Implementar verificação de permissões adequada

Mas para desenvolvimento e testes, a versão atual funciona perfeitamente!

