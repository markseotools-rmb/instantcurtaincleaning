import type { APIRoute } from 'astro';
import { getAllSuburbs, getPublishedPageUrls } from '../../lib/data';

export const GET: APIRoute = () => {
  const suburbs = getAllSuburbs();
  const published = getPublishedPageUrls();

  const payload = suburbs.map((s) => ({
    suburb: s.Suburb,
    state: s.State,
    region: s.Region,
    postcode: s.Postcode,
    url: s.URL,
    parentHub: s['Parent hub'],
    published: published.has(s.URL),
    parentPublished: published.has(s['Parent hub']),
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
