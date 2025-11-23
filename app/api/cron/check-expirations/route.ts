import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { addDays } from 'date-fns';

export async function GET(request: NextRequest) {
  // Verifica se é uma chamada do Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    const daysAhead = 7; // Verifica vencimentos nos próximos 7 dias
    const targetDate = addDays(new Date(), daysAhead);

    // Busca produtos com prazo de validade
    const productsSnapshot = await adminDb
      .collection('products')
      .where('shelfLifeDays', '>', 0)
      .get();

    const alerts: Array<{ productId: string; message: string }> = [];

    // Busca movimentações de entrada para calcular vencimentos
    for (const productDoc of productsSnapshot.docs) {
      const product = productDoc.data();
      const shelfLifeDays = product.shelfLifeDays || 0;

      // Busca entradas recentes deste produto
      const entriesSnapshot = await adminDb
        .collection('entries')
        .where('productId', '==', productDoc.id)
        .where('status', '==', 'conferido')
        .get();

      entriesSnapshot.docs.forEach((entryDoc) => {
        const entry = entryDoc.data();
        const entryDate = entry.nfDate?.toDate() || entry.createdAt?.toDate();
        
        if (entryDate) {
          const expirationDate = addDays(entryDate, shelfLifeDays);
          
          if (expirationDate <= targetDate && expirationDate >= new Date()) {
            alerts.push({
              productId: productDoc.id,
              message: `Produto ${product.name} (lote ${entry.lot}) vence em ${Math.ceil((expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dias`,
            });
          }
        }
      });
    }

    // Cria alertas
    for (const alert of alerts) {
      await adminDb.collection('alerts').add({
        type: 'vencimento_proximo',
        entity: 'product',
        entityId: alert.productId,
        severity: 'warning',
        message: alert.message,
        resolved: false,
        createdAt: new Date(),
      });
    }

    return NextResponse.json({ success: true, alertsCreated: alerts.length });
  } catch (error) {
    console.error('Erro ao verificar vencimentos:', error);
    return NextResponse.json({ error: 'Erro ao verificar vencimentos' }, { status: 500 });
  }
}

