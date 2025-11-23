import { auth } from '@/lib/firebase/client';
import { Entry, Batch, StockMovement, Alert, AuditLog } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

async function getAuthToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Usuário não autenticado');
  }
  return user.getIdToken();
}

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();
  
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
    throw new Error(error.error || `Erro ${response.status}`);
  }

  return response.json();
}

// Entradas
export const entriesAPI = {
  create: (data: Omit<Entry, 'id' | 'createdAt' | 'createdBy'>) =>
    fetchAPI<{ id: string } & Entry>('/entries', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  list: (params?: { productId?: string; status?: string; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.productId) searchParams.set('productId', params.productId);
    if (params?.status) searchParams.set('status', params.status);
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    return fetchAPI<{ entries: Entry[] }>(`/entries?${searchParams.toString()}`);
  },

  inspect: (id: string, data: { visualInspection: { ok: boolean; note?: string }; status: string }) =>
    fetchAPI<{ success: boolean }>(`/entries/${id}/inspect`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

// Produção
export const batchesAPI = {
  create: (data: { productId: string; inputEntryIds: string[]; notes?: string }) =>
    fetchAPI<{ id: string } & Batch>('/batches', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  list: (params?: { productId?: string; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.productId) searchParams.set('productId', params.productId);
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    return fetchAPI<{ batches: Batch[] }>(`/batches?${searchParams.toString()}`);
  },

  registerLoss: (id: string, data: {
    productId: string;
    step: string;
    reason: string;
    qtyKg: number;
    photo: { base64?: string; storagePath?: string };
  }) =>
    fetchAPI<{ id: string }>(`/batches/${id}/losses`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  finish: (id: string, data: { outputQtyKg: number }) =>
    fetchAPI<{ success: boolean; yieldPct: number }>(`/batches/${id}/finish`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

// Estoque
export const stockAPI = {
  createMovement: (data: Omit<StockMovement, 'id' | 'createdAt' | 'createdBy'>) =>
    fetchAPI<{ id: string } & StockMovement>('/stock-movements', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  listMovements: (params?: { productId?: string; type?: string; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.productId) searchParams.set('productId', params.productId);
    if (params?.type) searchParams.set('type', params.type);
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    return fetchAPI<{ movements: StockMovement[] }>(`/stock-movements?${searchParams.toString()}`);
  },
};

// Alertas
export const alertsAPI = {
  list: (params?: { resolved?: boolean; severity?: string; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.resolved !== undefined) searchParams.set('resolved', params.resolved.toString());
    if (params?.severity) searchParams.set('severity', params.severity);
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    return fetchAPI<{ alerts: Alert[] }>(`/alerts?${searchParams.toString()}`);
  },
};

// Saldo Diário
export const dailyBalanceAPI = {
  get: (date?: string, location?: string) => {
    const searchParams = new URLSearchParams();
    if (date) searchParams.set('date', date);
    if (location) searchParams.set('location', location);
    
    return fetchAPI<{ balance: unknown }>(`/daily-balances?${searchParams.toString()}`);
  },
};

// Dashboard
export const dashboardAPI = {
  getStats: (days = 30) => {
    return fetchAPI<{
      kpis: {
        entriesToday: number;
        activeBatches: number;
        lossesTodayKg: number;
        pendingAlerts: number;
      };
      charts: {
        yield: Array<{ date: string; yield: number; batchId: string }>;
        losses: Array<{ date: string; lossesKg: number; lossesPct: number; batchId: string }>;
        divergence: Array<{ date: string; diffPct: number; nfNumber: string }>;
        stockBalance: Array<{ date: string; opening: number; closing: number; in: number; out: number }>;
        inventories: Array<{ date: string; totalInventories: number; totalAdjustments: number; totalDiffKg: number; avgDiffPct: number }>;
        movements: Array<{ date: string; avarias: number; bonificacoes: number; trocas: number; devolucoes: number }>;
      };
    }>(`/dashboard/stats?days=${days}`);
  },
};

// Audit
export const auditAPI = {
  getLogs: (params?: {
    entity?: string;
    entityId?: string;
    action?: string;
    actorId?: string;
    days?: number;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.entity) searchParams.set('entity', params.entity);
    if (params?.entityId) searchParams.set('entityId', params.entityId);
    if (params?.action) searchParams.set('action', params.action);
    if (params?.actorId) searchParams.set('actorId', params.actorId);
    if (params?.days) searchParams.set('days', params.days.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    return fetchAPI<{
      logs: Array<AuditLog & {
        actor?: { displayName: string; email: string };
        approver?: { displayName: string; email: string } | null;
      }>;
    }>(`/audit?${searchParams.toString()}`);
  },

  getEntityTrail: (entity: string, entityId: string, limit = 50) => {
    return fetchAPI<{ logs: AuditLog[] }>(`/audit/${entity}/${entityId}?limit=${limit}`);
  },
};

