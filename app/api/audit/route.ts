import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { requirePermission } from '@/lib/auth/rbac';
import { adminDb } from '@/lib/firebase/admin';
import { startOfDay, endOfDay, subDays } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    requirePermission(user.roles, 'audit', 'view');

    const { searchParams } = new URL(request.url);
    const entity = searchParams.get('entity');
    const entityId = searchParams.get('entityId');
    const action = searchParams.get('action');
    const actorId = searchParams.get('actorId');
    const days = parseInt(searchParams.get('days') || '30');
    const limit = parseInt(searchParams.get('limit') || '100');

    const startDate = startOfDay(subDays(new Date(), days));
    const endDate = endOfDay(new Date());

    let query = adminDb
      .collection('auditLogs')
      .where('timestamp', '>=', startDate)
      .where('timestamp', '<=', endDate)
      .orderBy('timestamp', 'desc')
      .limit(limit);

    if (entity) {
      query = query.where('entity', '==', entity) as typeof query;
    }
    if (entityId) {
      query = query.where('entityId', '==', entityId) as typeof query;
    }
    if (action) {
      query = query.where('action', '==', action) as typeof query;
    }
    if (actorId) {
      query = query.where('actorId', '==', actorId) as typeof query;
    }

    const snapshot = await query.get();
    
    // Busca informações dos usuários
    const userIds = new Set<string>();
    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      userIds.add(data.actorId);
      if (data.approvedBy) userIds.add(data.approvedBy);
    });

    const usersMap: Record<string, { displayName: string; email: string }> = {};
    await Promise.all(
      Array.from(userIds).map(async (uid) => {
        try {
          const userDoc = await adminDb.collection('users').doc(uid).get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            usersMap[uid] = {
              displayName: userData?.displayName || 'Usuário desconhecido',
              email: userData?.email || '',
            };
          }
        } catch (error) {
          console.error(`Erro ao buscar usuário ${uid}:`, error);
        }
      })
    );

    const logs = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        before: data.before,
        after: data.after,
        actorId: data.actorId,
        actor: usersMap[data.actorId] || { displayName: 'Usuário desconhecido', email: '' },
        ip: data.ip,
        userAgent: data.userAgent,
        timestamp: data.timestamp?.toDate(),
        approvedBy: data.approvedBy,
        approver: data.approvedBy ? (usersMap[data.approvedBy] || { displayName: 'Usuário desconhecido', email: '' }) : null,
        approvalStatus: data.approvalStatus,
      };
    });

    return NextResponse.json({ logs });
  } catch (error) {
    console.error('Erro ao buscar trilha de auditoria:', error);
    return NextResponse.json({ error: 'Erro ao buscar trilha de auditoria' }, { status: 500 });
  }
}

