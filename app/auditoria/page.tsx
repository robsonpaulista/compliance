'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AuditLogItem } from '@/components/audit/AuditLogItem';
import { auditAPI } from '@/services/api';
import { AuditLog } from '@/types';
import { Search, Filter } from 'lucide-react';

interface AuditLogWithUser extends AuditLog {
  actor?: { displayName: string; email: string };
  approver?: { displayName: string; email: string } | null;
}

export default function AuditoriaPage() {
  const [logs, setLogs] = useState<AuditLogWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    entity: '',
    entityId: '',
    action: '',
    actorId: '',
    days: '30',
  });

  useEffect(() => {
    loadAuditLogs();
  }, [filters]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await auditAPI.getLogs({
        entity: filters.entity || undefined,
        entityId: filters.entityId || undefined,
        action: filters.action || undefined,
        actorId: filters.actorId || undefined,
        days: parseInt(filters.days),
        limit: 100,
      });
      setLogs(response.logs || []);
    } catch (error) {
      console.error('Erro ao carregar trilha de auditoria:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      entity: '',
      entityId: '',
      action: '',
      actorId: '',
      days: '30',
    });
  };

  const entityOptions = [
    { value: '', label: 'Todas' },
    { value: 'entry', label: 'Entrada' },
    { value: 'batch', label: 'Lote' },
    { value: 'batchLoss', label: 'Perda' },
    { value: 'stockMovement', label: 'Movimentação' },
    { value: 'stockIncorporation', label: 'Incorporação' },
    { value: 'inventory', label: 'Inventário' },
  ];

  const actionOptions: Array<{ value: string; label: string }> = [
    { value: '', label: 'Todas' },
    { value: 'create', label: 'Criar' },
    { value: 'update', label: 'Atualizar' },
    { value: 'delete', label: 'Excluir' },
    { value: 'approve', label: 'Aprovar' },
    { value: 'reject', label: 'Rejeitar' },
    { value: 'inspect', label: 'Inspecionar' },
    { value: 'incorporate', label: 'Incorporar' },
    { value: 'move', label: 'Mover' },
  ];

  return (
    <MainLayout>
      <div className="w-full">
        {/* Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtros
              </CardTitle>
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpar
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Entidade
                </label>
                <select
                  value={filters.entity}
                  onChange={(e) => handleFilterChange('entity', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50] text-sm"
                >
                  {entityOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ação
                </label>
                <select
                  value={filters.action}
                  onChange={(e) => handleFilterChange('action', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50] text-sm"
                >
                  {actionOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID da Entidade
                </label>
                <input
                  type="text"
                  value={filters.entityId}
                  onChange={(e) => handleFilterChange('entityId', e.target.value)}
                  placeholder="Buscar por ID"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ID do Usuário
                </label>
                <input
                  type="text"
                  value={filters.actorId}
                  onChange={(e) => handleFilterChange('actorId', e.target.value)}
                  placeholder="Buscar por usuário"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Período (dias)
                </label>
                <select
                  value={filters.days}
                  onChange={(e) => handleFilterChange('days', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50] text-sm"
                >
                  <option value="7">Últimos 7 dias</option>
                  <option value="30">Últimos 30 dias</option>
                  <option value="60">Últimos 60 dias</option>
                  <option value="90">Últimos 90 dias</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Logs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Trilha de Auditoria
              </CardTitle>
              <div className="text-sm text-gray-600">
                {logs.length} {logs.length === 1 ? 'registro encontrado' : 'registros encontrados'}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF7F50]"></div>
                <span className="ml-3 text-gray-600">Carregando logs...</span>
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Nenhum log de auditoria encontrado</p>
                <p className="text-sm text-gray-500 mt-2">
                  Tente ajustar os filtros ou verifique se há dados no período selecionado
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {logs.map((log) => (
                  <AuditLogItem key={log.id} log={log} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
