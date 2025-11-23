'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { entriesAPI } from '@/services/api';
import { Entry } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { NewEntryForm } from '@/components/modules/NewEntryForm';
import { MainLayout } from '@/components/layout/MainLayout';

export default function EntradasPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);

  useEffect(() => {
    if (user) {
      loadEntries();
    }
  }, [user]);

  const loadEntries = async () => {
    try {
      setLoading(true);
      const response = await entriesAPI.list({ limit: 50 });
      setEntries(response.entries);
    } catch (error) {
      console.error('Erro ao carregar entradas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: Entry['status']) => {
    const variants = {
      pendente_conferencia: 'warning',
      conferido: 'success',
      divergencia: 'danger',
      rejeitado: 'danger',
    } as const;

    const labels = {
      pendente_conferencia: 'Pendente',
      conferido: 'Conferido',
      divergencia: 'Divergência',
      rejeitado: 'Rejeitado',
    };

    return (
      <Badge variant={variants[status] || 'default'}>
        {labels[status]}
      </Badge>
    );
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
          <Button onClick={() => setShowNewEntryModal(true)}>Nova Entrada</Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      NF
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lote
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Peso Balança (kg)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Diferença (%)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {entry.nfNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(entry.nfDate).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {entry.lot}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {entry.scaleWeightKg.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={Math.abs(entry.diffPct) > 5 ? 'text-red-600 font-medium' : 'text-gray-600'}>
                          {entry.diffPct.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(entry.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedEntry(entry)}
                        >
                          Ver
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal Nova Entrada */}
      <Modal
        isOpen={showNewEntryModal}
        onClose={() => setShowNewEntryModal(false)}
        title="Nova Entrada de Insumo"
        size="lg"
      >
        <NewEntryForm
          onSuccess={() => {
            setShowNewEntryModal(false);
            loadEntries();
          }}
          onCancel={() => setShowNewEntryModal(false)}
        />
      </Modal>

      {/* Modal Detalhes da Entrada */}
      {selectedEntry && (
        <Modal
          isOpen={!!selectedEntry}
          onClose={() => setSelectedEntry(null)}
          title={`Entrada ${selectedEntry.nfNumber}`}
          size="md"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Número da NF</p>
                <p className="text-base text-gray-900">{selectedEntry.nfNumber}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Data</p>
                <p className="text-base text-gray-900">
                  {new Date(selectedEntry.nfDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Lote</p>
                <p className="text-base text-gray-900">{selectedEntry.lot}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <div className="mt-1">{getStatusBadge(selectedEntry.status)}</div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Peso Balança</p>
                <p className="text-base text-gray-900">{selectedEntry.scaleWeightKg.toFixed(2)} kg</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Diferença</p>
                <p className={`text-base ${Math.abs(selectedEntry.diffPct) > 5 ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                  {selectedEntry.diffPct.toFixed(2)}%
                </p>
              </div>
            </div>
            <div className="pt-4 border-t">
              <p className="text-sm font-medium text-gray-500 mb-2">Inspeção Visual</p>
              <p className="text-base text-gray-900">
                {selectedEntry.visualInspection.ok ? '✓ OK' : '✗ Irregular'}
              </p>
              {selectedEntry.visualInspection.note && (
                <p className="text-sm text-gray-600 mt-1">{selectedEntry.visualInspection.note}</p>
              )}
            </div>
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setSelectedEntry(null)}>
                Fechar
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </MainLayout>
  );
}

