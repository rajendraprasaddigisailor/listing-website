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

async function main() {
  console.log('🚀 TVM Yatri Firestore Seed Script Starting...\n');

  const staysPath = resolve(__dirname, '../src/data/directoryStays.ts');
  if (!existsSync(staysPath)) {
    console.log('ℹ️  No src/data/directoryStays.ts file found. Run node scripts/import-stays.mjs first.');
    return;
  }

  // Import DIRECTORY_STAYS
  const { DIRECTORY_STAYS } = await import('../src/data/directoryStays.js').catch(async () => {
    // If running in typescript or direct mjs, read JSON-like array from directoryStays.ts
    const content = readFileSync(staysPath, 'utf8');
    const jsonMatch = content.match(/DIRECTORY_STAYS:\s*ListingItem\[\]\s*=\s*(\[[\s\S]*?\]);\s*export/);
    if (jsonMatch) {
      return { DIRECTORY_STAYS: JSON.parse(jsonMatch[1]) };
    }
    return { DIRECTORY_STAYS: [] };
  });

  const records = DIRECTORY_STAYS || [];
  if (records.length === 0) {
    console.log('ℹ️  directoryStays.ts has no records to seed.');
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
