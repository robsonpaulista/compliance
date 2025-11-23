import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { format, subDays } from 'date-fns';

export async function GET(request: NextRequest) {
  // Verifica se é uma chamada do Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    const yesterday = subDays(new Date(), 1);
    const dateStr = format(yesterday, 'yyyy-MM-dd');
    const location = 'default'; // Pode ser parametrizado

    // Busca todas as movimentações do dia anterior
    const startOfDay = new Date(yesterday);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(yesterday);
    endOfDay.setHours(23, 59, 59, 999);

    const movementsSnapshot = await adminDb
      .collection('stockMovements')
      .where('createdAt', '>=', startOfDay)
      .where('createdAt', '<=', endOfDay)
      .get();

    // Agrupa por produto e lote
    const balances: Record<string, {
      productId: string;
      lot?: string;
      openingQtyKg: number;
      inQtyKg: number;
      outQtyKg: number;
      closingQtyKg: number;
    }> = {};

    // Busca saldo do dia anterior para calcular opening
    const previousDateStr = format(subDays(yesterday, 1), 'yyyy-MM-dd');
    const previousBalanceDoc = await adminDb
      .collection('dailyBalances')
      .doc(`${previousDateStr}_${location}`)
      .get();

    movementsSnapshot.docs.forEach((doc) => {
      const movement = doc.data();
      const key = `${movement.productId}_${movement.lot || 'default'}`;

      if (!balances[key]) {
        // Busca closing do dia anterior para este produto/lote
        const previousItem = previousBalanceDoc.exists
          ? previousBalanceDoc.data()?.items?.find(
              (item: { productId: string; lot?: string }) =>
                item.productId === movement.productId && item.lot === movement.lot
            )
          : null;

        balances[key] = {
          productId: movement.productId,
          lot: movement.lot,
          openingQtyKg: previousItem?.closingQtyKg || 0,
          inQtyKg: 0,
          outQtyKg: 0,
          closingQtyKg: 0,
        };
      }

      if (movement.qtyKg > 0) {
        balances[key].inQtyKg += movement.qtyKg;
      } else {
        balances[key].outQtyKg += Math.abs(movement.qtyKg);
      }
    });

    // Calcula closing para cada item
    Object.values(balances).forEach((balance) => {
      balance.closingQtyKg = balance.openingQtyKg + balance.inQtyKg - balance.outQtyKg;
    });

    const balanceData = {
      date: dateStr,
      location,
      items: Object.values(balances),
      generatedAt: new Date(),
    };

    const balanceId = `${dateStr}_${location}`;
    await adminDb.collection('dailyBalances').doc(balanceId).set(balanceData);

    return NextResponse.json({ success: true, balanceId });
  } catch (error) {
    console.error('Erro ao gerar saldo diário:', error);
    return NextResponse.json({ error: 'Erro ao gerar saldo diário' }, { status: 500 });
  }
}

