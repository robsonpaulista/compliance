import { adminDb } from '@/lib/firebase/admin';
import { AuditLog, AuditAction } from '@/types';

interface CreateAuditLogParams {
  action: AuditAction;
  entity: string;
  entityId: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  actorId: string;
  ip?: string;
  userAgent?: string;
  approvedBy?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
}

export async function createAuditLog(params: CreateAuditLogParams): Promise<string> {
  const auditLog: Omit<AuditLog, 'id'> = {
    action: params.action,
    entity: params.entity,
    entityId: params.entityId,
    before: params.before,
    after: params.after,
    actorId: params.actorId,
    ip: params.ip,
    userAgent: params.userAgent,
    timestamp: new Date(),
    approvedBy: params.approvedBy,
    approvalStatus: params.approvalStatus,
  };

  const ref = await adminDb.collection('auditLogs').add(auditLog);
  return ref.id;
}

export async function getAuditTrail(
  entity: string,
  entityId: string,
  limit = 50
): Promise<AuditLog[]> {
  const snapshot = await adminDb
    .collection('auditLogs')
    .where('entity', '==', entity)
    .where('entityId', '==', entityId)
    .orderBy('timestamp', 'desc')
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    timestamp: doc.data().timestamp?.toDate(),
  })) as AuditLog[];
}

