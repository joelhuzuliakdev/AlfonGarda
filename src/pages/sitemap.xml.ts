import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { absoluteUrl } from '@/config/site';
import { getPublishedSlugs } from '@/lib/projects';
import { PUBLIC_CACHE } from '@/lib/utils';

export const prerender = false;

const STATIC_PAGES: { path: string; priority: string; changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/proyectos', priority: '0.9', changefreq: 'weekly' },
  { path: '/servicios', priority: '0.8', changefreq: 'monthly' },
  { path: '/sobre-mi', priority: '0.7', changefreq: 'monthly' },
  { path: '/contacto', priority: '0.7', changefreq: 'yearly' },
];

const xmlEscape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async () => {
  const [projects, articles] = await Promise.all([
    getPublishedSlugs(),
    getCollection('articulos', ({ data }) => !data.draft),
  ]);

  const urls = [
    ...STATIC_PAGES.map((p) => ({ loc: absoluteUrl(p.path), changefreq: p.changefreq, priority: p.priority, lastmod: undefined as string | undefined })),
    ...projects.map((p) => ({
      loc: absoluteUrl(`/proyectos/${p.slug}`),
      lastmod: p.updated_at.slice(0, 10),
      changefreq: 'monthly',
      priority: '0.8',
    })),
    ...(articles.length ? [{ loc: absoluteUrl('/articulos'), changefreq: 'weekly', priority: '0.6', lastmod: undefined }] : []),
    ...articles.map((a) => ({
      loc: absoluteUrl(`/articulos/${a.id}`),
      lastmod: (a.data.updated ?? a.data.date).toISOString().slice(0, 10),
      changefreq: 'yearly',
      priority: '0.6',
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': PUBLIC_CACHE },
  });
};
