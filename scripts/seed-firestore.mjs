/**
 * ============================================================================
 * TVM Yatri — One-time Firestore Seed Migration Script
 * ============================================================================
 * Reads verified stays from data/tvm-yatri-stays.csv and seeds them into Firestore.
 * 
 * Usage:
 *   node scripts/seed-firestore.mjs
 *   node scripts/seed-firestore.mjs --key path/to/serviceAccountKey.json
 * ============================================================================
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const EXPECTED_PROJECT_ID = 'tiruvannamalai-portal';

function parseCSV(content) {
  const lines = content.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length === headers.length) {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx];
      });
      rows.push(obj);
    }
  }
  return rows;
}

async function main() {
  console.log('🚀 TVM Yatri Firestore Seed Script Starting...\n');

  const csvPath = resolve(__dirname, '../data/tvm-yatri-stays.csv');
  if (!existsSync(csvPath)) {
    console.log('ℹ️  No data/tvm-yatri-stays.csv file found. Nothing to seed.');
    return;
  }

  const csvContent = readFileSync(csvPath, 'utf8');
  const records = parseCSV(csvContent);

  if (records.length === 0) {
    console.log('ℹ️  data/tvm-yatri-stays.csv has no rows to seed. Zero sample records added.');
    return;
  }

  const keyPath = resolve(__dirname, '../serviceAccountKey.json');
  if (!existsSync(keyPath)) {
    console.log('⚠️  serviceAccountKey.json not found. To seed Firestore, place your admin credentials in serviceAccountKey.json.');
    return;
  }

  const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));
  if (serviceAccount.project_id !== EXPECTED_PROJECT_ID) {
    console.error(`❌ Project ID mismatch: expected ${EXPECTED_PROJECT_ID}, got ${serviceAccount.project_id}`);
    process.exit(1);
  }

  if (getApps().length === 0) {
    initializeApp({ credential: cert(serviceAccount) });
  }

  const db = getFirestore();
  const batch = db.batch();

  console.log(`📦 Seeding ${records.length} stays into Firestore...`);
  for (const item of records) {
    const docRef = db.collection('listings').doc(item.id);
    batch.set(docRef, item, { merge: true });
  }

  await batch.commit();
  console.log(`✅ Successfully seeded ${records.length} records into Firestore.`);
}

main().catch(err => {
  console.error('❌ Error during seed:', err);
  process.exit(1);
});
