import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api/middleware';
import { adminDb } from '@/lib/firebase/admin';
import { subDays, format, startOfDay, endOfDay } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const { user, error } = await authenticateRequest(request);
    if (error || !user) return error || NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');

    const startDate = startOfDay(subDays(new Date(), days));
    const endDate = endOfDay(new Date());

    // Entradas do dia
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());
    const todayEntries = await adminDb
      .collection('entries')
      .where('createdAt', '>=', todayStart)
      .where('createdAt', '<=', todayEnd)
      .get();

    // Lotes em produção
    const activeBatches = await adminDb
      .collection('batches')
      .where('endedAt', '==', null)
      .get();

    // Perdas do dia
    const todayLosses = await adminDb
      .collection('batchLosses')
      .where('createdAt', '>=', todayStart)
      .where('createdAt', '<=', todayEnd)
      .get();
    
    const totalLossesKg = todayLosses.docs.reduce((sum, doc) => {
      return sum + (doc.data().qtyKg || 0);
    }, 0);

    // Alertas pendentes
    const pendingAlerts = await adminDb
      .collection('alerts')
      .where('resolved', '==', false)
      .get();

    // Rendimento histórico (últimos N dias)
    const batches = await adminDb
      .collection('batches')
      .where('endedAt', '>=', startDate)
      .where('endedAt', '<=', endDate)
      .orderBy('endedAt', 'desc')
      .get();

    const yieldData = batches.docs.map(doc => {
      const data = doc.data();
      return {
        date: format(data.endedAt?.toDate() || new Date(), 'dd/MM'),
        yield: data.yieldPct || 0,
        batchId: doc.id.slice(0, 8),
      };
    });

    // Perdas históricas
    const lossesData = batches.docs.map(doc => {
      const data = doc.data();
      return {
        date: format(data.endedAt?.toDate() || new Date(), 'dd/MM'),
        lossesKg: data.lossesTotalKg || 0,
        lossesPct: data.lossesTotalKg && data.inputEntryIds ? 
          (data.lossesTotalKg / (data.inputEntryIds.length * 1000)) * 100 : 0,
        batchId: doc.id.slice(0, 8),
      };
    });

    // Divergências de entrada
    const entries = await adminDb
      .collection('entries')
      .where('createdAt', '>=', startDate)
      .where('createdAt', '<=', endDate)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();

    const divergenceData = entries.docs.map(doc => {
      const data = doc.data();
      return {
        date: format(data.createdAt?.toDate() || new Date(), 'dd/MM'),
        diffPct: data.diffPct || 0,
        nfNumber: data.nfNumber || '',
      };
    });

    // Saldo diário (últimos 7 dias)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return format(date, 'yyyy-MM-dd');
    });

    const stockBalanceData = await Promise.all(
      last7Days.map(async (dateStr) => {
        const balanceDoc = await adminDb
          .collection('dailyBalances')
          .doc(`${dateStr}_default`)
          .get();

        if (balanceDoc.exists) {
          const data = balanceDoc.data();
          const items = data?.items || [];
          const total = items.reduce((sum: number, item: { closingQtyKg: number }) => {
            return sum + (item.closingQtyKg || 0);
          }, 0);
          const opening = items.reduce((sum: number, item: { openingQtyKg: number }) => {
            return sum + (item.openingQtyKg || 0);
          }, 0);
          const inQty = items.reduce((sum: number, item: { inQtyKg: number }) => {
            return sum + (item.inQtyKg || 0);
          }, 0);
          const outQty = items.reduce((sum: number, item: { outQtyKg: number }) => {
            return sum + (item.outQtyKg || 0);
          }, 0);

          return {
            date: format(new Date(dateStr), 'dd/MM'),
            opening,
            closing: total,
            in: inQty,
            out: outQty,
          };
        }

        return {
          date: format(new Date(dateStr), 'dd/MM'),
          opening: 0,
          closing: 0,
          in: 0,
          out: 0,
        };
      })
    );

    // Inventários históricos (últimos N dias)
    const inventories = await adminDb
      .collection('inventories')
      .where('createdAt', '>=', startDate)
      .where('createdAt', '<=', endDate)
      .orderBy('createdAt', 'desc')
      .get();

    // Agrupa inventários por data
    const inventoryByDate: Record<string, {
      totalInventories: number;
      totalAdjustments: number;
      totalDiffKg: number;
      diffs: number[];
    }> = {};

    inventories.docs.forEach((doc) => {
      const data = doc.data();
      const dateStr = format(data.createdAt?.toDate() || new Date(), 'dd/MM');
      
      if (!inventoryByDate[dateStr]) {
        inventoryByDate[dateStr] = {
          totalInventories: 0,
          totalAdjustments: 0,
          totalDiffKg: 0,
          diffs: [],
        };
      }

      inventoryByDate[dateStr].totalInventories += 1;
      
      const items = data.items || [];
      items.forEach((item: { diffKg: number }) => {
        const diff = Math.abs(item.diffKg || 0);
        if (diff > 0) {
          inventoryByDate[dateStr].totalAdjustments += 1;
          inventoryByDate[dateStr].totalDiffKg += diff;
          inventoryByDate[dateStr].diffs.push(diff);
        }
      });
    });

    const inventoryData = Object.entries(inventoryByDate)
      .map(([date, stats]) => ({
        date,
        totalInventories: stats.totalInventories,
        totalAdjustments: stats.totalAdjustments,
        totalDiffKg: stats.totalDiffKg,
        avgDiffPct: stats.diffs.length > 0 
          ? (stats.diffs.reduce((a, b) => a + b, 0) / stats.diffs.length)
          : 0,
      }))
      .sort((a, b) => {
        // Ordena por data (converte dd/MM para Date para ordenar)
        const [dayA, monthA] = a.date.split('/').map(Number);
        const [dayB, monthB] = b.date.split('/').map(Number);
        const year = new Date().getFullYear();
        const dateA = new Date(year, monthA - 1, dayA);
        const dateB = new Date(year, monthB - 1, dayB);
        return dateA.getTime() - dateB.getTime();
      });

    // Movimentações de estoque (avarias, bonificações, trocas, devoluções)
    const stockMovements = await adminDb
      .collection('stockMovements')
      .where('createdAt', '>=', startDate)
      .where('createdAt', '<=', endDate)
      .get();

    // Agrupa movimentações por data e tipo
    const movementsByDate: Record<string, {
      avarias: number;
      bonificacoes: number;
      trocas: number;
      devolucoes: number;
    }> = {};

    stockMovements.docs.forEach((doc) => {
      const data = doc.data();
      const dateStr = format(data.createdAt?.toDate() || new Date(), 'dd/MM');
      const type = data.type;
      const qty = Math.abs(data.qtyKg || 0);

      if (!movementsByDate[dateStr]) {
        movementsByDate[dateStr] = {
          avarias: 0,
          bonificacoes: 0,
          trocas: 0,
          devolucoes: 0,
        };
      }

      if (type === 'avaria') {
        movementsByDate[dateStr].avarias += qty;
      } else if (type === 'bonificacao') {
        movementsByDate[dateStr].bonificacoes += qty;
      } else if (type === 'troca') {
        movementsByDate[dateStr].trocas += qty;
      } else if (type === 'devolucao') {
        movementsByDate[dateStr].devolucoes += qty;
      }
    });

    const movementsData = Object.entries(movementsByDate)
      .map(([date, stats]) => ({
        date,
        avarias: stats.avarias,
        bonificacoes: stats.bonificacoes,
        trocas: stats.trocas,
        devolucoes: stats.devolucoes,
      }))
      .sort((a, b) => {
        const [dayA, monthA] = a.date.split('/').map(Number);
        const [dayB, monthB] = b.date.split('/').map(Number);
        const year = new Date().getFullYear();
        const dateA = new Date(year, monthA - 1, dayA);
        const dateB = new Date(year, monthB - 1, dayB);
        return dateA.getTime() - dateB.getTime();
      });

    return NextResponse.json({
      kpis: {
        entriesToday: todayEntries.size,
        activeBatches: activeBatches.size,
        lossesTodayKg: totalLossesKg,
        pendingAlerts: pendingAlerts.size,
      },
      charts: {
        yield: yieldData,
        losses: lossesData,
        divergence: divergenceData,
        stockBalance: stockBalanceData,
        inventories: inventoryData,
        movements: movementsData,
      },
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return NextResponse.json({ error: 'Erro ao buscar estatísticas' }, { status: 500 });
  }
}

