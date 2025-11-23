import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { calculateWeightFromNF, calculateEntryDiffPct } from '@/lib/utils/calculations';
import { createAuditLog } from '@/lib/audit/audit';
import { checkEntryAnomalies } from '@/lib/anomalies/detection';
import { Entry } from '@/types';
import { z } from 'zod';

const createEntrySchema = z.object({
  supplierId: z.string(),
  nfNumber: z.string(),
  nfDate: z.string(),
  productId: z.string(),
  lot: z.string(),
  qtyNF: z.number().positive(),
  scaleWeightKg: z.number().positive(),
  visualInspection: z.object({
    ok: z.boolean(),
    note: z.string().optional(),
  }),
  photos: z.array(z.object({
    type: z.enum(['lacre', 'embalagem', 'outro']),
    base64: z.string().optional(),
    storagePath: z.string().optional(),
  })).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'entries', 'create');

    const body = await request.json();
    const validated = createEntrySchema.parse(body);

    // Busca produto para obter conversão
    const productDoc = await adminDb.collection('products').doc(validated.productId).get();
    if (!productDoc.exists) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    const product = productDoc.data();
    const weightFromNFkg = calculateWeightFromNF(validated.qtyNF, product?.conversion || 1);
    const diffPct = calculateEntryDiffPct(validated.scaleWeightKg, weightFromNFkg);

    // Determina status inicial
    let status: Entry['status'] = 'pendente_conferencia';
    if (validated.visualInspection.ok && Math.abs(diffPct) <= (product?.tolerances?.entradaPct || 5)) {
      status = 'conferido';
    } else if (Math.abs(diffPct) > (product?.tolerances?.entradaPct || 5)) {
      status = 'divergencia';
    }

    const entryData: Omit<Entry, 'id'> = {
      supplierId: validated.supplierId,
      nfNumber: validated.nfNumber,
      nfDate: new Date(validated.nfDate),
      productId: validated.productId,
      lot: validated.lot,
      qtyNF: validated.qtyNF,
      weightFromNFkg,
      scaleWeightKg: validated.scaleWeightKg,
      diffPct,
      visualInspection: validated.visualInspection,
      photos: validated.photos || [],
      status,
      createdBy: user.uid,
      createdAt: new Date(),
    };

    const entryRef = await adminDb.collection('entries').add(entryData);
    
    // Cria log de auditoria
    await createAuditLog({
      action: 'create',
      entity: 'entry',
      entityId: entryRef.id,
      before: {},
      after: entryData,
      actorId: user.uid,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    });

    // Verifica anomalias
    await checkEntryAnomalies(entryRef.id, entryData, product);

    return NextResponse.json({ id: entryRef.id, ...entryData }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao criar entrada:', error);
    return NextResponse.json({ error: 'Erro ao criar entrada' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');

    let query = adminDb.collection('entries').orderBy('createdAt', 'desc').limit(limit);

    if (productId) {
      query = query.where('productId', '==', productId) as typeof query;
    }
    if (status) {
      query = query.where('status', '==', status) as typeof query;
    }

    const snapshot = await query.get();
    const entries = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      nfDate: doc.data().nfDate?.toDate(),
      createdAt: doc.data().createdAt?.toDate(),
      approvedAt: doc.data().approvedAt?.toDate(),
    }));

    return NextResponse.json({ entries });
  } catch (error) {
    console.error('Erro ao listar entradas:', error);
    return NextResponse.json({ error: 'Erro ao listar entradas' }, { status: 500 });
  }
}

