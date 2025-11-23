import { UserRole } from '@/types';

export const ROLES: Record<UserRole, string> = {
  admin: 'Administrador',
  auditor: 'Auditor',
  gestor: 'Gestor',
  qualidade: 'Qualidade',
  estoque: 'Estoquista',
  fiscal: 'Fiscal de Estoque',
  producao: 'Produção',
  lider_producao: 'Líder de Produção',
  recebimento: 'Recebimento',
  operador_recebimento: 'Operador de Recebimento',
};

// Permissões por módulo
export const PERMISSIONS = {
  entries: {
    create: ['operador_recebimento', 'recebimento', 'admin'],
    inspect: ['recebimento', 'qualidade', 'admin', 'auditor'],
    approve: ['qualidade', 'admin', 'auditor'],
  },
  production: {
    create: ['lider_producao', 'producao', 'admin'],
    registerLoss: ['lider_producao', 'producao', 'admin'],
    deliver: ['lider_producao', 'producao', 'admin'],
  },
  stock: {
    incorporate: ['estoque', 'fiscal', 'admin'],
    move: ['estoque', 'fiscal', 'admin'],
    inventory: ['estoque', 'fiscal', 'admin'],
    approveInventory: ['qualidade', 'admin', 'auditor'],
  },
  thresholds: {
    manage: ['gestor', 'qualidade', 'admin'],
  },
  audit: {
    view: ['auditor', 'admin', 'gestor'],
  },
  users: {
    manage: ['admin'],
  },
} as const;

export function hasPermission(
  userRoles: UserRole[],
  module: keyof typeof PERMISSIONS,
  action: string
): boolean {
  if (userRoles.includes('admin')) {
    return true;
  }

  const modulePermissions = PERMISSIONS[module];
  if (!modulePermissions || !(action in modulePermissions)) {
    return false;
  }

  const allowedRoles = modulePermissions[action as keyof typeof modulePermissions];
  return userRoles.some((role) => allowedRoles.includes(role));
}

export function requirePermission(
  userRoles: UserRole[],
  module: keyof typeof PERMISSIONS,
  action: string
): void {
  if (!hasPermission(userRoles, module, action)) {
    throw new Error(`Acesso negado: ${module}.${action}`);
  }
}

