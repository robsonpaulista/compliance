'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { usePathname } from 'next/navigation';

interface MainLayoutProps {
  children: ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
}

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Dashboard - Gestão à Vista',
    subtitle: 'Indicadores e métricas em tempo real',
  },
  '/entradas': {
    title: 'Entradas de Insumos',
    subtitle: 'Recebimento e conferência',
  },
  '/producao': {
    title: 'Produção',
    subtitle: 'Lotes, rendimento e perdas',
  },
  '/estoque': {
    title: 'Estoque',
    subtitle: 'Movimentações e inventários',
  },
  '/auditoria': {
    title: 'Auditoria',
    subtitle: 'Trilha de auditoria e logs',
  },
};

export function MainLayout({ children, pageTitle, pageSubtitle }: MainLayoutProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  
  const currentPage = pageTitles[pathname] || { title: pageTitle || '', subtitle: pageSubtitle || '' };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      {/* Main content */}
      <div className="lg:pl-56">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16">
          <div className="px-6 h-full">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between h-full py-4 gap-2 sm:gap-0">
              <div className="flex-1 flex flex-col justify-center">
                {currentPage.title && (
                  <div>
                    <h1 className="text-xl font-semibold text-gray-900">
                      {currentPage.title}
                    </h1>
                    {currentPage.subtitle && (
                      <p className="text-xs text-gray-500 mt-1">
                        {currentPage.subtitle}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-4">
                {user && (
                  <>
                    <span className="text-sm text-gray-700 hidden sm:block">
                      {user.displayName}
                    </span>
                    <Button variant="outline" size="sm" onClick={logout}>
                      Sair
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-3 sm:p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

