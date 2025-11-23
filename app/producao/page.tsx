'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { batchesAPI } from '@/services/api';
import { Batch } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { NewBatchForm } from '@/components/modules/NewBatchForm';
import { MainLayout } from '@/components/layout/MainLayout';

export default function ProducaoPage() {
  const { user } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewBatchModal, setShowNewBatchModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  useEffect(() => {
    if (user) {
      loadBatches();
    }
  }, [user]);

  const loadBatches = async () => {
    try {
      setLoading(true);
      const response = await batchesAPI.list({ limit: 50 });
      setBatches(response.batches);
    } catch (error) {
      console.error('Erro ao carregar lotes:', error);
    } finally {
      setLoading(false);
    }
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
          <Button onClick={() => setShowNewBatchModal(true)}>Novo Lote</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch) => (
            <Card key={batch.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-base">Lote {batch.id.slice(0, 8)}</CardTitle>
                  {batch.endedAt ? (
                    <Badge variant="success">Finalizado</Badge>
                  ) : (
                    <Badge variant="warning">Em Produção</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Rendimento:</span>
                    <span className="font-medium">{batch.yieldPct.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Produzido:</span>
                    <span className="font-medium">{batch.outputQtyKg.toFixed(2)} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Perdas:</span>
                    <span className="font-medium text-red-600">{batch.lossesTotalKg.toFixed(2)} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Iniciado:</span>
                    <span className="font-medium">
                      {new Date(batch.startedAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
                <div className="mt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => setSelectedBatch(batch)}
                  >
                    Ver Detalhes
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Modal Novo Lote */}
      <Modal
        isOpen={showNewBatchModal}
        onClose={() => setShowNewBatchModal(false)}
        title="Novo Lote de Produção"
        size="md"
      >
        <NewBatchForm
          onSuccess={() => {
            setShowNewBatchModal(false);
            loadBatches();
          }}
          onCancel={() => setShowNewBatchModal(false)}
        />
      </Modal>

      {/* Modal Detalhes do Lote */}
      {selectedBatch && (
        <Modal
          isOpen={!!selectedBatch}
          onClose={() => setSelectedBatch(null)}
          title={`Lote ${selectedBatch.id.slice(0, 8)}`}
          size="md"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <div className="mt-1">
                  {selectedBatch.endedAt ? (
                    <Badge variant="success">Finalizado</Badge>
                  ) : (
                    <Badge variant="warning">Em Produção</Badge>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Rendimento</p>
                <p className="text-base text-gray-900">{selectedBatch.yieldPct.toFixed(2)}%</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Produzido</p>
                <p className="text-base text-gray-900">{selectedBatch.outputQtyKg.toFixed(2)} kg</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Perdas</p>
                <p className="text-base text-red-600">{selectedBatch.lossesTotalKg.toFixed(2)} kg</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Iniciado</p>
                <p className="text-base text-gray-900">
                  {new Date(selectedBatch.startedAt).toLocaleDateString('pt-BR')}
                </p>
              </div>
              {selectedBatch.endedAt && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Finalizado</p>
                  <p className="text-base text-gray-900">
                    {new Date(selectedBatch.endedAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              )}
            </div>
            {selectedBatch.notes && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium text-gray-500 mb-2">Observações</p>
                <p className="text-base text-gray-900">{selectedBatch.notes}</p>
              </div>
            )}
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setSelectedBatch(null)}>
                Fechar
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </MainLayout>
  );
}

