import { adminDb } from '@/lib/firebase/admin';
import { Entry, Batch, Alert, AlertSeverity } from '@/types';
import { Product } from '@/types';

export async function checkEntryAnomalies(
  entryId: string,
  entry: Omit<Entry, 'id'>,
  product: Product | undefined
): Promise<void> {
  if (!product) return;

  const threshold = product.tolerances?.entradaPct || 5;
  const absDiff = Math.abs(entry.diffPct);

  if (absDiff > threshold) {
    const severity: AlertSeverity = absDiff > threshold * 2 ? 'critical' : 'warning';
    
    await adminDb.collection('alerts').add({
      type: 'entrada_divergencia',
      entity: 'entry',
      entityId: entryId,
      productId: entry.productId,
      severity,
      message: `Divergência de ${entry.diffPct.toFixed(2)}% na entrada ${entry.nfNumber} (tolerância: ${threshold}%)`,
      resolved: false,
      createdAt: new Date(),
    });
  }
}

export async function checkYieldAnomalies(
  batchId: string,
  batch: Omit<Batch, 'id'>,
  product: Product | undefined
): Promise<void> {
  if (!product) return;

  const yieldRange = product.tolerances?.rendimentoPct || { min: 80, max: 100 };
  const isOutOfRange = batch.yieldPct < yieldRange.min || batch.yieldPct > yieldRange.max;

  if (isOutOfRange) {
    const severity: AlertSeverity = 
      batch.yieldPct < yieldRange.min * 0.8 || batch.yieldPct > yieldRange.max * 1.2 
        ? 'critical' 
        : 'warning';

    await adminDb.collection('alerts').add({
      type: 'rendimento_fora_faixa',
      entity: 'batch',
      entityId: batchId,
      productId: batch.productId,
      severity,
      message: `Rendimento de ${batch.yieldPct.toFixed(2)}% fora da faixa aceitável (${yieldRange.min}% - ${yieldRange.max}%)`,
      resolved: false,
      createdAt: new Date(),
    });
  }
}

export async function checkLossAnomalies(
  batchId: string,
  totalLossesKg: number,
  inputQtyKg: number,
  product: Product | undefined
): Promise<void> {
  if (!product) return;

  const maxLossPct = product.tolerances?.perdasPct || 5;
  const lossPct = (totalLossesKg / inputQtyKg) * 100;

  if (lossPct > maxLossPct) {
    const severity: AlertSeverity = lossPct > maxLossPct * 1.5 ? 'critical' : 'warning';

    await adminDb.collection('alerts').add({
      type: 'perda_excedida',
      entity: 'batch',
      entityId: batchId,
      severity,
      message: `Perdas de ${lossPct.toFixed(2)}% excedem o limite de ${maxLossPct}%`,
      resolved: false,
      createdAt: new Date(),
    });
  }
}

