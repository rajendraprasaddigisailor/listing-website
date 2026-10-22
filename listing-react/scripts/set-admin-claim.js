/**
 * ============================================================================
 * Tiruvannamalai Portal — Secure Server-Side Firebase Admin Setup Script
 * ============================================================================
 * 
 * Purpose:
 * Safely assign the custom claim `admin: true` to the authorized administrator account.
 * 
 * Strict Security Guardrails:
 * 1. Server-side only: Runs strictly via Node.js and Firebase Admin SDK.
 * 2. Never exposes credentials to frontend code, git, or client-side bundles.
 * 3. Enforces project ID match: Verifies that the service account belongs to 'tiruvannamalai-portal'.
 * 4. Zero privilege escalation: Only the explicitly authorized email 'tvmyatri@gmail.com'
 *    is permitted to receive admin custom claims. All other accounts are strictly rejected.
 * 5. Re-verifies user custom claims after assignment and prints the active status.
 * 
 * Usage:
 *   # Grant admin claim to tvmyatri@gmail.com (automatic lookup):
 *   npm run set-admin
 *   # OR
 *   node scripts/set-admin-claim.js
 * 
 *   # Verify current claim status without modifying:
 *   npm run verify-admin
 *   # OR
 *   node scripts/set-admin-claim.js --verify
 * 
 *   # Optional custom key path:
 *   node scripts/set-admin-claim.js --key path/to/serviceAccountKey.json
 * ============================================================================
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const EXPECTED_PROJECT_ID = 'tiruvannamalai-portal';
export const AUTHORIZED_ADMIN_EMAIL = 'tvmyatri@gmail.com';

/**
 * Parses CLI arguments for custom flags.
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    isVerify: args.includes('--verify') || args.includes('-v'),
    isRevoke: args.includes('--revoke') || args.includes('--remove'),
    customKeyPath: null,
    identifier: null
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--key' || arg === '-k') {
      options.customKeyPath = args[i + 1];
      i++;
    } else if (arg.startsWith('--key=')) {
      options.customKeyPath = arg.split('=')[1];
    } else if (!arg.startsWith('-')) {
      options.identifier = arg;
    }
  }

  return options;
}

/**
 * Safely locates and loads Firebase Service Account Credentials.
 */
function loadServiceAccount(customKeyPath) {
  const possiblePaths = [
    customKeyPath,
    process.env.GOOGLE_APPLICATION_CREDENTIALS,
    process.env.SERVICE_ACCOUNT_KEY_PATH,
    resolve(process.cwd(), 'serviceAccountKey.json'),
    resolve(process.cwd(), 'service-account.json'),
    resolve(__dirname, '..', 'serviceAccountKey.json'),
    resolve(__dirname, 'serviceAccountKey.json')
  ].filter(Boolean);

  for (const p of possiblePaths) {
    if (existsSync(p)) {
      try {
        const raw = readFileSync(p, 'utf-8');
        const parsed = JSON.parse(raw);
        console.log(`📁 Loaded service account credentials from: ${p}`);
        return { data: parsed, path: p };
      } catch (err) {
        console.error(`[WARN] Failed to read or parse service account file at: ${p}`, err.message);
      }
    }
  }

  // Check if JSON content is provided directly as an environment variable
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
      console.log('🔑 Loaded service account credentials from FIREBASE_SERVICE_ACCOUNT_JSON environment variable.');
      return { data: parsed, path: 'process.env.FIREBASE_SERVICE_ACCOUNT_JSON' };
    } catch (err) {
      console.error('[WARN] Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON environment variable.');
    }
  }

  return null;
}

