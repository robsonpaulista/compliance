import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { adminDb } from '@/lib/firebase/admin';

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const resolved = searchParams.get('resolved');
    const severity = searchParams.get('severity');
    const limit = parseInt(searchParams.get('limit') || '50');

    let query = adminDb.collection('alerts').orderBy('createdAt', 'desc').limit(limit);

    if (resolved !== null) {
      query = query.where('resolved', '==', resolved === 'true') as typeof query;
    }
    if (severity) {
      query = query.where('severity', '==', severity) as typeof query;
    }

    const snapshot = await query.get();
    const alerts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      resolvedAt: doc.data().resolvedAt?.toDate(),
    }));

    return NextResponse.json({ alerts });
  } catch (error) {
    console.error('Erro ao listar alertas:', error);
    return NextResponse.json({ error: 'Erro ao listar alertas' }, { status: 500 });
  }
}

