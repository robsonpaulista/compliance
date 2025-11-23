/**
 * Script de seed para dados iniciais
 * Execute com: npx tsx scripts/seed.ts
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Configure suas credenciais aqui ou via variáveis de ambiente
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

const db = getFirestore(app);

async function seed() {
  console.log('Iniciando seed...');

  // Produtos exemplo
  const products = [
    {
      name: 'Insumo A',
      sku: 'INS-A-001',
      unit: 'kg',
      conversion: 1.0,
      tolerances: {
        entradaPct: 5,
        rendimentoPct: { min: 85, max: 95 },
        perdasPct: 3,
      },
      shelfLifeDays: 90,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      name: 'Insumo B',
      sku: 'INS-B-002',
      unit: 'kg',
      conversion: 0.5,
      tolerances: {
        entradaPct: 3,
        rendimentoPct: { min: 80, max: 90 },
        perdasPct: 5,
      },
      shelfLifeDays: 60,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  for (const product of products) {
    const ref = await db.collection('products').add(product);
    console.log(`Produto criado: ${ref.id} - ${product.name}`);
  }

  // Fornecedores exemplo
  const suppliers = [
    {
      name: 'Fornecedor ABC Ltda',
      cnpj: '12.345.678/0001-90',
      contacts: [
        {
          name: 'João Silva',
          email: 'joao@fornecedorabc.com',
          phone: '(11) 99999-9999',
        },
      ],
      status: 'active',
      createdAt: new Date(),
    },
  ];

  for (const supplier of suppliers) {
    const ref = await db.collection('suppliers').add(supplier);
    console.log(`Fornecedor criado: ${ref.id} - ${supplier.name}`);
  }

  // Motivos de perda (catálogo)
  const lossReasons = [
    'Quebra de equipamento',
    'Contaminação',
    'Desperdício no processo',
    'Material fora de especificação',
    'Avaria no transporte',
    'Outro',
  ];

  // Salvar em uma coleção de configurações
  await db.collection('config').doc('lossReasons').set({ reasons: lossReasons });
  console.log('Motivos de perda configurados');

  console.log('Seed concluído!');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Erro no seed:', error);
  process.exit(1);
});

