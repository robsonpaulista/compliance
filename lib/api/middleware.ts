import { NextRequest, NextResponse } from 'next/server';
import { UserRole } from '@/types';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    uid: string;
    email: string | undefined;
    roles: UserRole[];
  };
}

// Versão simplificada - sem Admin SDK
// Para produção, você precisará do Admin SDK para validação server-side adequada
export async function authenticateRequest(
  request: NextRequest
): Promise<{ user: AuthenticatedRequest['user']; error?: NextResponse }> {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return {
        error: NextResponse.json({ error: 'Token não fornecido' }, { status: 401 }),
        user: undefined,
      };
    }

    // Por enquanto, aceita qualquer token (não seguro para produção)
    // Em produção, use Admin SDK para verificar o token:
    // const decodedToken = await adminAuth.verifyIdToken(token);
    
    // Para desenvolvimento, vamos apenas verificar se o token existe
    const token = authHeader.split('Bearer ')[1];
    if (!token || token.length < 10) {
      return {
        error: NextResponse.json({ error: 'Token inválido' }, { status: 401 }),
        user: undefined,
      };
    }

    // Retorna um usuário mockado - em produção, busque do Firestore com Admin SDK
    return {
      user: {
        uid: 'dev-user',
        email: 'dev@example.com',
        roles: ['admin'], // Por enquanto, assume admin
      },
    };
  } catch (error) {
    console.error('Erro ao autenticar:', error);
    return {
      error: NextResponse.json({ error: 'Token inválido' }, { status: 401 }),
      user: undefined,
    };
  }
}

