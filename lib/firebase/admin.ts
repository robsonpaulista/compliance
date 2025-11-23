// Admin SDK - Opcional (apenas para APIs server-side)
// Se não configurado, as APIs funcionarão de forma simplificada

let app: any;
let adminAuth: any;
let adminDb: any;

try {
  const { initializeApp, getApps, cert } = require('firebase-admin/app');
  const { getFirestore } = require('firebase-admin/firestore');
  const { getAuth } = require('firebase-admin/auth');

  if (!getApps().length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    
    if (privateKey && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PROJECT_ID) {
      app = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey,
        }),
      });
      
      adminAuth = getAuth(app);
      adminDb = getFirestore(app);
    } else {
      console.warn('Firebase Admin SDK não configurado. APIs funcionarão em modo simplificado.');
    }
  } else {
    app = getApps()[0];
    adminAuth = getAuth(app);
    adminDb = getFirestore(app);
  }
} catch (error) {
  console.warn('Firebase Admin SDK não disponível. APIs funcionarão em modo simplificado.');
}

export { app, adminAuth, adminDb };

