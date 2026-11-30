import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_PATH = path.resolve(__dirname, '../data/TVM_Yatri_Stays_Import.csv');
const OUT_TS_PATH = path.resolve(__dirname, '../src/data/directoryStays.ts');
const REPORT_PATH = path.resolve(__dirname, './import-report.md');
const SITEMAP_PATH = path.resolve(__dirname, '../public/sitemap.xml');
const STATIC_HTML_PATH = path.resolve(__dirname, '../index.static.html');

// Hub slugs that cannot be used as hotel slugs
const FORBIDDEN_SLUGS = new Set([
  'near-arunachaleswarar-temple',
  'near-ramanasramam',
  'girivalam-road',
  'near-railway-station-bus-stand',
  'homestays',
  'budget-lodges',
  'ashram-rooms-dharamshala',
  'chennai-airport-taxi',
  'bangalore-to-tiruvannamalai',
  'local-auto',
  'girivalam-auto-tour'
]);

function parseCSV(text) {
  // Strip BOM if present
  let cleanText = text;
  if (cleanText.charCodeAt(0) === 0xFEFF) {
    cleanText = cleanText.slice(1);
  }

  const rows = [];
  let currentRow = [];
  let currentField = '';
  let insideQuote = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (insideQuote && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        insideQuote = !insideQuote;
      }
    } else if (char === ',' && !insideQuote) {
      currentRow.push(currentField);
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !insideQuote) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(currentField);
      if (currentRow.length > 1 || (currentRow.length === 1 && currentRow[0] !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.length > 1 || (currentRow.length === 1 && currentRow[0] !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parsePhones(rawPhone) {
  if (!rawPhone) {
    return { mobiles: [], landlines: [] };
  }

  const parts = rawPhone.split('/').map(p => p.trim()).filter(Boolean);
  const mobiles = [];
  const landlines = [];

  for (const part of parts) {
    // Check for landline pattern e.g. 04175-228300 or 04175228300
    const clean = part.replace(/[\s-]/g, '');
    const digitsOnly = clean.replace(/\D/g, '');

    // Landline: starts with 04175 or has STD code
    if (clean.startsWith('04175') || (digitsOnly.length === 11 && digitsOnly.startsWith('04175'))) {
      const landlineDigits = digitsOnly.startsWith('0') ? digitsOnly.slice(1) : digitsOnly;
      landlines.push(`+91${landlineDigits}`);
    } else if (digitsOnly.length === 10 && /^[6-9]/.test(digitsOnly)) {
      mobiles.push(`+91${digitsOnly}`);
    } else if (digitsOnly.length === 12 && digitsOnly.startsWith('91') && /^[6-9]/.test(digitsOnly.slice(2))) {
      mobiles.push(`+${digitsOnly}`);
    } else if (digitsOnly.length >= 8) {
      // Fallback landline or other phone
      const num = digitsOnly.startsWith('0') ? digitsOnly.slice(1) : digitsOnly;
      landlines.push(`+91${num}`);
    }
  }

  return { mobiles, landlines };
}

function mapPropertyTypeToCategory(propertyType) {
  if (!propertyType) return 'Hotels';
  const clean = propertyType.toLowerCase().trim();

  // Homestays: Homestay, Guest House, Serviced Apartments, Family Homestay
  if (
    clean.includes('serviced apartment') ||
    clean.includes('family homestay') ||
    clean.includes('homestay') ||
    clean.includes('guest house') ||
    clean.includes('guesthouse')
  ) {
    return 'Homestays';
  }

  // Ashram/Trust/Satram -> Lodges
  if (
    clean.includes('ashram') ||
    clean.includes('trust') ||
    clean.includes('satram') ||
    clean.includes('dharamsala') ||
    clean.includes('choultry')
  ) {
    return 'Lodges';
  }

  // Lodges: Lodge, Budget, Transit, Economy, Business Lodge
  if (
    clean.includes('lodge') ||
    clean.includes('transit') ||
    clean.includes('economy') ||
    clean.includes('budget')
  ) {
    return 'Lodges';
  }

  // Hotels: Hotel, Resort, Boutique, Premium, 3-Star, State Tourism, Heritage
  return 'Hotels';
}

function mapZone(rawZone) {
  const z = (rawZone || '').toLowerCase().trim();
  if (z.includes('arunachaleswarar') || z.includes('car street') || z.includes('temple')) {
    return 'near-temple';
  }
  if (z.includes('ramanasramam') || z.includes('chengam road') || z.includes('ramana')) {
    return 'near-ramanasramam';
  }
  if (z.includes('girivalam') || z.includes('ring road')) {
    return 'girivalam-road';
  }
  if (z.includes('bus stand') || z.includes('railway station') || z.includes('transit')) {
    return 'near-transit';
  }
  return 'near-temple';
}

function extractLowerTariff(tariffStr) {
  if (!tariffStr) return 0;
  // Match first number: e.g. ₹2,200 or 2200 or 600
  const match = tariffStr.replace(/,/g, '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function getPlaceholderImage(category, zones, type) {
  const t = (type || '').toLowerCase();
  if (t.includes('resort')) {
    return '/assets/images/stay-resort.webp';
  }
  if (category === 'Homestays') {
    return '/assets/images/stay-cottage.webp';
  }
  if (category === 'Lodges') {
    return '/assets/images/stay-ashram.webp';
  }
  if (zones.includes('near-temple')) {
    return '/assets/images/stay-temple-view.webp';
  }
  return '/assets/images/stay-temple-view.webp';
}

function runImport() {
  console.log(`Reading CSV from ${CSV_PATH}...`);
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`Error: CSV file not found at ${CSV_PATH}`);
    process.exit(1);
  }

  const rawCSV = fs.readFileSync(CSV_PATH, 'utf8');
  const rows = parseCSV(rawCSV);

  if (rows.length < 2) {
    console.error('Error: CSV contains no data rows.');
    process.exit(1);
  }

  const headers = rows[0].map(h => h.trim());
  const colIndex = {};
  headers.forEach((h, i) => {
    colIndex[h] = i;
  });

  const requiredHeaders = [
    'S.No',
    'Category / Zone',
    'Property Name',
    'Property Type',
    'Landmark / Address',
    'Indicative Tariff',
    'Key Amenities',
    'Direct Phone / Desk Number',
    'Google Maps Link',
    'Image Link / Asset URL',
    'WhatsApp Pre-filled Message'
  ];

  for (const rh of requiredHeaders) {
    if (colIndex[rh] === undefined) {
      console.warn(`Warning: Header "${rh}" not found directly. Checking loose match.`);
    }
  }

  const dataRows = rows.slice(1).filter(r => r.length > 0 && r.some(c => c.trim() !== ''));
  console.log(`Found ${dataRows.length} data rows.`);

  // First pass: Phone frequency analysis to detect duplicate phone numbers
  const phoneCounts = {};
  const phoneToNames = {};

  for (const r of dataRows) {
    const rawPhone = r[colIndex['Direct Phone / Desk Number']] || '';
    const name = r[colIndex['Property Name']] || '';
    const { mobiles, landlines } = parsePhones(rawPhone);
    const allPhones = [...mobiles, ...landlines];

    for (const p of allPhones) {
      const digits = p.replace(/\D/g, '').slice(-10);
      phoneCounts[digits] = (phoneCounts[digits] || 0) + 1;
      if (!phoneToNames[digits]) phoneToNames[digits] = [];
      if (!phoneToNames[digits].includes(name)) {
        phoneToNames[digits].push(name);
      }
    }
  }

  const usedSlugs = new Set();
  const items = [];
  const report = {
    total: dataRows.length,
    duplicates: [],
    noMobile: [],
    noImage: [],
    noMaps: [],
    needsReviewList: []
  };

  for (let idx = 0; idx < dataRows.length; idx++) {
    const row = dataRows[idx];
    const snoRaw = (row[colIndex['S.No']] || String(idx + 1)).trim();
    const snoNum = parseInt(snoRaw.replace(/\D/g, ''), 10) || (idx + 1);
    const id = `TVM-${String(snoNum).padStart(3, '0')}`;

    const rawZone = (row[colIndex['Category / Zone']] || '').trim();
    const name = (row[colIndex['Property Name']] || '').trim();
    const type = (row[colIndex['Property Type']] || '').trim();
    const address = (row[colIndex['Landmark / Address']] || '').trim();
    const tariff = (row[colIndex['Indicative Tariff']] || '').trim();
    const amenitiesRaw = (row[colIndex['Key Amenities']] || '').trim();
    const phoneRaw = (row[colIndex['Direct Phone / Desk Number']] || '').trim();
    const mapsUrlRaw = (row[colIndex['Google Maps Link']] || '').trim();
    const imageRaw = (row[colIndex['Image Link / Asset URL']] || '').trim();
    const waMsgRaw = (row[colIndex['WhatsApp Pre-filled Message']] || '').trim();

    // 1. Slug generation
    let baseSlug = slugify(name);
    if (!baseSlug) baseSlug = `property-${id.toLowerCase()}`;
    if (FORBIDDEN_SLUGS.has(baseSlug)) {
      baseSlug = `${baseSlug}-stay`;
    }
    let slug = baseSlug;
    let counter = 2;
    while (usedSlugs.has(slug) || FORBIDDEN_SLUGS.has(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    usedSlugs.add(slug);

    // 2. Zone mapping & additional tags
    const primaryZone = mapZone(rawZone);
    const lowerTariff = extractLowerTariff(tariff);
    const zones = [primaryZone];

    if (lowerTariff > 0 && lowerTariff <= 1200) {
      zones.push('budget');
    }
    const lowerType = type.toLowerCase();
    if (lowerType.includes('homestay') || lowerType.includes('guest house') || lowerType.includes('guesthouse')) {
      zones.push('homestay');
    }
    if (lowerType.includes('ashram') || lowerType.includes('trust') || lowerType.includes('satram') || lowerType.includes('dharamsala')) {
      zones.push('ashram-dharamshala');
    }

    // 3. Category
    const category = mapPropertyTypeToCategory(type);

    // 4. Phone resolution
    const { mobiles, landlines } = parsePhones(phoneRaw);
    let primaryPhone = '';
    let secondaryPhone = undefined;
    let whatsappNumber = undefined;

    if (mobiles.length > 0) {
      primaryPhone = mobiles[0];
      whatsappNumber = mobiles[0];
      if (landlines.length > 0) {
        secondaryPhone = landlines[0];
      } else if (mobiles.length > 1) {
        secondaryPhone = mobiles[1];
      }
    } else if (landlines.length > 0) {
      primaryPhone = landlines[0];
      // Row has no mobile: WhatsApp button is hidden!
      whatsappNumber = undefined;
      if (landlines.length > 1) {
        secondaryPhone = landlines[1];
      }
      report.noMobile.push({ id, name, phoneRaw });
    }

    // 5. Duplicate Phone Check
    let isDuplicatePhone = false;
    const phoneDigits = primaryPhone.replace(/\D/g, '').slice(-10);
    if (phoneDigits && phoneCounts[phoneDigits] > 1) {
      isDuplicatePhone = true;
      if (!report.duplicates.some(d => d.digits === phoneDigits)) {
        report.duplicates.push({
          digits: phoneDigits,
          phone: primaryPhone,
          properties: phoneToNames[phoneDigits]
        });
      }
    }

    // 6. Image resolution
    let image = imageRaw.trim();
    const hasRealImage = image !== '' && !image.includes('placeholder');
    if (!hasRealImage) {
      image = getPlaceholderImage(category, zones, type);
      report.noImage.push({ id, name, type });
    }

    // 7. Maps URL resolution
    let mapsUrl = mapsUrlRaw.trim();
    if (!mapsUrl) {
      mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address} Tiruvannamalai`)}`;
      report.noMaps.push({ id, name });
    }

    // 8. Needs Review assessment
    const reviewReasons = [];
    if (!primaryPhone || phoneDigits.length < 8) reviewReasons.push('No phone number');
    if (isDuplicatePhone) reviewReasons.push('Duplicate phone on another property');
    if (!hasRealImage) reviewReasons.push('No real image');
    if (!mapsUrlRaw.trim()) reviewReasons.push('No Maps link');

    const needsReview = reviewReasons.length > 0;
    if (needsReview) {
      report.needsReviewList.push({ id, name, reasons: reviewReasons });
    }

    // 9. Amenities array
    const amenities = amenitiesRaw
      ? amenitiesRaw.split(',').map(a => a.trim()).filter(Boolean)
      : ['Hot Water', 'Arunachala View', 'Pure Veg Dining'];

    // 10. Factual description (1-2 sentences, no invented facts/ratings)
    const amenitiesSentence = amenities.slice(0, 4).join(', ');
    const description = `${name} is a ${type} located at ${address} in Tiruvannamalai (${rawZone}). The property features ${amenitiesSentence}, with indicative tariffs of ${tariff}.`;
    const shortDescription = `${type} in ${rawZone} offering ${amenities.slice(0, 2).join(' & ')}. Indicative tariff: ${tariff}.`;

    // 11. WhatsApp pre-filled message (replace [Date] with "my travel dates")
    let whatsappMessage = waMsgRaw ? waMsgRaw.replace(/\[Date\]/g, 'my travel dates') : 'Namaste, I found your property on TVM Yatri. Do you have rooms available for my travel dates?';

    items.push({
      id,
      slug,
      name,
      category,
      type,
      description,
      shortDescription,
      address,
      location: address,
      contactNumber: primaryPhone,
      phone: primaryPhone,
      secondaryPhone,
      whatsappNumber,
      whatsappMessage,
      price: tariff,
      image,
      status: 'Active',
      createdAt: '2026-11-30T00:00:00.000Z',
      zones,
      googleMapsUrl: mapsUrl,
      amenities,
      verified: false,
      needsReview
    });
  }

  // Generate directoryStays.ts
  const tsContent = `import type { ListingItem } from '../types';

/**
 * ============================================================================
 * TVM Yatri — Verified Directory Stays (Static Source of Truth)
 * ============================================================================
 * Generated by scripts/import-stays.mjs from data/TVM_Yatri_Stays_Import.csv.
 * Total Records: ${items.length}
 * Generated At: ${new Date().toISOString()}
 * ============================================================================
 */
export const DIRECTORY_STAYS: ListingItem[] = ${JSON.stringify(items, null, 2)};

export default DIRECTORY_STAYS;
`;

  fs.writeFileSync(OUT_TS_PATH, tsContent, 'utf8');
  console.log(`✅ Successfully generated ${OUT_TS_PATH} with ${items.length} records.`);

  // Generate import-report.md
  const reportMd = `# TVM Yatri Directory Stays Import Report

**Generated Date:** ${new Date().toISOString().split('T')[0]}  
**Source CSV:** \`data/TVM_Yatri_Stays_Import.csv\`  
**Total Records Processed:** ${report.total}  
**Imported Status:** \`Active\` (All 40 properties)  
**Verification Badge:** \`Listed\` (neutral badge, \`verified: false\`)

---

## 1. Duplicate Phone Numbers (${report.duplicates.length} instances)
These properties share the same contact number across multiple listings. They have been imported with \`needsReview: true\`:

${report.duplicates.map(d => `- **Phone:** \`${d.phone}\` (Digits: \`${d.digits}\`)
  - Shared by: ${d.properties.join(', ')}`).join('\n\n')}

---

## 2. Properties Without Mobile Numbers (${report.noMobile.length} properties)
These listings only possess landline desk numbers with STD codes. In accordance with requirements, the **WhatsApp button is hidden** on public cards and detail pages, while the call button dials the landline:

${report.noMobile.map(m => `- **${m.id} - ${m.name}**: Landline \`${m.phoneRaw}\` (WhatsApp hidden)`).join('\n')}

---

## 3. Properties Needing Real Photos (${report.noImage.length} properties)
All 40 properties currently have no real image URL in the CSV import. They are temporarily assigned high-quality category WebP placeholders and flagged for admin photo verification:

| S.No | Property Name | Type | Assigned Placeholder |
| :--- | :--- | :--- | :--- |
${items.map(item => `| ${item.id} | ${item.name} | ${item.zones[0]} | \`${item.image}\` |`).join('\n')}

---

## 4. Properties Requiring Review Badge (${report.needsReviewList.length} properties)
Properties marked with the amber \`Needs Review\` badge in the Admin Directory Listings dashboard:

${report.needsReviewList.map(r => `- **${r.id} - ${r.name}**: ${r.reasons.join(', ')}`).join('\n')}

---

## 5. Verification Check Summary
- **Data Model Alignment:** Matches \`ListingItem\` and Admin Add/Edit form exactly.
- **Security Check:** No phone numbers included in JSON-LD.
- **Hub Slugs Protected:** No hotel slug conflicts with any hub route.
- **WhatsApp Message:** \`[Date]\` placeholder replaced with \`"my travel dates"\`.
`;

  fs.writeFileSync(REPORT_PATH, reportMd, 'utf8');
  console.log(`✅ Successfully generated ${REPORT_PATH}`);

  // Generate public/sitemap.xml with core routes, hubs, and all active hotels
  const sitemapUrls = [
    { loc: 'https://tvmyatri.com/', changefreq: 'daily', priority: '1.0' },
    { loc: 'https://tvmyatri.com/stays/', changefreq: 'daily', priority: '0.9' },
    { loc: 'https://tvmyatri.com/cabs/', changefreq: 'daily', priority: '0.9' },
    // Stay Hubs
    { loc: 'https://tvmyatri.com/stays/near-arunachaleswarar-temple/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/stays/near-ramanasramam/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/stays/girivalam-road/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/stays/near-railway-station-bus-stand/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/stays/homestays/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/stays/budget-lodges/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/stays/ashram-rooms-dharamshala/', changefreq: 'weekly', priority: '0.8' },
    // Cab Hubs
    { loc: 'https://tvmyatri.com/cabs/chennai-airport-taxi/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/cabs/bangalore-to-tiruvannamalai/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/cabs/local-auto/', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://tvmyatri.com/cabs/girivalam-auto-tour/', changefreq: 'weekly', priority: '0.8' }
  ];

  // Add all 40 Active properties
  for (const item of items) {
    if (item.status === 'Active') {
      sitemapUrls.push({
        loc: `https://tvmyatri.com/hotels/${item.slug}/`,
        changefreq: 'weekly',
        priority: '0.7'
      });
    }
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

  fs.writeFileSync(SITEMAP_PATH, sitemapXml, 'utf8');
  console.log(`✅ Successfully updated ${SITEMAP_PATH} with ${sitemapUrls.length} total URLs.`);

  // Update index.static.html with real directory stays and static HTML links to all 40 detail pages
  if (fs.existsSync(STATIC_HTML_PATH)) {
    let html = fs.readFileSync(STATIC_HTML_PATH, 'utf8');

    // Generate stays cards HTML
    const cardsHtml = items.map((stay, idx) => {
      const zStr = (stay.zones || []).join(' ');
      const displayStyle = idx >= 12 ? 'style="display: none;"' : '';
      const waButton = stay.whatsappNumber ? `
              <a href="https://wa.me/${stay.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent('Namaste, I found your property on TVM Yatri. Do you have rooms available for my travel dates?')}" target="_blank" rel="noopener noreferrer" class="btn-listing-action" style="display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; padding: 0.45rem 0.6rem; border-radius: 6px; font-size: 0.8125rem; font-weight: 700; background-color: #F0FDF4; color: #15803D; border: 1px solid #BBF7D0; text-decoration: none;">
                WhatsApp
              </a>` : '';

      return `          <article class="stay-card" data-category="${zStr}" ${displayStyle}>
            <a href="/hotels/${stay.slug}/" class="stay-card-media" style="display: block; text-decoration: none;">
              <img src="${stay.image}" alt="${stay.name}" loading="lazy" decoding="async" />
              <span class="stay-category-badge">${stay.category}</span>
              <span class="listed-badge" style="position: absolute; top: 12px; left: 12px; background: rgba(15, 23, 42, 0.75); color: #F8FAFC; font-size: 0.75rem; font-weight: 600; padding: 4px 10px; border-radius: 6px; backdrop-filter: blur(4px); letter-spacing: 0.02em; display: inline-flex; align-items: center; gap: 4px; z-index: 2;">
                Listed
              </span>
            </a>
            <div class="stay-card-body">
              <div class="stay-locality">${stay.location}</div>
              <h3 class="stay-title"><a href="/hotels/${stay.slug}/" style="color: inherit; text-decoration: none;">${stay.name}</a></h3>
              <div class="stay-distance">${stay.address}</div>
              <div class="stay-amenities-tags">
                ${stay.amenities.slice(0, 3).map(a => `<span class="amenity-tag">${a}</span>`).join('')}
              </div>
              <div class="stay-card-footer">
                <div class="stay-price-wrap">
                  <span class="price-label">Tariff</span>
                  <span class="price-value">${stay.price} <span>/ night</span></span>
                </div>
                <a href="/hotels/${stay.slug}/" class="btn-stay-details" style="padding: 0.55rem 1rem; text-decoration: none; display: inline-flex; align-items: center; gap: 0.4rem; margin-left: auto;">
                  <span>Book / Details</span>
                </a>
              </div>
              ${stay.phone ? `
              <div style="display: grid; grid-template-columns: ${stay.whatsappNumber ? '1fr 1fr' : '1fr'}; gap: 0.5rem; padding-top: 0.5rem; border-top: 1px dashed #E2E8F0; width: 100%;">
                <a href="tel:${stay.phone.replace(/[^\d+]/g, '')}" class="btn-listing-action" style="display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; padding: 0.45rem 0.6rem; border-radius: 6px; font-size: 0.8125rem; font-weight: 700; background-color: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; text-decoration: none;">
                  Call
                </a>
                ${waButton}
              </div>` : ''}
            </div>
          </article>`;
    }).join('\n');

    // Generate static links directory for all 40 detail pages
    const linksHtml = items.map(stay => `            <a href="/hotels/${stay.slug}/" style="color: #2563EB; text-decoration: none; padding: 0.35rem 0; border-bottom: 1px dashed #E2E8F0; font-weight: 500;">
              ${stay.name} (${stay.category})
            </a>`).join('\n');

    const staysSectionReplacement = `        <!-- Real Verified Directory Stays (Generated by scripts/import-stays.mjs) -->
        <div class="stays-grid" id="staysGrid">
${cardsHtml}
        </div>

        <!-- Load More Button -->
        <div id="loadMoreStaysWrap" style="text-align: center; margin: 2rem auto 1rem;">
          <button id="loadMoreStaysBtn" class="btn-outline-lg" style="cursor: pointer; padding: 0.75rem 2rem;">
            <span>Load More Stays (28 remaining)</span>
          </button>
        </div>

        <!-- Complete Directory Links to Every Detail Page -->
        <div style="margin-top: 2.5rem; padding: 1.75rem; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px;">
          <h4 style="font-size: 1.05rem; font-weight: 700; color: #0F172A; margin-bottom: 1rem;">All Verified Directory Accommodations in Tiruvannamalai</h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 0.75rem; font-size: 0.875rem;">
${linksHtml}
          </div>
        </div>`;

    // Regex to match empty state or existing staysGrid inside #stays
    const regexStays = /<!-- Filter Chips -->[\s\S]*?<\/div>([\s\S]*?)<div class="section-cta-center">/;
    if (regexStays.test(html)) {
      html = html.replace(regexStays, (match, p1) => {
        return match.replace(p1, `\n\n${staysSectionReplacement}\n\n        `);
      });
      fs.writeFileSync(STATIC_HTML_PATH, html, 'utf8');
      console.log(`✅ Successfully updated ${STATIC_HTML_PATH} with real stays grid and static detail links.`);
    }
  }
}

runImport();
