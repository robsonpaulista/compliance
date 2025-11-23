import { useState, useEffect } from 'react';
import { User as FirebaseUser, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/client';
import { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  error: Error | null;
}

// Modo de desenvolvimento: usuário de teste
const DEV_MODE = process.env.NODE_ENV === 'development';
const DEV_USER: User = {
  id: 'dev-user-123',
  displayName: 'Usuário de Teste',
  email: 'teste@example.com',
  roles: ['admin'] as UserRole[],
  status: 'active',
  createdAt: new Date(),
};

// Credenciais de teste (apenas em desenvolvimento)
const TEST_CREDENTIALS = {
  email: 'teste@example.com',
  password: 'teste123',
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: DEV_MODE ? null : null, // Em dev, começa sem usuário para permitir login
    firebaseUser: null,
    loading: true,
    error: null,
  });

  // Verifica se há usuário de teste salvo no localStorage (modo dev)
  useEffect(() => {
    if (DEV_MODE && typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('dev_user');
      if (savedUser === 'true') {
        setState({
          user: DEV_USER,
          firebaseUser: null,
          loading: false,
          error: null,
        });
        return;
      }
    }

    // Se Firebase não está disponível e não estamos em dev mode, apenas define loading como false
    if (!auth) {
      setState({ user: null, firebaseUser: null, loading: false, error: null });
      return;
    }

    // Firebase Auth está disponível - usa autenticação real
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const user: User = {
              id: firebaseUser.uid,
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
              email: firebaseUser.email || '',
              roles: ['admin'] as UserRole[],
              status: 'active',
              createdAt: new Date(),
            };

            // Se Firestore estiver disponível, tenta buscar dados do usuário
            if (db) {
              try {
                const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                if (userDoc.exists()) {
                  const userData = userDoc.data();
                  user.roles = (userData.roles || ['admin']) as UserRole[];
                  user.displayName = userData.displayName || user.displayName;
                  user.status = userData.status || 'active';
                }
              } catch (error) {
                console.log('Firestore não disponível, usando dados do Auth');
              }
            }
            
            setState({ user, firebaseUser, loading: false, error: null });
          } catch (error) {
            console.error('Erro ao buscar usuário:', error);
            setState({ user: null, firebaseUser: null, loading: false, error: null });
          }
        } else {
          setState({ user: null, firebaseUser: null, loading: false, error: null });
        }
      },
      (error) => {
        console.error('Erro no auth state:', error);
        setState({ user: null, firebaseUser: null, loading: false, error: null });
      }
    );

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    // Modo de desenvolvimento: permite login com credenciais de teste
    if (DEV_MODE && email === TEST_CREDENTIALS.email && password === TEST_CREDENTIALS.password) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('dev_user', 'true');
      }
      setState({
        user: DEV_USER,
        firebaseUser: null,
        loading: false,
        error: null,
      });
      return;
    }

    // Tenta login com Firebase
    if (!auth) {
      throw new Error('Firebase não configurado');
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    // Limpa usuário de teste em modo dev
    if (DEV_MODE && typeof window !== 'undefined') {
      localStorage.removeItem('dev_user');
      setState({ user: null, firebaseUser: null, loading: false, error: null });
      return;
    }

    // Logout do Firebase
    if (!auth) {
      return;
    }
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  };

  return {
    ...state,
    login,
    logout,
  };
}

