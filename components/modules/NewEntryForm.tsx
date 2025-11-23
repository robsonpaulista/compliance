'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { entriesAPI } from '@/services/api';
import { compressImageToBase64 } from '@/lib/utils/image';

interface NewEntryFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function NewEntryForm({ onSuccess, onCancel }: NewEntryFormProps) {
  const [formData, setFormData] = useState({
    supplierId: '',
    nfNumber: '',
    nfDate: new Date().toISOString().split('T')[0],
    productId: '',
    lot: '',
    qtyNF: '',
    scaleWeightKg: '',
    visualInspection: {
      ok: true,
      note: '',
    },
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let photoBase64: string | undefined;
      
      if (photo) {
        photoBase64 = await compressImageToBase64(photo);
      }

      await entriesAPI.create({
        supplierId: formData.supplierId,
        nfNumber: formData.nfNumber,
        nfDate: formData.nfDate,
        productId: formData.productId,
        lot: formData.lot,
        qtyNF: parseFloat(formData.qtyNF),
        scaleWeightKg: parseFloat(formData.scaleWeightKg),
        visualInspection: formData.visualInspection,
        photos: photoBase64 ? [{ type: 'embalagem' as const, base64: photoBase64 }] : [],
      });

      onSuccess();
    } catch (err) {
      setError('Erro ao criar entrada. Verifique os dados e tente novamente.');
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
            Número da NF *
          </label>
          <input
            type="text"
            value={formData.nfNumber}
            onChange={(e) => setFormData({ ...formData, nfNumber: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data da NF *
          </label>
          <input
            type="date"
            value={formData.nfDate}
            onChange={(e) => setFormData({ ...formData, nfDate: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fornecedor ID *
          </label>
          <input
            type="text"
            value={formData.supplierId}
            onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
            required
            placeholder="ID do fornecedor"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>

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
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lote *
          </label>
          <input
            type="text"
            value={formData.lot}
            onChange={(e) => setFormData({ ...formData, lot: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quantidade NF *
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.qtyNF}
            onChange={(e) => setFormData({ ...formData, qtyNF: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Peso Balança (kg) *
        </label>
        <input
          type="number"
          step="0.01"
          value={formData.scaleWeightKg}
          onChange={(e) => setFormData({ ...formData, scaleWeightKg: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={formData.visualInspection.ok}
            onChange={(e) => setFormData({
              ...formData,
              visualInspection: { ...formData.visualInspection, ok: e.target.checked }
            })}
            className="rounded border-gray-300"
          />
          <span className="text-sm font-medium text-gray-700">Inspeção visual OK</span>
        </label>
      </div>

      {!formData.visualInspection.ok && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Observação
          </label>
          <textarea
            value={formData.visualInspection.note}
            onChange={(e) => setFormData({
              ...formData,
              visualInspection: { ...formData.visualInspection, note: e.target.value }
            })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF7F50]"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Foto (opcional)
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setPhoto(e.target.files?.[0] || null)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Criar Entrada
        </Button>
      </div>
    </form>
  );
}

