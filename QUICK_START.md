# Quick Start - Resolução de Problemas

## Problema: Página preta/em branco

Se você está vendo uma página completamente preta ou em branco, siga estes passos:

### 1. Verificar se as dependências estão instaladas

```bash
npm install
# ou
pnpm install
```

### 2. Verificar variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto com:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=sua_chave_aqui
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=seu_projeto_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=seu_app_id
```

**IMPORTANTE**: Se você ainda não configurou o Firebase, a aplicação ainda deve funcionar, mas mostrará uma mensagem informando que o Firebase não está configurado.

### 3. Reiniciar o servidor de desenvolvimento

```bash
# Pare o servidor (Ctrl+C) e reinicie
npm run dev
# ou
pnpm dev
```

### 4. Verificar o console do navegador

Abra o DevTools (F12) e verifique se há erros no console:
- Erros de JavaScript
- Erros de importação
- Erros do Firebase

### 5. Limpar cache do Next.js

```bash
# Delete a pasta .next
rm -rf .next
# ou no Windows PowerShell
Remove-Item -Recurse -Force .next

# Reinstale dependências
npm install
npm run dev
```

### 6. Verificar se o servidor está rodando

Certifique-se de que o servidor está rodando na porta 3000:
- Acesse `http://localhost:3000`
- Verifique se não há outro processo usando a porta 3000

## Solução Rápida (Sem Firebase)

Se você quer apenas ver a interface funcionando sem configurar o Firebase ainda:

1. A aplicação deve mostrar uma tela de login mesmo sem Firebase configurado
2. Você verá uma mensagem amarela informando que o Firebase não está configurado
3. Isso é normal e esperado até você configurar o Firebase

## Próximos Passos

1. **Configurar Firebase**: Siga o guia em `DEPLOY.md`
2. **Criar usuário admin**: Use o script `scripts/setup-admin.ts`
3. **Fazer login**: Acesse `/login` e faça login com o usuário criado

## Ainda com problemas?

1. Verifique os logs do terminal onde o `npm run dev` está rodando
2. Verifique o console do navegador (F12)
3. Certifique-se de que está usando Node.js 18 ou superior
4. Tente deletar `node_modules` e `.next` e reinstalar tudo

