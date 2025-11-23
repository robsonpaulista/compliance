'use client';

import { useState } from 'react';
import { AuditLog } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AuditLogDiff } from './AuditLogDiff';
import { ChevronDown, ChevronUp, User, Calendar, MapPin, Monitor } from 'lucide-react';
import { format } from 'date-fns';

interface AuditLogItemProps {
  log: AuditLog & {
    actor?: { displayName: string; email: string };
    approver?: { displayName: string; email: string } | null;
  };
}

const actionLabels: Record<string, string> = {
  create: 'Criar',
  update: 'Atualizar',
  delete: 'Excluir',
  approve: 'Aprovar',
  reject: 'Rejeitar',
  inspect: 'Inspecionar',
  incorporate: 'Incorporar',
  move: 'Mover',
};

const entityLabels: Record<string, string> = {
  entry: 'Entrada',
  batch: 'Lote',
  batchLoss: 'Perda',
  stockMovement: 'Movimentação',
  stockIncorporation: 'Incorporação',
  inventory: 'Inventário',
  product: 'Produto',
  supplier: 'Fornecedor',
};

export function AuditLogItem({ log }: AuditLogItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="border-l-4 border-l-[#FF7F50]">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="info">{actionLabels[log.action] || log.action}</Badge>
              <Badge variant="default">{entityLabels[log.entity] || log.entity}</Badge>
              {log.approvalStatus && (
                <Badge
                  variant={
                    log.approvalStatus === 'approved'
                      ? 'success'
                      : log.approvalStatus === 'rejected'
                      ? 'danger'
                      : 'warning'
                  }
                >
                  {log.approvalStatus === 'approved'
                    ? 'Aprovado'
                    : log.approvalStatus === 'rejected'
                    ? 'Rejeitado'
                    : 'Pendente'}
                </Badge>
              )}
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <User className="h-4 w-4" />
                <span>
                  <strong>{log.actor?.displayName || 'Usuário desconhecido'}</strong>
                  {log.actor?.email && ` (${log.actor.email})`}
                </span>
              </div>

              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>{format(log.timestamp, "dd/MM/yyyy 'às' HH:mm:ss")}</span>
              </div>

              {log.ip && (
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span className="font-mono text-xs">{log.ip}</span>
                </div>
              )}

              {log.userAgent && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Monitor className="h-4 w-4" />
                  <span className="text-xs truncate max-w-md">{log.userAgent}</span>
                </div>
              )}

              {log.approver && (
                <div className="flex items-center gap-2 text-green-600 mt-2">
                  <User className="h-4 w-4" />
                  <span>
                    Aprovado por: <strong>{log.approver.displayName}</strong>
                  </span>
                </div>
              )}

              <div className="mt-2 text-xs text-gray-500">
                ID da Entidade: <span className="font-mono">{log.entityId}</span>
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-1" />
                Ocultar
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-1" />
                Ver Detalhes
              </>
            )}
          </Button>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <AuditLogDiff before={log.before} after={log.after} />
          </div>
        )}
      </div>
    </Card>
  );
}

