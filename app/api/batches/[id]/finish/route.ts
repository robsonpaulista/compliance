import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { calculateYieldPct } from '@/lib/utils/calculations';
import { checkYieldAnomalies } from '@/lib/anomalies/detection';
import { createAuditLog } from '@/lib/audit/audit';
import { z } from 'zod';

const finishBatchSchema = z.object({
  outputQtyKg: z.number().positive(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'production', 'create');

    const body = await request.json();
    const validated = finishBatchSchema.parse(body);

    const batchRef = adminDb.collection('batches').doc(params.id);
    const batchDoc = await batchRef.get();

    if (!batchDoc.exists) {
      return NextResponse.json({ error: 'Lote não encontrado' }, { status: 404 });
    }

    const batch = batchDoc.data();
    const before = { ...batch };

    // Calcula insumo total
    const entries = await Promise.all(
      (batch?.inputEntryIds || []).map((id: string) => adminDb.collection('entries').doc(id).get())
    );
    const totalInputKg = entries.reduce((sum: number, doc) => {
      if (doc.exists) {
        return sum + (doc.data()?.scaleWeightKg || 0);
      }
      return sum;
    }, 0);

    const yieldPct = calculateYieldPct(validated.outputQtyKg, totalInputKg);

    const updateData = {
      outputQtyKg: validated.outputQtyKg,
      yieldPct,
      endedAt: new Date(),
    };

    await batchRef.update(updateData);

    // Busca produto para verificar anomalias
    const productDoc = await adminDb.collection('products').doc(batch?.productId).get();
    const product = productDoc.exists ? (productDoc.data() as import('@/types').Product) : undefined;

    await checkYieldAnomalies(params.id, { ...batch, ...updateData } as import('@/types').Batch, product);

    await createAuditLog({
      action: 'update',
      entity: 'batch',
      entityId: params.id,
      before,
      after: { ...batch, ...updateData },
      actorId: user.uid,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({ success: true, yieldPct });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao finalizar lote:', error);
    return NextResponse.json({ error: 'Erro ao finalizar lote' }, { status: 500 });
  }
}

