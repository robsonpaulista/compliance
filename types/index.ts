// User & Auth Types
export type UserRole = 
  | 'admin'
  | 'auditor'
  | 'gestor'
  | 'qualidade'
  | 'estoque'
  | 'fiscal'
  | 'producao'
  | 'lider_producao'
  | 'recebimento'
  | 'operador_recebimento';

export interface User {
  id: string;
  displayName: string;
  email: string;
  roles: UserRole[];
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  claims?: Record<string, unknown>;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  sku: string;
  unit: 'kg' | 'un' | 'l';
  conversion: number; // Fator de conversão NF → kg
  tolerances: {
    entradaPct: number; // Tolerância de divergência em %
    rendimentoPct: { min: number; max: number }; // Faixa de rendimento aceitável
    perdasPct: number; // % máximo de perdas aceitável
  };
  shelfLifeDays?: number; // Prazo de validade em dias
  createdAt: Date;
  updatedAt: Date;
}

// Supplier Types
export interface Supplier {
  id: string;
  name: string;
  cnpj: string;
  contacts: Array<{
    name: string;
    email?: string;
    phone?: string;
  }>;
  status: 'active' | 'inactive';
  createdAt: Date;
}

// Entry Types
export type EntryStatus = 'pendente_conferencia' | 'conferido' | 'divergencia' | 'rejeitado';

export interface Entry {
  id: string;
  supplierId: string;
  nfNumber: string;
  nfDate: Date;
  productId: string;
  lot: string;
  qtyNF: number; // Quantidade na NF
  weightFromNFkg: number; // Peso convertido da NF (qtyNF × conversion)
  scaleWeightKg: number; // Peso da balança
  diffPct: number; // Diferença percentual
  visualInspection: {
    ok: boolean;
    note?: string;
  };
  photos: Array<{
    type: 'lacre' | 'embalagem' | 'outro';
    base64?: string;
    storagePath?: string;
  }>;
  status: EntryStatus;
  createdBy: string;
  createdAt: Date;
  approvedBy?: string;
  approvedAt?: Date;
}

// Batch Types
export interface Batch {
  id: string;
  productId: string;
  inputEntryIds: string[]; // IDs das entradas que compõem o lote
  startedAt: Date;
  endedAt?: Date;
  outputQtyKg: number; // Quantidade produzida
  yieldPct: number; // Rendimento %
  lossesTotalKg: number; // Total de perdas
  notes?: string;
  createdBy: string;
  createdAt: Date;
}

// Loss Types
export interface BatchLoss {
  id: string;
  batchId: string;
  productId: string;
  step: string; // Etapa da produção
  reason: string; // Motivo da perda (catálogo)
  qtyKg: number;
  photo: {
    base64?: string;
    storagePath?: string;
  };
  createdBy: string;
  createdAt: Date;
}

// Subproduct Types
export interface Subproduct {
  id: string;
  batchId: string;
  productId: string;
  type: 'refugo' | 'subproduto';
  qtyKg: number;
  note?: string;
  createdAt: Date;
}

// Production Delivery Types
export interface ProductionDelivery {
  id: string;
  batchId: string;
  productId: string;
  qtyKg: number;
  deliveredAt: Date;
  deliveredBy: string;
}

// Stock Incorporation Types
export interface StockIncorporation {
  id: string;
  deliveryId: string;
  productId: string;
  qtyKg: number;
  visualInspection: {
    ok: boolean;
    note?: string;
  };
  incorporatedAt: Date;
  responsibleId: string;
}

// Stock Movement Types
export type StockMovementType = 
  | 'avaria'
  | 'vencimento'
  | 'troca'
  | 'devolucao'
  | 'bonificacao'
  | 'ajuste'
  | 'entrada'
  | 'saida'
  | 'incorporacao';

export interface StockMovement {
  id: string;
  productId: string;
  lot?: string;
  type: StockMovementType;
  qtyKg: number; // Positivo para entrada, negativo para saída
  reason: string;
  relatedDocId?: string; // ID do documento relacionado (entry, batch, etc.)
  createdBy: string;
  createdAt: Date;
  meta?: Record<string, unknown>;
}

// Inventory Types
export type InventoryStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

export interface Inventory {
  id: string;
  date: Date;
  location: string;
  responsibleId: string;
  items: Array<{
    productId: string;
    lot?: string;
    countedQtyKg: number;
    systemQtyKg: number;
    diffKg: number;
    justification?: string;
  }>;
  status: InventoryStatus;
  submittedAt?: Date;
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
}

// Daily Balance Types
export interface DailyBalance {
  id: string; // YYYY-MM-DD
  date: string; // YYYY-MM-DD
  location: string;
  items: Array<{
    productId: string;
    lot?: string;
    openingQtyKg: number;
    inQtyKg: number;
    outQtyKg: number;
    closingQtyKg: number;
  }>;
  generatedAt: Date;
}

// Threshold Types
export interface Threshold {
  id: string;
  productId: string | null; // null = global
  refs: {
    entradaPct: number;
    maxLossPct: number;
    yieldRange: { min: number; max: number };
    coverDays?: { min: number; max: number };
  };
  createdBy: string;
  updatedAt: Date;
}

// Alert Types
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Alert {
  id: string;
  type: 'entrada_divergencia' | 'rendimento_fora_faixa' | 'perda_excedida' | 'vencimento_proximo' | 'saldo_anormal';
  entity: string; // 'entry' | 'batch' | 'stock' | 'product'
  entityId: string;
  productId?: string;
  severity: AlertSeverity;
  message: string;
  resolved: boolean;
  assignedTo?: string;
  resolvedBy?: string;
  resolvedAt?: Date;
  createdAt: Date;
}

// Audit Log Types
export type AuditAction = 
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'reject'
  | 'inspect'
  | 'incorporate'
  | 'move';

export interface AuditLog {
  id: string;
  action: AuditAction;
  entity: string;
  entityId: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  actorId: string;
  ip?: string;
  userAgent?: string;
  timestamp: Date;
  approvedBy?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
}

