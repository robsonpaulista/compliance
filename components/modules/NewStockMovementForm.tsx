'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { stockAPI } from '@/services/api';
import { StockMovementType } from '@/types';

interface NewStockMovementFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function NewStockMovementForm({ onSuccess, onCancel }: NewStockMovementFormProps) {
  const [formData, setFormData] = useState({
    productId: '',
    lot: '',
    type: 'avaria' as StockMovementType,
    qtyKg: '',
    reason: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const movementTypes: Array<{ value: StockMovementType; label: string; isNegative: boolean }> = [
    { value: 'avaria', label: 'Avaria', isNegative: true },
    { value: 'vencimento', label: 'Vencimento', isNegative: true },
    { value: 'troca', label: 'Troca', isNegative: true },
    { value: 'devolucao', label: 'Devolução', isNegative: true },
    { value: 'bonificacao', label: 'Bonificação', isNegative: false },
    { value: 'ajuste', label: 'Ajuste', isNegative: false },
    { value: 'entrada', label: 'Entrada', isNegative: false },
    { value: 'saida', label: 'Saída', isNegative: true },
  ];

  const selectedType = movementTypes.find(t => t.value === formData.type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const qty = parseFloat(formData.qtyKg);
      const finalQty = selectedType?.isNegative ? -Math.abs(qty) : Math.abs(qty);

      await stockAPI.createMovement({
        productId: formData.productId,
        lot: formData.lot || undefined,
        type: formData.type,
        qtyKg: finalQty,
        reason: formData.reason,
      });

      onSuccess();
    } catch (err) {
      setError('Erro ao criar movimentação. Verifique os dados e tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Produto ID *
          </label>
          <input
            type="text"
            value={formData.productId}
            onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
            required
            placeholder="ID do produto"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lote
          </label>
          <input
            type="text"
            value={formData.lot}
            onChange={(e) => setFormData({ ...formData, lot: e.target.value })}
            placeholder="Número do lote (opcional)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tipo de Movimentação *
        </label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as StockMovementType })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {movementTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Quantidade (kg) *
        </label>
        <input
          type="number"
          step="0.01"
          value={formData.qtyKg}
          onChange={(e) => setFormData({ ...formData, qtyKg: e.target.value })}
          required
          min="0"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {selectedType && (
          <p className="mt-1 text-xs text-gray-500">
            {selectedType.isNegative 
              ? 'Esta movimentação será registrada como saída (negativa)'
              : 'Esta movimentação será registrada como entrada (positiva)'}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Motivo *
        </label>
        <textarea
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          required
          rows={3}
          placeholder="Descreva o motivo da movimentação"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Criar Movimentação
        </Button>
      </div>
    </form>
  );
}

