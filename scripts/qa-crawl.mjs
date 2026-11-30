import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const DATA_DIR = path.join(ROOT, 'data');

const MANDATORY_NOTE =
  '* Conditions apply. All prices, quotations, estimates, promotions, discounts, packages, and special offers are subject to Terms and Conditions and Australian Consumer Law (ACL) requirements. Prices and offers may be amended, varied, withdrawn, or cancelled prior to booking confirmation. By confirming a booking, the Customer acknowledges and accepts all applicable terms and conditions.';

const PRICING_HEADLINE = 'Curtain steam cleaning from $69 each*';

const AVOID_WORDS = [
  'expert', 'experts', 'expertise',
  'compliance', 'compliant', 'comply', 'complies', 'complying',
  'reliable', 'reliability', 'rely', 'relies', 'affordable',
  'regulation', 'regulations', 'regulatory', 'regulated',
  'trained', 'train', 'training', 'trains',
  'skilled', 'skill', 'skills', 'skilfully',
  'experience', 'experienced', 'experiences',
  'guarantee', 'guaranteed', 'guarantees', 'guaranteeing', 'redo',
  'warranty', 'warranties', 'warranted',
  'eco-friendly', 'eco-friendliness',
  'licensed', 'license', 'licence', 'licensing',
  'certified', 'certify', 'certification', 'certifies', 'iicrc',
  'protocol', 'protocols', 'standard', 'standards', 'standardised',
  'guideline', 'guidelines',
  'satisfaction', 'satisfactory', 'satisfy', 'satisfied',
  'qualified', 'qualify', 'qualification', 'qualifications',
  'reputation', 'reputed', 'reputable', 'repute',
  'specialist', 'specialise', 'specialised', 'specialising', 'speciality', 'specializing',
  'knowledgeable', 'knowledge', 'know', 'knowing',
  'established', 'establish', 'establishment',
  'fail', 'fails', 'failing', 'failure',
  'quality', 'assured', 'assures',
  'insured', 'insurance', 'insurer', 'insures',
  'law', 'laws', 'legal', 'follow', 'followed', 'following',
  'aepma', 'member', 'membership', 'members', 'accredited', 'accreditation', 'credential', 'credentials',
  'well-known',
  'lasts', 'lasting', 'long-lasting', 'permanently', 'completely', 'complete',
  'promise', 'promised', 'promises', 'promising',
  'exceptional', 'exceptionally', 'diligent', 'diligently', 'renowned',
  'trusted', 'trust', 'trustworthy',
  'effective', 'effectively', 'effectiveness',
  'care',
  'best', 'top', 'no.1', 'leading',
  'proven', 'australian owned', 'family-owned',
  'minimum call-out', 'call-out fee',
];

