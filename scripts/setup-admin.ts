/**
 * Script para criar usuário admin e configurar custom claims
 * Execute com: npx tsx scripts/setup-admin.ts <email>
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!privateKey || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PROJECT_ID) {
  console.error('Variáveis de ambiente Firebase não configuradas');
  process.exit(1);
}

const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey,
  }),
});

const auth = getAuth(app);
const db = getFirestore(app);

async function setupAdmin(email: string) {
  try {
    // Busca usuário pelo email
    const user = await auth.getUserByEmail(email);
    
    // Define custom claims
    await auth.setCustomUserClaims(user.uid, {
      roles: ['admin'],
    });

    // Cria/atualiza documento no Firestore
    await db.collection('users').doc(user.uid).set({
      displayName: user.displayName || 'Administrador',
      email: user.email,
      roles: ['admin'],
      status: 'active',
      createdAt: new Date(),
    }, { merge: true });

    console.log(`Usuário ${email} configurado como admin com sucesso!`);
    process.exit(0);
  } catch (error) {
    console.error('Erro ao configurar admin:', error);
    process.exit(1);
  }
}

const email = process.argv[2];
if (!email) {
  console.error('Uso: npx tsx scripts/setup-admin.ts <email>');
  process.exit(1);
}

setupAdmin(email);

