import { NextRequest, NextResponse } from 'next/server';

// Versão simplificada - sem Admin SDK
// Para produção, você precisará do Admin SDK para validação server-side
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Token não fornecido' }, { status: 401 });
    }

    // Por enquanto, apenas retorna sucesso
    // Em produção, use Admin SDK para verificar o token
    return NextResponse.json({
      message: 'Autenticação simplificada - configure Admin SDK para validação completa',
    });
  } catch (error) {
    console.error('Erro ao verificar token:', error);
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
  }
}

