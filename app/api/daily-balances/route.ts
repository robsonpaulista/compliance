import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { adminDb } from '@/lib/firebase/admin';
import { format } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd');
    const location = searchParams.get('location') || 'default';

    const balanceId = `${date}_${location}`;
    const balanceDoc = await adminDb.collection('dailyBalances').doc(balanceId).get();

    if (!balanceDoc.exists) {
      return NextResponse.json({ error: 'Saldo diário não encontrado' }, { status: 404 });
    }

    const balance = {
      id: balanceDoc.id,
      ...balanceDoc.data(),
      date: balanceDoc.data()?.date,
      generatedAt: balanceDoc.data()?.generatedAt?.toDate(),
    };

    return NextResponse.json({ balance });
  } catch (error) {
    console.error('Erro ao buscar saldo diário:', error);
    return NextResponse.json({ error: 'Erro ao buscar saldo diário' }, { status: 500 });
  }
}

