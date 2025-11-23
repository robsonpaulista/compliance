import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { createAuditLog } from '@/lib/audit/audit';
import { checkLossAnomalies } from '@/lib/anomalies/detection';
import { z } from 'zod';

const createLossSchema = z.object({
  productId: z.string(),
  step: z.string(),
  reason: z.string(),
  qtyKg: z.number().positive(),
  photo: z.object({
    base64: z.string().optional(),
    storagePath: z.string().optional(),
  }),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'production', 'registerLoss');

    const body = await request.json();
    const validated = createLossSchema.parse(body);

    // Validação: foto obrigatória
    if (!validated.photo.base64 && !validated.photo.storagePath) {
      return NextResponse.json({ error: 'Foto da perda é obrigatória' }, { status: 400 });
    }

    const batchRef = adminDb.collection('batches').doc(params.id);
    const batchDoc = await batchRef.get();

    if (!batchDoc.exists) {
      return NextResponse.json({ error: 'Lote não encontrado' }, { status: 404 });
    }

    const batch = batchDoc.data();
    const newLossesTotal = (batch?.lossesTotalKg || 0) + validated.qtyKg;

    // Cria registro de perda
    const lossData = {
      batchId: params.id,
      productId: validated.productId,
      step: validated.step,
      reason: validated.reason,
      qtyKg: validated.qtyKg,
      photo: validated.photo,
      createdBy: user.uid,
      createdAt: new Date(),
    };

    const lossRef = await adminDb.collection('batchLosses').add(lossData);

    // Atualiza total de perdas do lote
    await batchRef.update({ lossesTotalKg: newLossesTotal });

    // Busca produto para verificar anomalias
    const productDoc = await adminDb.collection('products').doc(validated.productId).get();
    const product = productDoc.exists ? (productDoc.data() as import('@/types').Product) : undefined;

    // Calcula insumo total do lote
    const entries = await Promise.all(
      (batch?.inputEntryIds || []).map((id: string) => adminDb.collection('entries').doc(id).get())
    );
    const totalInputKg = entries.reduce((sum: number, doc) => {
      if (doc.exists) {
        return sum + (doc.data()?.scaleWeightKg || 0);
      }
      return sum;
    }, 0);

    // Verifica anomalias
    await checkLossAnomalies(params.id, newLossesTotal, totalInputKg, product);

    await createAuditLog({
      action: 'create',
      entity: 'batchLoss',
      entityId: lossRef.id,
      before: {},
      after: lossData,
      actorId: user.uid,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({ id: lossRef.id, ...lossData }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao registrar perda:', error);
    return NextResponse.json({ error: 'Erro ao registrar perda' }, { status: 500 });
  }
}

