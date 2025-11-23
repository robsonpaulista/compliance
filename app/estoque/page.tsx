'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { stockAPI } from '@/services/api';
import { StockMovement } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { NewStockMovementForm } from '@/components/modules/NewStockMovementForm';
import { MainLayout } from '@/components/layout/MainLayout';

export default function EstoquePage() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewMovementModal, setShowNewMovementModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadMovements();
    }
  }, [user]);

  const loadMovements = async () => {
    try {
      setLoading(true);
      const response = await stockAPI.listMovements({ limit: 100 });
      setMovements(response.movements);
    } catch (error) {
      console.error('Erro ao carregar movimentações:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type: StockMovement['type']) => {
    const labels: Record<StockMovement['type'], string> = {
      avaria: 'Avaria',
      vencimento: 'Vencimento',
      troca: 'Troca',
      devolucao: 'Devolução',
      bonificacao: 'Bonificação',
      ajuste: 'Ajuste',
      entrada: 'Entrada',
      saida: 'Saída',
      incorporacao: 'Incorporação',
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF7F50] mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div></div>
          <div className="space-x-2">
            <Button variant="outline">Inventário</Button>
            <Button onClick={() => setShowNewMovementModal(true)}>Nova Movimentação</Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Movimentações Recentes</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lote
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantidade (kg)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Motivo
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {movements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(movement.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={movement.qtyKg > 0 ? 'success' : 'danger'}>
                          {getTypeLabel(movement.type)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {movement.lot || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <span className={movement.qtyKg > 0 ? 'text-green-600' : 'text-red-600'}>
                          {movement.qtyKg > 0 ? '+' : ''}{movement.qtyKg.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {movement.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal Nova Movimentação */}
      <Modal
        isOpen={showNewMovementModal}
        onClose={() => setShowNewMovementModal(false)}
        title="Nova Movimentação de Estoque"
        size="md"
      >
        <NewStockMovementForm
          onSuccess={() => {
            setShowNewMovementModal(false);
            loadMovements();
          }}
          onCancel={() => setShowNewMovementModal(false)}
        />
      </Modal>
    </MainLayout>
  );
}

