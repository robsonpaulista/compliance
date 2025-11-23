import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { createAuditLog } from '@/lib/audit/audit';
import { z } from 'zod';

const createBatchSchema = z.object({
  productId: z.string(),
  inputEntryIds: z.array(z.string()).min(1),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'production', 'create');

    const body = await request.json();
    const validated = createBatchSchema.parse(body);

    // Busca entradas para calcular insumo total
    const entries = await Promise.all(
      validated.inputEntryIds.map((id) => adminDb.collection('entries').doc(id).get())
    );

    const totalInputKg = entries.reduce((sum, doc) => {
      if (doc.exists) {
        return sum + (doc.data()?.scaleWeightKg || 0);
      }
      return sum;
    }, 0);

    const batchData = {
      productId: validated.productId,
      inputEntryIds: validated.inputEntryIds,
      startedAt: new Date(),
      outputQtyKg: 0,
      yieldPct: 0,
      lossesTotalKg: 0,
      notes: validated.notes,
      createdBy: user.uid,
      createdAt: new Date(),
    };

    const batchRef = await adminDb.collection('batches').add(batchData);

    await createAuditLog({
      action: 'create',
      entity: 'batch',
      entityId: batchRef.id,
      before: {},
      after: batchData,
      actorId: user.uid,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({ id: batchRef.id, ...batchData }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar lote:', error);
    return NextResponse.json({ error: 'Erro ao criar lote' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const limit = parseInt(searchParams.get('limit') || '50');

    let query = adminDb.collection('batches').orderBy('createdAt', 'desc').limit(limit);

    if (productId) {
      query = query.where('productId', '==', productId) as typeof query;
    }

    const snapshot = await query.get();
    const batches = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      startedAt: doc.data().startedAt?.toDate(),
      endedAt: doc.data().endedAt?.toDate(),
      createdAt: doc.data().createdAt?.toDate(),
    }));

    return NextResponse.json({ batches });
  } catch (error) {
    console.error('Erro ao listar lotes:', error);
    return NextResponse.json({ error: 'Erro ao listar lotes' }, { status: 500 });
  }
}

