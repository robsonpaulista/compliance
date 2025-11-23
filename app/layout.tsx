import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Governança & Auditoria - Produção e Estoque',
  description: 'Sistema de controle e auditoria de produção e estoque',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

