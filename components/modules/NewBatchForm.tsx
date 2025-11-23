'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { batchesAPI } from '@/services/api';

interface NewBatchFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

interface EntryInput {
  entryId: string;
  qtyKg: string;
}

export function NewBatchForm({ onSuccess, onCancel }: NewBatchFormProps) {
  const [formData, setFormData] = useState({
    productId: '',
    entries: [{ entryId: '', qtyKg: '' }] as EntryInput[],
    notes: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const validEntries = formData.entries.filter(
        entry => entry.entryId.trim() !== '' && entry.qtyKg.trim() !== ''
      );
      
      if (validEntries.length === 0) {
        setError('Adicione pelo menos uma entrada com quantidade');
        setIsLoading(false);
        return;
      }

      // Valida se todas as quantidades são positivas
      const invalidQty = validEntries.find(entry => parseFloat(entry.qtyKg) <= 0);
      if (invalidQty) {
        setError('Todas as quantidades devem ser maiores que zero');
        setIsLoading(false);
        return;
      }

      await batchesAPI.create({
        productId: formData.productId,
        inputEntryIds: validEntries.map(entry => entry.entryId),
        notes: formData.notes || undefined,
      });

      onSuccess();
    } catch (err) {
      setError('Erro ao criar lote. Verifique os dados e tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const addEntryField = () => {
    setFormData({
      ...formData,
      entries: [...formData.entries, { entryId: '', qtyKg: '' }],
    });
  };

  const removeEntryField = (index: number) => {
    if (formData.entries.length > 1) {
      setFormData({
        ...formData,
        entries: formData.entries.filter((_, i) => i !== index),
      });
    }
  };

  const updateEntry = (index: number, field: 'entryId' | 'qtyKg', value: string) => {
    const newEntries = [...formData.entries];
    newEntries[index] = { ...newEntries[index], [field]: value };
    setFormData({ ...formData, entries: newEntries });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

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
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Entradas de Insumo *
        </label>
        <div className="space-y-3">
          {formData.entries.map((entry, index) => (
            <div key={index} className="flex gap-2 items-start">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">ID da Entrada</label>
                  <input
                    type="text"
                    value={entry.entryId}
                    onChange={(e) => updateEntry(index, 'entryId', e.target.value)}
                    placeholder="ID da entrada"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Quantidade (kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={entry.qtyKg}
                    onChange={(e) => updateEntry(index, 'qtyKg', e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
                  />
                </div>
              </div>
              {formData.entries.length > 1 && (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => removeEntryField(index)}
                  className="mt-6"
                >
                  Remover
                </Button>
              )}
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addEntryField}
          className="mt-3"
        >
          + Adicionar Entrada
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Observações
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Criar Lote
        </Button>
      </div>
    </form>
  );
}

