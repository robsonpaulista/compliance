import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { getAuditTrail } from '@/lib/audit/audit';

export async function GET(
  request: NextRequest,
  { params }: { params: { entity: string; id: string } }
) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'audit', 'view');

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const logs = await getAuditTrail(params.entity, params.id, limit);

    return NextResponse.json({ logs });
  } catch (error) {
    console.error('Erro ao buscar trilha de auditoria:', error);
    return NextResponse.json({ error: 'Erro ao buscar trilha de auditoria' }, { status: 500 });
  }
}

