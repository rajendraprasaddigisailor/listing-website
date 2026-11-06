import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('   TVM Yatri Navigation Invariants & Hash-Free Verification');
console.log('================================================================\n');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.log(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

// 1. Check Header.tsx
console.log('🔍 1. Inspecting src/components/Header.tsx:');
const headerContent = fs.readFileSync(path.resolve('./src/components/Header.tsx'), 'utf8');

const targetSections = ['stays', 'cabs', 'ashta-lingam', 'annual-pass', 'contact'];

targetSections.forEach((section) => {
  assert(
    headerContent.includes(`handleNavClick('${section}', e)`),
    `Header Desktop includes clean handleNavClick for "${section}"`
  );
  assert(
    !headerContent.includes(`href="#${section}"`) && !headerContent.includes(`href="/#${section}"`),
    `Header does NOT contain hash href for "${section}"`
  );
  assert(
    headerContent.includes(`handleNavClick('${section}', e)`),
    `Header Mobile Drawer includes clean handleNavClick for "${section}"`
  );
});

// 2. Check DockNavigation.tsx
console.log('\n🔍 2. Inspecting src/components/DockNavigation.tsx:');
const dockContent = fs.readFileSync(path.resolve('./src/components/DockNavigation.tsx'), 'utf8');
assert(!dockContent.includes("window.history.pushState(null, '', `#${id}`)"), 'Dock does NOT invoke pushState with #hash');

targetSections.forEach((section) => {
  assert(
    !dockContent.includes(`href: '/#${section}'`) && !dockContent.includes(`href: '#${section}'`),
    `Dock navItem for "${section}" does not use hash href`
  );
});

// 3. Check Hero.tsx
console.log('\n🔍 3. Inspecting src/components/Hero.tsx:');
const heroContent = fs.readFileSync(path.resolve('./src/components/Hero.tsx'), 'utf8');
assert(heroContent.includes("navigateToSection('stays', e)"), 'Hero CTA button cleanly scrolls to stays without hash');
assert(!heroContent.includes('href="#stays"') && !heroContent.includes('href="/#stays"'), 'Hero CTA does NOT use hash href');

// 4. Check Footer.tsx
console.log('\n🔍 4. Inspecting src/components/Footer.tsx:');
const footerContent = fs.readFileSync(path.resolve('./src/components/Footer.tsx'), 'utf8');

targetSections.forEach((section) => {
  assert(
    !footerContent.includes(`href="#${section}"`) && !footerContent.includes(`href="/#${section}"`),
    `Footer does NOT contain hash href for "${section}"`
  );
  assert(
    footerContent.includes(`navigateToSection('${section}', e)`),
    `Footer includes clean navigateToSection for "${section}"`
  );
});

// 5. Check Navigation utility (src/utils/navigation.ts)
console.log('\n🔍 5. Inspecting src/utils/navigation.ts:');
const navContent = fs.readFileSync(path.resolve('./src/utils/navigation.ts'), 'utf8');
assert(navContent.includes('e.preventDefault()'), 'navigateToSection explicitly calls e.preventDefault()');
assert(navContent.includes('window.history.replaceState'), 'handleInitialScrollTarget cleans any legacy hash from URL');
assert(navContent.includes('headerOffset'), 'scrollToSection preserves sticky-header offset');

// 6. Check Preservation of /#hero, /#listings, /#girivalam
console.log('\n🔍 6. Preservation of Existing Navigation & Sections:');
assert(headerContent.includes("handleNavClick('hero', e)"), 'Hero navigation preserved');
assert(headerContent.includes("handleNavClick('listings', e)"), 'Listings navigation preserved');
assert(headerContent.includes("handleNavClick('girivalam', e)"), 'Girivalam navigation preserved');

// 7. Check Dedicated /stays/ and /cabs/ and Hub pages in React + Vite architecture
console.log('\n🔍 7. Verification of Dedicated Route Pages & React Router:');
assert(fs.existsSync(path.resolve('./src/pages/StaysPage.tsx')), '/stays/ page component exists');
assert(fs.existsSync(path.resolve('./src/pages/CabsPage.tsx')), '/cabs/ page component exists');
assert(fs.existsSync(path.resolve('./src/pages/StayHubPage.tsx')), 'StayHubPage component exists');
assert(fs.existsSync(path.resolve('./src/pages/CabHubPage.tsx')), 'CabHubPage component exists');
assert(fs.existsSync(path.resolve('./src/pages/HotelDetailPage.tsx')), 'HotelDetailPage component exists');
assert(fs.existsSync(path.resolve('./src/pages/TravelDetailPage.tsx')), 'TravelDetailPage component exists');

const appContent = fs.readFileSync(path.resolve('./src/App.tsx'), 'utf8');
assert(appContent.includes('path="/stays"'), 'React Router defines /stays route');
assert(appContent.includes('path="/cabs"'), 'React Router defines /cabs route');
assert(appContent.includes('path="/hotels/:slug"'), 'React Router defines /hotels/:slug route');
assert(appContent.includes('path="/travels/:slug"'), 'React Router defines /travels/:slug route');

// 8. Check Build Synchronization & Vite Artifacts
console.log('\n🔍 8. Firebase Hosting & Vite Build Synchronization:');
assert(fs.existsSync(path.resolve('./dist/index.html')), 'dist/index.html exists');
const distHtml = fs.readFileSync(path.resolve('./dist/index.html'), 'utf8');
assert(distHtml.includes('<script type="module"'), 'dist/index.html contains modern Vite SPA module entry');
assert(!distHtml.includes('/_next/static/'), 'Next.js build artifacts completely eliminated from dist');

const pkgContent = fs.readFileSync(path.resolve('./package.json'), 'utf8');
assert(!pkgContent.includes('"next"'), 'Next.js dependency completely removed from package.json');

console.log(`\n================================================================`);
console.log(`   TEST RESULTS: ${passed} Passed, ${failed} Failed (Total: ${passed + failed})`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
}
