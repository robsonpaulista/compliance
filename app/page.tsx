'use client';

import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { MainLayout } from '@/components/layout/MainLayout';
import { YieldChart } from '@/components/dashboard/YieldChart';
import { LossesChart } from '@/components/dashboard/LossesChart';
import { EntryDivergenceChart } from '@/components/dashboard/EntryDivergenceChart';
import { StockBalanceChart } from '@/components/dashboard/StockBalanceChart';
import { InventoryChart } from '@/components/dashboard/InventoryChart';
import { AvariasChart } from '@/components/dashboard/AvariasChart';
import { BonificacoesChart } from '@/components/dashboard/BonificacoesChart';
import { TrocasChart } from '@/components/dashboard/TrocasChart';
import { DevolucoesChart } from '@/components/dashboard/DevolucoesChart';
import { dashboardAPI } from '@/services/api';
import { useEffect, useState } from 'react';

export default function Home() {
  const { user, loading, error } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user && mounted) {
      loadDashboardData();
    }
  }, [user, mounted]);

  const loadDashboardData = async () => {
    try {
      setLoadingStats(true);
      const statsData = await dashboardAPI.getStats(30);
      setStats(statsData);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF7F50] mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Governança & Auditoria</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                <p className="font-medium">Firebase não configurado</p>
                <p className="mt-1">Configure as variáveis de ambiente NEXT_PUBLIC_FIREBASE_* no arquivo .env.local</p>
              </div>
            )}
            <p className="text-sm text-gray-600 mb-4">
              Faça login para acessar o sistema
            </p>
            <a href="/login">
              <button className="w-full px-4 py-2 bg-[#FF7F50] text-white rounded-lg hover:bg-[#FF6B35]">
                Entrar
              </button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <MainLayout>
      <div className="w-full">
        {/* Gráficos */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-4">
          {/* Rendimento */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Rendimento por Lote (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.yield?.length > 0 ? (
                <YieldChart data={stats.charts.yield} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Perdas */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Perdas por Lote (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.losses?.length > 0 ? (
                <LossesChart data={stats.charts.losses} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Divergências */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Divergências em Entradas (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.divergence?.length > 0 ? (
                <EntryDivergenceChart data={stats.charts.divergence} tolerance={5} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Saldo de Estoque */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Saldo Diário de Estoque (7 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.stockBalance?.length > 0 ? (
                <StockBalanceChart data={stats.charts.stockBalance} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inventários */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Histórico de Inventários (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.inventories?.length > 0 ? (
                <InventoryChart data={stats.charts.inventories} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Avarias */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Avarias de Produção (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.movements?.length > 0 ? (
                <AvariasChart data={stats.charts.movements} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bonificações */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Bonificações (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.movements?.length > 0 ? (
                <BonificacoesChart data={stats.charts.movements} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Trocas */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Trocas (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.movements?.length > 0 ? (
                <TrocasChart data={stats.charts.movements} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Devoluções */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Devoluções (30 dias)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingStats ? (
                <div className="h-[220px] flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#FF7F50]"></div>
                </div>
              ) : stats?.charts?.movements?.length > 0 ? (
                <DevolucoesChart data={stats.charts.movements} />
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
