import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { createAuditLog } from '@/lib/audit/audit';
import { z } from 'zod';

const inspectSchema = z.object({
  visualInspection: z.object({
    ok: z.boolean(),
    note: z.string().optional(),
  }),
  status: z.enum(['conferido', 'divergencia', 'rejeitado']),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'entries', 'inspect');

    const body = await request.json();
    const validated = inspectSchema.parse(body);

    const entryRef = adminDb.collection('entries').doc(params.id);
    const entryDoc = await entryRef.get();

    if (!entryDoc.exists) {
      return NextResponse.json({ error: 'Entrada não encontrada' }, { status: 404 });
    }

    const before = entryDoc.data();
    const updateData = {
      visualInspection: validated.visualInspection,
      status: validated.status,
      approvedBy: user.uid,
      approvedAt: new Date(),
    };

    await entryRef.update(updateData);

    // Log de auditoria
    await createAuditLog({
      action: 'inspect',
      entity: 'entry',
      entityId: params.id,
      before: before || {},
      after: { ...before, ...updateData },
      actorId: user.uid,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }
    console.error('Erro ao inspecionar entrada:', error);
    return NextResponse.json({ error: 'Erro ao inspecionar entrada' }, { status: 500 });
  }
}

