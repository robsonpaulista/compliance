import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { createAuditLog } from '@/lib/audit/audit';
import { StockMovement, StockMovementType } from '@/types';
import { z } from 'zod';

const createMovementSchema = z.object({
  productId: z.string(),
  lot: z.string().optional(),
  type: z.enum(['avaria', 'vencimento', 'troca', 'devolucao', 'bonificacao', 'ajuste', 'entrada', 'saida', 'incorporacao']),
  qtyKg: z.number(),
  reason: z.string(),
  relatedDocId: z.string().optional(),
  meta: z.record(z.unknown()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'stock', 'move');

    const body = await request.json();
    const validated = createMovementSchema.parse(body);

    const movementData: Omit<StockMovement, 'id'> = {
      productId: validated.productId,
      lot: validated.lot,
      type: validated.type as StockMovementType,
      qtyKg: validated.qtyKg,
      reason: validated.reason,
      relatedDocId: validated.relatedDocId,
      createdBy: user.uid,
      createdAt: new Date(),
      meta: validated.meta,
    };

    const movementRef = await adminDb.collection('stockMovements').add(movementData);

    await createAuditLog({
      action: 'create',
      entity: 'stockMovement',
      entityId: movementRef.id,
      before: {},
      after: movementData,
      actorId: user.uid,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({ id: movementRef.id, ...movementData }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar movimentação:', error);
    return NextResponse.json({ error: 'Erro ao criar movimentação' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const type = searchParams.get('type') as StockMovementType | null;
    const limit = parseInt(searchParams.get('limit') || '100');

    let query = adminDb.collection('stockMovements').orderBy('createdAt', 'desc').limit(limit);

    if (productId) {
      query = query.where('productId', '==', productId) as typeof query;
    }
    if (type) {
      query = query.where('type', '==', type) as typeof query;
    }

    const snapshot = await query.get();
    const movements = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    }));

    return NextResponse.json({ movements });
  } catch (error) {
    console.error('Erro ao listar movimentações:', error);
    return NextResponse.json({ error: 'Erro ao listar movimentações' }, { status: 500 });
  }
}

