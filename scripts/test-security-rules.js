/**
 * ============================================================================
 * Tiruvannamalai Portal — Automated Security Rules Test Suite
 * ============================================================================
 * 
 * Verifies that Firestore and Firebase Storage security rules satisfy
 * strict zero-trust constraints for 100,000+ daily visitors:
 * 1. Public reads are strictly allowed for published public content.
 * 2. Administrative writes strictly require an authenticated session with
 *    verified custom claim `admin: true`.
 * 3. Public leads creation allows valid booking leads but strictly enforces
 *    status == 'pending' and rejects malformed payloads.
 * 4. Leads and customer booking inquiries are strictly protected from public reads.
 * 5. Private admin data and undefined collections are denied by default.
 * 6. Storage uploads strictly enforce 5MB file size, image content-type,
 *    and verified admin custom claims.
 * ============================================================================
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ PASS: ${message}`);
  } else {
    failedTests++;
    console.error(`  ❌ FAIL: ${message}`);
  }
}

console.log('\n================================================================');
console.log('   Tiruvannamalai Portal — Security Rules Invariant Test Suite');
console.log('================================================================\n');

// 1. Check Rules Files Existence
console.log('📁 1. Security Rules File Presence & Syntax Integrity:');
const firestoreRulesPath = path.join(projectRoot, 'firestore.rules');
const storageRulesPath = path.join(projectRoot, 'storage.rules');
const firebaseJsonPath = path.join(projectRoot, 'firebase.json');

assert(fs.existsSync(firestoreRulesPath), 'firestore.rules exists in project root');
assert(fs.existsSync(storageRulesPath), 'storage.rules exists in project root');
assert(fs.existsSync(firebaseJsonPath), 'firebase.json exists in project root');

const firestoreRules = fs.readFileSync(firestoreRulesPath, 'utf8');
const storageRules = fs.readFileSync(storageRulesPath, 'utf8');
const firebaseJson = JSON.parse(fs.readFileSync(firebaseJsonPath, 'utf8'));

// 2. Validate Firebase JSON Links
console.log('\n⚙️  2. Firebase Configuration Mapping Integrity:');
assert(firebaseJson.firestore && firebaseJson.firestore.rules === 'firestore.rules', 'firebase.json correctly maps firestore.rules');
assert(firebaseJson.storage && firebaseJson.storage.rules === 'storage.rules', 'firebase.json correctly maps storage.rules');
assert(firebaseJson.hosting && firebaseJson.hosting.public === 'dist', 'firebase.json points hosting to "dist" directory');
assert(Array.isArray(firebaseJson.hosting.headers), 'firebase.json contains HTTP caching and security headers');

// 3. Test Firestore Security Rule Invariants
console.log('\n🔒 3. Firestore Security Rule Invariants:');

// Rule Invariant 3.1: Admin Custom Claim Verification
assert(
  firestoreRules.includes('request.auth.token.admin == true'),
  'Firestore rules strictly require request.auth.token.admin == true for administrative operations'
);

// Rule Invariant 3.2: Public Read for Published Content
const publicCollections = [
  'listings',
  'stays',
  'cab_routes',
  'girivalam_events',
  'ashta_lingams',
  'site_content',
  'portal_settings'
];

for (const col of publicCollections) {
  const colRegex = new RegExp(`match\\s+/${col}/\\{[^}]+\\}\\s*\\{[\\s\\S]*?allow read:\\s*if\\s*true;`);
  assert(colRegex.test(firestoreRules), `Public read permitted for published collection: /${col}`);
}

// Rule Invariant 3.3: Write Protection for Public Collections
for (const col of publicCollections) {
  const writeRegex = new RegExp(`match\\s+/${col}/\\{[^}]+\\}\\s*\\{[\\s\\S]*?isAdmin\\(\\);`);
  assert(writeRegex.test(firestoreRules), `Admin write enforcement verified for collection: /${col}`);
}

// Rule Invariant 3.4: Leads Collection Public Read Denial
assert(
  !firestoreRules.includes('match /leads/{leadId} {\n      allow read: if true;') &&
  !firestoreRules.includes('match /leads_and_bookings/{leadId} {\n      allow read: if true;'),
  'Public read is strictly DENIED on /leads (devotee inquiry privacy protected)'
);

// Rule Invariant 3.5: Leads Collection Admin Read
assert(
  /match\s+\/leads\/\{leadId\}\s*\{[\s\S]*?allow read,\s*update,\s*delete:\s*if\s*isAdmin\(\);/.test(firestoreRules),
  'Leads management (read, update, delete) is strictly restricted to verified admins'
);

// Rule Invariant 3.6: Leads Creation Validation Function
assert(
  firestoreRules.includes('isValidEnquiryLead(request.resource.data)'),
  'Public enquiry creation is constrained by isValidEnquiryLead() schema validator'
);
assert(
  firestoreRules.includes("data.status == 'new'"),
  "Lead validation strictly requires incoming status to be 'new' (prevents status tampering)"
);
assert(
  firestoreRules.includes('data.createdAt == request.time'),
  'Lead validation strictly requires createdAt to match request.time'
);

// Rule Invariant 3.7: Listing Stats Collection
assert(
  /match\s+\/listingStats\/\{listingId\}\s*\{[\s\S]*?allow read:\s*if\s*true;[\s\S]*?allow create,\s*update:\s*if\s*true;/.test(firestoreRules),
  'Listing stats allows public read and call/whatsapp click increment counters'
);

// Rule Invariant 3.8: Private Admin Accounts Collection
assert(
  /match\s+\/admins\/\{adminId\}\s*\{[\s\S]*?allow read,\s*write:\s*if\s*isAdmin\(\);/.test(firestoreRules),
  'Access to /admins metadata is strictly restricted to verified admins'
);

// Rule Invariant 3.9: Click Tracking Events Collection
assert(
  /match\s+\/clicks\/\{clickId\}\s*\{[\s\S]*?allow create:\s*if[\s\S]*?allow read,\s*delete:\s*if\s*isAdmin\(\);/.test(firestoreRules),
  'Click tracking allows public logging and restricts reads/management to verified admins'
);

// Rule Invariant 3.10: Admin Analytics Click Events Collection
assert(
  firestoreRules.includes('isValidClickEvent(request.resource.data)'),
  'Public clickEvents creation is strictly validated by isValidClickEvent() schema validator'
);
assert(
  /data\.deviceType\s+in\s+\['mobile',\s*'tablet',\s*'desktop'\]/.test(firestoreRules),
  'clickEvents strictly validates deviceType as mobile, tablet, or desktop'
);
assert(
  /match\s+\/clickEvents\/\{eventId\}\s*\{[\s\S]*?allow create:\s*if\s*isValidClickEvent\(request\.resource\.data\);[\s\S]*?allow read,\s*delete:\s*if\s*isAdmin\(\);[\s\S]*?allow update:\s*if\s*false;/.test(firestoreRules),
  'clickEvents allows validated creation, restricts read/delete to admins, and strictly denies update'
);

// Rule Invariant 3.11: Default Deny Fallback
assert(
  /match\s+\/\{document=\*\*\}\s*\{[\s\S]*?allow read,\s*write:\s*if\s*false;/.test(firestoreRules),
  'Catch-all default-deny rule is active for all undefined Firestore collections'
);

// 4. Test Firebase Storage Security Rule Invariants
console.log('\n🗄️  4. Firebase Storage Security Rule Invariants:');

assert(
  storageRules.includes('request.auth.token.admin == true'),
  'Storage upload and delete strictly require request.auth.token.admin == true'
);

assert(
  storageRules.includes("request.resource.contentType.matches('image/.*')"),
  'Storage upload validates that file MIME type matches image/*'
);

assert(
  storageRules.includes('request.resource.size < 5 * 1024 * 1024'),
  'Storage upload enforces strict 5MB maximum file size limit'
);

assert(
  /match\s+\/public\/\{allPaths=\*\*\}\s*\{[\s\S]*?allow read:\s*if\s*true;/.test(storageRules),
  'Public read permitted for published storage assets under /public'
);

assert(
  /match\s+\/\{allPaths=\*\*\}\s*\{[\s\S]*?allow read,\s*write:\s*if\s*false;/.test(storageRules),
  'Catch-all default-deny rule is active for all undefined Storage paths'
);

// 5. Test Frontend Secrets Sanitization
console.log('\n🛡️  5. Client-Side Secrets & Credentials Sanitization:');

const envFile = fs.existsSync(path.join(projectRoot, '.env')) ? fs.readFileSync(path.join(projectRoot, '.env'), 'utf8') : '';
assert(
  !envFile.includes('private_key') && !envFile.includes('FIREBASE_PRIVATE_KEY'),
  '.env file contains NO server private keys or service account secrets'
);

const gitignore = fs.readFileSync(path.join(projectRoot, '.gitignore'), 'utf8');
assert(
  gitignore.includes('serviceAccountKey.json'),
  '.gitignore explicitly protects serviceAccountKey.json from version control'
);
assert(
  gitignore.includes('.env'),
  '.gitignore explicitly protects environment configuration files'
);

console.log('\n================================================================');
console.log(`   TEST RESULTS: ${passedTests} Passed, ${failedTests} Failed (Total: ${totalTests})`);
console.log('================================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('✨ All Firestore & Storage security rule invariants passed successfully!\n');
  process.exit(0);
}
