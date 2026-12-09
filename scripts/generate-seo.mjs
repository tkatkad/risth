#!/usr/bin/env node
/**
 * Skrip pembantu build-time untuk menghasilkan public/sitemap.xml dan public/robots.txt
 * dari seluruh file Markdown di folder content/notes (Mode A: GitHub Repo Only).
 *
 * Cara menjalankan:
 *   SITE_BASE_URL="https://username.github.io/devlog-vault" node scripts/generate-seo.mjs
 */
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const notesDir = path.join(rootDir, 'content', 'notes');
const publicDir = path.join(rootDir, 'public');
const baseUrl = (process.env.SITE_BASE_URL || '').replace(/\/+$/, '');

function parseMeta(raw, fallbackSlug) {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/);
  if (!match) return { slug: fallbackSlug, status: 'published', updatedAt: new Date().toISOString() };
  const lines = match[1].split('\n');
  const meta = {};
  for (const line of lines) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kv) {
      meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
    }
  }
  return {
    slug: meta.slug || fallbackSlug,
    status: meta.status || 'published',
    updatedAt: meta.updatedAt || new Date().toISOString(),
  };
}

const urls = [];
const today = new Date().toISOString().split('T')[0];

urls.push({ loc: `${baseUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' });
for (const view of ['tags', 'about', 'privacy', 'terms', 'disclaimer', 'contact', 'guide', 'seo']) {
  urls.push({
    loc: `${baseUrl}/${view}`,
    lastmod: today,
    changefreq: view === 'tags' || view === 'seo' ? 'weekly' : 'monthly',
    priority: view === 'tags' ? '0.7' : view === 'about' || view === 'contact' ? '0.6' : '0.5',
  });
}

if (fs.existsSync(notesDir)) {
  const files = fs.readdirSync(notesDir).filter((f) => f.endsWith('.md'));
  for (const file of files) {
    const raw = fs.readFileSync(path.join(notesDir, file), 'utf8');
    const meta = parseMeta(raw, file.replace(/\.md$/, ''));
    if (meta.status === 'published') {
      urls.push({
        loc: `${baseUrl}/note/${encodeURIComponent(meta.slug)}`,
        lastmod: String(meta.updatedAt).split('T')[0],
        changefreq: 'weekly',
        priority: '0.8',
      });
    }
  }
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${baseUrl}/sitemap.xml
`;

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');
console.log(`Generated sitemap.xml (${urls.length} URLs) and robots.txt in public/`);
