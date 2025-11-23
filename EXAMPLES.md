# Exemplos de Uso

## Autenticação

### Login no Frontend

```typescript
import { useAuth } from '@/hooks/useAuth';

function LoginComponent() {
  const { login, user, loading } = useAuth();
  
  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password');
      // Redirecionar para dashboard
    } catch (error) {
      console.error('Erro no login:', error);
    }
  };
  
  return <button onClick={handleLogin}>Entrar</button>;
}
```

## Entradas de Insumos

### Criar Nova Entrada

```typescript
import { entriesAPI } from '@/services/api';
import { compressImageToBase64 } from '@/lib/utils/image';

async function createEntry() {
  // Comprimir foto antes de enviar
  const photoBase64 = await compressImageToBase64(photoFile);
  
  const entry = await entriesAPI.create({
    supplierId: 'supplier123',
    nfNumber: 'NF-001',
    nfDate: new Date().toISOString(),
    productId: 'product123',
    lot: 'LOTE-2024-001',
    qtyNF: 1000,
    scaleWeightKg: 995,
    visualInspection: {
      ok: true,
      note: 'Embalagem íntegra',
    },
    photos: [{
      type: 'lacre',
      base64: photoBase64,
    }],
  });
}
```

### Inspecionar Entrada

```typescript
await entriesAPI.inspect(entryId, {
  visualInspection: {
    ok: false,
    note: 'Lacre violado',
  },
  status: 'divergencia',
});
```

## Produção

### Criar Lote de Produção

```typescript
import { batchesAPI } from '@/services/api';

const batch = await batchesAPI.create({
  productId: 'product123',
  inputEntryIds: ['entry1', 'entry2', 'entry3'],
  notes: 'Lote de produção teste',
});
```

### Registrar Perda com Foto

```typescript
const photoBase64 = await compressImageToBase64(photoFile);

await batchesAPI.registerLoss(batchId, {
  productId: 'product123',
  step: 'Processamento',
  reason: 'Quebra de equipamento',
  qtyKg: 5.5,
  photo: {
    base64: photoBase64,
  },
});
```

### Finalizar Lote

```typescript
const result = await batchesAPI.finish(batchId, {
  outputQtyKg: 850,
});

console.log(`Rendimento: ${result.yieldPct}%`);
```

## Estoque

### Criar Movimentação

```typescript
import { stockAPI } from '@/services/api';

// Avaria
await stockAPI.createMovement({
  productId: 'product123',
  lot: 'LOTE-2024-001',
  type: 'avaria',
  qtyKg: -10, // Negativo para saída
  reason: 'Embalagem danificada',
});

// Bonificação
await stockAPI.createMovement({
  productId: 'product123',
  type: 'bonificacao',
  qtyKg: 50, // Positivo para entrada
  reason: 'Bonificação do fornecedor',
});
```

## Alertas

### Listar Alertas

```typescript
import { alertsAPI } from '@/services/api';

// Alertas não resolvidos
const { alerts } = await alertsAPI.list({
  resolved: false,
  severity: 'critical',
  limit: 20,
});
```

## Verificação de Permissões

```typescript
import { hasPermission } from '@/lib/auth/rbac';
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { user } = useAuth();
  
  const canCreateEntry = hasPermission(
    user?.roles || [],
    'entries',
    'create'
  );
  
  return (
    <>
      {canCreateEntry && (
        <button>Nova Entrada</button>
      )}
    </>
  );
}
```

## Compressão de Imagens

```typescript
import { compressImageToBase64, validateBase64Size } from '@/lib/utils/image';

async function handlePhotoUpload(file: File) {
  // Comprimir para base64
  const base64 = await compressImageToBase64(file, 1280, 0.7);
  
  // Validar tamanho (máximo 0.8 MB)
  if (!validateBase64Size(base64, 0.8)) {
    throw new Error('Imagem muito grande. Tente uma foto menor.');
  }
  
  return base64;
}
```

## Cálculos

```typescript
import {
  calculateWeightFromNF,
  calculateEntryDiffPct,
  calculateYieldPct,
  calculateLossPct,
} from '@/lib/utils/calculations';

// Peso convertido da NF
const weightFromNF = calculateWeightFromNF(1000, 1.0); // 1000 kg

// Diferença percentual
const diffPct = calculateEntryDiffPct(995, 1000); // -0.5%

// Rendimento
const yield = calculateYieldPct(850, 1000); // 85%

// Perdas
const lossPct = calculateLossPct(50, 1000); // 5%
```

## Trilha de Auditoria

```typescript
import { getAuditTrail } from '@/lib/audit/audit';

// Buscar trilha de uma entrada
const auditLogs = await getAuditTrail('entry', 'entry123', 50);

auditLogs.forEach((log) => {
  console.log(`${log.action} em ${log.entity} por ${log.actorId}`);
  console.log('Antes:', log.before);
  console.log('Depois:', log.after);
});
```