async function main() {
  console.log('\n================================================================');
  console.log('   Tiruvannamalai Portal — Firebase Admin Setup & Claim Manager');
  console.log('================================================================\n');

  const options = parseArgs();
  const loaded = loadServiceAccount(options.customKeyPath);

  if (!loaded) {
    console.error('❌ [ERROR] Firebase Service Account Key not found!\n');
    console.error('To run this server-side script securely:');
    console.error(`1. Visit the Firebase Console for your project:`);
    console.error(`   https://console.firebase.google.com/project/${EXPECTED_PROJECT_ID}/settings/serviceaccounts/adminsdk`);
    console.error('2. Click "Generate new private key" to download the JSON credentials.');
    console.error('3. Place the file in the project root directory and name it:');
    console.error(`   ${resolve(process.cwd(), 'serviceAccountKey.json')}`);
    console.error('4. Note: "serviceAccountKey.json" is already protected in .gitignore and will never be committed to Git.');
    console.error('\nAlternatively, pass the file path via the CLI:');
    console.error('   node scripts/set-admin-claim.js --key path/to/your-key.json\n');
    process.exit(1);
  }

  const { data: serviceAccount } = loaded;

  // Project ID safety validation
  if (serviceAccount.project_id && serviceAccount.project_id !== EXPECTED_PROJECT_ID) {
    console.error('⛔ [SECURITY REJECTION] Project ID Mismatch!');
    console.error(`   The supplied service account is for project: "${serviceAccount.project_id}"`);
    console.error(`   Expected project ID:                        "${EXPECTED_PROJECT_ID}"`);
    console.error(`   Action aborted to prevent modifying the wrong Firebase project.\n`);
    process.exit(1);
  }

  // Initialize Firebase Admin SDK Singleton
  if (getApps().length === 0) {
    initializeApp({
      credential: cert(serviceAccount),
      projectId: EXPECTED_PROJECT_ID
    });
  }

  const auth = getAuth();
  console.log(`🔒 Connected to Firebase Project: "${EXPECTED_PROJECT_ID}"`);

  // Resolve target user record
  let userRecord = null;
  const targetIdentifier = options.identifier || process.env.ADMIN_UID || AUTHORIZED_ADMIN_EMAIL;

  console.log(`🔍 Resolving account record for: "${targetIdentifier}"...`);

  try {
    if (targetIdentifier.includes('@')) {
      // Lookup by email
      const normalizedEmail = targetIdentifier.toLowerCase().trim();
      if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
        console.error(`\n⛔ [SECURITY REJECTION] Unauthorized Email: "${targetIdentifier}"`);
        console.error(`   Administrator privileges are strictly restricted to: "${AUTHORIZED_ADMIN_EMAIL}".`);
        console.error('   Process aborted immediately.\n');
        process.exit(1);
      }
      userRecord = await auth.getUserByEmail(normalizedEmail);
    } else {
      // Lookup by UID
      userRecord = await auth.getUser(targetIdentifier);
    }
  } catch (err) {
    console.error(`\n❌ [ERROR] Could not find user account: "${targetIdentifier}".`);
    console.error(`Details: ${err.message}`);
    console.error(`\nPlease ensure that "${AUTHORIZED_ADMIN_EMAIL}" is registered in Firebase Authentication:`);
    console.error(`https://console.firebase.google.com/project/${EXPECTED_PROJECT_ID}/authentication/users\n`);
    process.exit(1);
  }

  const registeredEmail = (userRecord.email || '').toLowerCase().trim();

  // STRICT SECURITY GUARD: Ensure account matches AUTHORIZED_ADMIN_EMAIL
  if (registeredEmail !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) {
    console.error('\n⛔ [SECURITY REJECTION] Unauthorized Account!');
    console.error(`   Found account with email: "${registeredEmail}" (UID: ${userRecord.uid})`);
    console.error(`   Authorized Administrator: "${AUTHORIZED_ADMIN_EMAIL}"`);
    console.error('\n   Custom claims cannot be assigned to any other email.');
    console.error('   Process aborted immediately.\n');
    process.exit(1);
  }

  console.log(`👤 Verified Administrator Account: ${registeredEmail}`);
  console.log(`   UID: ${userRecord.uid}`);
  console.log(`   Current Claims: ${JSON.stringify(userRecord.customClaims || {})}`);

  // Action 1: Verify Only
  if (options.isVerify) {
    const hasAdmin = userRecord.customClaims?.admin === true;
    console.log('\n---------------- Verification Result ----------------');
    console.log(`Email:          ${userRecord.email}`);
    console.log(`UID:            ${userRecord.uid}`);
    console.log(`admin: true     ${hasAdmin ? '✅ ACTIVE' : '❌ NOT SET'}`);
    console.log(`Status:         ${hasAdmin ? 'AUTHORIZED AS ADMIN' : 'UNAUTHORIZED (Claim missing)'}`);
    console.log('-----------------------------------------------------\n');
    process.exit(hasAdmin ? 0 : 2);
  }

  // Action 2: Revoke Admin Claim
  if (options.isRevoke) {
    console.log(`\nRevoking admin custom claims for ${registeredEmail}...`);
    const currentClaims = { ...(userRecord.customClaims || {}) };
    delete currentClaims.admin;
    delete currentClaims.role;
    await auth.setCustomUserClaims(userRecord.uid, currentClaims);
    console.log('✅ Admin custom claim revoked successfully.\n');
    process.exit(0);
  }

  // Action 3: Assign Custom Claim { admin: true }
  console.log(`\n⚙️  Assigning custom claim { admin: true } to ${registeredEmail}...`);
  await auth.setCustomUserClaims(userRecord.uid, {
    ...(userRecord.customClaims || {}),
    admin: true,
    role: 'admin',
    assignedAt: new Date().toISOString()
  });

  // Re-fetch to guarantee claim persistence
  const verifiedRecord = await auth.getUser(userRecord.uid);
  const claimActive = verifiedRecord.customClaims?.admin === true;

  if (claimActive) {
    console.log('\n================================================================');
    console.log('🎉 SUCCESS! Admin Custom Claim Assigned & Verified!');
    console.log('================================================================');
    console.log(`Account Email:   ${verifiedRecord.email}`);
    console.log(`Account UID:     ${verifiedRecord.uid}`);
    console.log(`Custom Claims:   ${JSON.stringify(verifiedRecord.customClaims)}`);
    console.log(`Admin Status:    ✅ ACTIVE (admin: true)`);
    console.log('================================================================\n');

    console.log('👉 Next Steps for the Admin User:');
    console.log('1. Go to the portal website: http://localhost:5173/admin');
    console.log(`2. If you are currently signed in, sign out and sign back in so`);
    console.log('   Firebase mints an updated ID token containing the "admin: true" claim.');
    console.log('3. Access the Admin Dashboard at: http://localhost:5173/admin/dashboard\n');
  } else {
    console.error('❌ Failed to verify the custom claim after update.');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('\n❌ Unhandled execution error:', err);
  process.exit(1);
});
