import type { APIRoute } from 'astro';
import { getCorePages } from '../lib/data';
import { buildAbsoluteUrl } from '../lib/schema';

export const GET: APIRoute = () => {
  // Per Master Prompt section 3 & QA Checklist 11: sitemap includes published pages only (excluding /thank-you/)
  const publishedCore = getCorePages().filter(
    (p) => p.Status.trim().toLowerCase() === 'publish' && p.URL !== '/thank-you/'
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publishedCore
  .map(
    (p) => `  <url>
    <loc>${buildAbsoluteUrl(p.URL)}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
