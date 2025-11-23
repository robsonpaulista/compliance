# Usuário de Teste - Modo Desenvolvimento

Durante o desenvolvimento e implantação, você pode usar um usuário de teste sem precisar configurar o Firebase Authentication.

## 🔑 Credenciais de Teste

**Email:** `teste@example.com`  
**Senha:** `teste123`

## 📝 Como Funciona

- O modo de teste **só funciona em desenvolvimento** (`NODE_ENV=development`)
- Em produção, apenas o Firebase Authentication real funcionará
- O usuário de teste tem permissões de **admin** por padrão
- Os dados são salvos apenas no `localStorage` do navegador

## 🚀 Como Usar

1. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run dev
   ```

2. Acesse `http://localhost:3000`

3. Clique em "Entrar" ou vá para `/login`

4. Use as credenciais:
   - Email: `teste@example.com`
   - Senha: `teste123`

5. Você será redirecionado para o dashboard!

## ⚠️ Importante

- **Este usuário só funciona em desenvolvimento**
- Em produção, você precisará usar Firebase Authentication
- Quando estiver pronto para usar usuários reais, configure o Firebase Authentication
- O usuário de teste será automaticamente desabilitado em produção

## 🔄 Migração para Firebase Authentication

Quando estiver pronto para usar usuários reais:

1. Configure Firebase Authentication no Firebase Console
2. Crie usuários reais
3. O sistema automaticamente usará Firebase Auth em vez do usuário de teste
4. O usuário de teste não funcionará mais (apenas em dev)

## 🛠️ Personalizar Usuário de Teste

Se quiser mudar as credenciais ou dados do usuário de teste, edite o arquivo `hooks/useAuth.ts`:

```typescript
const TEST_CREDENTIALS = {
  email: 'seu-email@teste.com',
  password: 'sua-senha',
};

const DEV_USER: User = {
  id: 'dev-user-123',
  displayName: 'Seu Nome',
  email: 'seu-email@teste.com',
  roles: ['admin'] as UserRole[],
  status: 'active',
  createdAt: new Date(),
};
```

