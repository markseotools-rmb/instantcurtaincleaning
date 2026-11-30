import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';

export interface PageRecord {
  ID: string;
  'Source tab': string;
  URL: string;
  'Page type': string;
  'Build wave': string;
  Region: string;
  Name: string;
  Postcode: string;
  Status: string;
  'Local note': string;
  H1: string;
  'SEO title': string;
  'Title chars': string;
  'Meta description': string;
  'Meta chars': string;
  'Primary keyword': string;
  Angle: string;
  S1: string;
  S2: string;
  S3: string;
  S4: string;
  S5: string;
  S6: string;
  S7: string;
  S8: string;
  S9: string;
  'JSON-LD schema': string;
  'Image plan': string;
  'Publish gate': string;
  'Nearby links check': string;
  'URL source': string;
}

export interface SuburbRecord {
  State: string;
  Region: string;
  Suburb: string;
  Postcode: string;
  URL: string;
  'Parent hub': string;
  'Build decision': string;
  'Bookings 2025 (internal)': string;
  'Curtain bookings all-time (internal)': string;
  'In serviceable list?': string;
  Reason: string;
  Source: string;
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  curtainType: string;
  state: string;
  suburb: string;
  beforeSrc: string;
  afterSrc: string;
  alt: string;
}

export interface CrmReviewItem {
  id: string;
  name: string;
  suburb: string;
  state: string;
  date: string;
  quote: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');

let cachedPages: PageRecord[] | null = null;
let cachedSuburbs: SuburbRecord[] | null = null;
let loggedCounts = false;

function readCsvFile<T>(filename: string): T[] {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return parse(raw, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
  }) as T[];
}

export function getAllPages(): PageRecord[] {
  if (!cachedPages) {
    cachedPages = readCsvFile<PageRecord>('all_pages.csv');
  }
  if (!loggedCounts && cachedSuburbs) {
    console.log(`[data] Loaded ${cachedPages.length} rows from all_pages.csv and ${cachedSuburbs.length} rows from all_suburbs.csv`);
    loggedCounts = true;
  }
  return cachedPages;
}

export function getAllSuburbs(): SuburbRecord[] {
  if (!cachedSuburbs) {
    cachedSuburbs = readCsvFile<SuburbRecord>('all_suburbs.csv');
  }
  if (!loggedCounts && cachedPages) {
    console.log(`[data] Loaded ${cachedPages.length} rows from all_pages.csv and ${cachedSuburbs.length} rows from all_suburbs.csv`);
    loggedCounts = true;
  }
  return cachedSuburbs;
}

export function getCorePages(): PageRecord[] {
  const pages = getAllPages();
  getAllSuburbs();
  return pages.filter((p) => p['Source tab'] === 'Core Pages');
}

export function getPageByUrl(url: string): PageRecord | undefined {
  return getAllPages().find((p) => p.URL === url);
}

export function getStateAndRegionHubs(): PageRecord[] {
  return getAllPages().filter((p) => p['Source tab'] === 'State & Region Hubs');
}

export function getBlogPlans(): PageRecord[] {
  return getAllPages().filter((p) => p['Source tab'] === 'Blog Plan');
}

export const PHASE1_CORE_URLS = new Set<string>([
  '/',
  '/curtain-cleaning/',
  '/services/onsite-curtain-cleaning/',
  '/services/curtain-types/',
  '/pricing/',
  '/how-it-works/',
  '/gallery/',
  '/reviews/',
  '/about-us/',
  '/contact/',
  '/faqs/',
  '/blog/',
  '/terms-and-conditions/',
  '/privacy-policy/',
  '/disclaimer/',
  '/booking-payment-cancellation-terms/',
  '/thank-you/',
]);

export function getPublishedPageUrls(): Set<string> {
  const pages = getAllPages();
  return new Set(pages.filter((p) => p.Status.trim().toLowerCase() === 'publish').map((p) => p.URL));
}

export function isRouteAvailable(url: string): boolean {
  if (process.env.SITE_ENV === 'production') {
    return getPublishedPageUrls().has(url);
  }
  return PHASE1_CORE_URLS.has(url) || getPublishedPageUrls().has(url);
}

export function getGalleryItems(): GalleryMediaItem[] {
  // Real before/after photos only; return empty until business supplies real assets
  return [];
}

export function getReviews(): CrmReviewItem[] {
  // Real CRM reviews only; return empty until CRM review records are supplied
  return [];
}