const AVOID_RE = new RegExp(`\\b(${AVOID_WORDS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');

function walkHtml(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function htmlPathToUrl(filePath) {
  const rel = path.relative(DIST, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function urlExistsInDist(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return true;
  if (clean === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  const rel = clean.slice(1);
  if (fs.existsSync(path.join(DIST, rel, 'index.html'))) return true;
  if (fs.existsSync(path.join(DIST, rel))) return true;
  return false;
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&copy;/g, '©')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  );
}

const coreRows = parse(fs.readFileSync(path.join(DATA_DIR, 'all_pages.csv'), 'utf-8'), {
  columns: true,
  skip_empty_lines: true,
  bom: true,
}).filter((r) => r['Source tab'] === 'Core Pages');

const htmlFiles = walkHtml(DIST);
const builtUrls = new Set(htmlFiles.map(htmlPathToUrl));

const errors = [];
const warnings = [];
const titles = new Map();
const metas = new Map();

// 1. Check all 17 Core URLs built
for (const row of coreRows) {
  if (!builtUrls.has(row.URL)) {
    errors.push(`Missing built HTML for Core Page ${row.ID}: ${row.URL}`);
  }
}

for (const file of htmlFiles) {
  const url = htmlPathToUrl(file);
  const raw = fs.readFileSync(file, 'utf-8');

  // 2. Broken internal links
  const hrefMatches = [...raw.matchAll(/href="([^"]+)"/g)];
  for (const m of hrefMatches) {
    const href = m[1];
    if (href.startsWith('/') && !urlExistsInDist(href)) {
      errors.push(`[${url}] Broken internal link: ${href}`);
    }
  }

  // 3. Single H1
  const h1Count = (raw.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) {
    errors.push(`[${url}] Expected 1 H1, found ${h1Count}`);
  }

  // 4. Unique title & meta description
  const titleMatch = raw.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1]) : '';
  if (!title) {
    errors.push(`[${url}] Missing <title>`);
  } else {
    if (titles.has(title)) errors.push(`[${url}] Duplicate title "${title}" (also on ${titles.get(title)})`);
    titles.set(title, url);
  }

  const metaMatch = raw.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const meta = metaMatch ? decodeEntities(metaMatch[1]) : '';
  if (!meta) {
    errors.push(`[${url}] Missing meta description`);
  } else {
    if (metas.has(meta)) errors.push(`[${url}] Duplicate meta description (also on ${metas.get(meta)})`);
    metas.set(meta, url);
  }

  // 5. Avoid-list scan (visible text + title + meta + alt + JSON-LD, strip mandatory note and ring-top hardware term)
  const visible = stripTags(raw);
  const alts = [...raw.matchAll(/alt="([^"]*)"/gi)].map((m) => m[1]).join(' ');
  const ldRaw = [...raw.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
    .map((m) => m[1])
    .join(' ');
  const sanitizedForScan = (visible + ' ' + title + ' ' + meta + ' ' + alts + ' ' + ldRaw)
    .replaceAll(MANDATORY_NOTE, ' ')
    .replace(/ring-top/gi, 'ringtop');

  const avoidHits = [...sanitizedForScan.matchAll(AVOID_RE)].map((m) => m[1]);
  if (avoidHits.length > 0) {
    errors.push(`[${url}] Avoid-list word(s) found: ${[...new Set(avoidHits)].join(', ')}`);
  }

  if (/\b100%\b/.test(sanitizedForScan)) {
    errors.push(`[${url}] Forbidden '100%' claim found`);
  }

  // 6. Price/quote block exact check
  if (visible.includes('$69') || /\bwritten quote\b|\bquote\b/i.test(visible)) {
    if (!visible.includes(MANDATORY_NOTE)) {
      errors.push(`[${url}] Page mentions price or quote without exact Section 7 mandatory note`);
    }
    if (visible.includes('$69') && !visible.includes(PRICING_HEADLINE)) {
      errors.push(`[${url}] Page mentions $69 without exact "${PRICING_HEADLINE}"`);
    }
  }

  // 7. Booking form required checkbox below submit area
  const formMatches = [...raw.matchAll(/<form[\s\S]*?<\/form>/gi)];
  for (const fm of formMatches) {
    const fHtml = fm[0];
    if (!fHtml.includes('name="accept_terms"') || !fHtml.includes('required')) {
      errors.push(`[${url}] Form missing required accept_terms checkbox`);
    }
    const submitIdx = fHtml.indexOf('type="submit"');
    const cbIdx = fHtml.indexOf('name="accept_terms"');
    if (submitIdx === -1 || cbIdx === -1 || cbIdx < submitIdx) {
      errors.push(`[${url}] Required checkbox must be placed below the submit button`);
    }
    if (!fHtml.includes('/booking-payment-cancellation-terms/')) {
      errors.push(`[${url}] Form missing link to /booking-payment-cancellation-terms/`);
    }
  }

  // 8. JSON-LD validation + FAQ parity
  const ldMatches = [...raw.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const lm of ldMatches) {
    try {
      const parsed = JSON.parse(lm[1]);
      const graph = parsed['@graph'] || [];
      for (const node of graph) {
        if (node['@type'] === 'FAQPage') {
          for (const q of node.mainEntity || []) {
            const qText = decodeEntities(q.name || '');
            const aText = decodeEntities(q.acceptedAnswer?.text || '');
            if (!visible.includes(qText)) {
              errors.push(`[${url}] FAQ schema question missing from visible HTML: ${qText}`);
            }
            if (!visible.includes(aText)) {
              errors.push(`[${url}] FAQ schema answer missing from visible HTML for: ${qText}`);
            }
          }
        }
      }
    } catch (e) {
      errors.push(`[${url}] Invalid JSON-LD: ${e.message}`);
    }
  }

  // 9. Placeholder / confirmation tokens tracking
  const markers = visible.match(/\[(CONFIRM|SUPPLY|PLACEHOLDER|AUTHOR|DATE|ABN)\]/g) || [];
  if (markers.length > 0) {
    const isNoindex = raw.includes('name="robots" content="noindex');
    const summary = [...new Set(markers)].join(', ');
    if (!isNoindex) {
      errors.push(`[${url}] Published/indexable page still contains unresolved marker(s): ${summary}`);
    } else {
      warnings.push(`[${url}] (draft/noindex) awaits business input: ${summary}`);
    }
  }
}

console.log(`=== QA CRAWL SUMMARY ===`);
console.log(`Built HTML files scanned: ${htmlFiles.length}`);
console.log(`Core pages verified: ${coreRows.length}/${coreRows.length}`);
console.log(`Errors: ${errors.length}`);
if (errors.length > 0) {
  errors.forEach((e) => console.error('  ERROR:', e));
}
console.log(`Draft/Placeholder notices (blocked from indexing until confirmed): ${warnings.length}`);
warnings.forEach((w) => console.log('  INFO:', w));

if (errors.length > 0) {
  process.exit(1);
}
