import type { DevLogConfig, Note } from '../types/note';
import { getOgLocale, getShortLangCode, isEnglishLang, normalizeSiteLanguage } from './i18n';
import { extractNoteThumbnail, extractPublicExcerpt } from './markdown';

function setMetaTag(selector: string, attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function syncHreflangTags(shortLang: 'id' | 'en', canonicalUrl: string, enabled: boolean) {
  const existing = document.querySelectorAll<HTMLLinkElement>('link[data-mindlog-hreflang="1"]');
  existing.forEach((el) => el.remove());

  if (!enabled) return;

  const entries: Array<{ hreflang: string; href: string }> = [
    { hreflang: shortLang, href: canonicalUrl },
    { hreflang: 'x-default', href: canonicalUrl },
  ];

  for (const item of entries) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = item.hreflang;
    link.href = item.href;
    link.setAttribute('data-mindlog-hreflang', '1');
    document.head.appendChild(link);
  }
}

export type SeoViewType =
  | 'home'
  | 'note'
  | 'admin'
  | 'guide'
  | 'seo'
  | 'tags'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'contact';

const KNOWN_TOP_ROUTES = new Set<string>([
  'guide',
  'seo',
  'tags',
  'about',
  'privacy',
  'terms',
  'disclaimer',
  'contact',
  'admin',
  'note',
]);

export function resolveSitePathPrefix(baseUrl?: string): string {
  if (baseUrl) {
    try {
      const originFallback = typeof window !== 'undefined' ? window.location.origin : 'https://example.com';
      const parsed = new URL(baseUrl, originFallback);
      const p = parsed.pathname.replace(/\/+$/, '');
      if (p && p !== '/') return p;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    const firstSeg = window.location.pathname.split('/').filter(Boolean)[0];
    if (firstSeg && !KNOWN_TOP_ROUTES.has(firstSeg)) {
      return `/${firstSeg}`;
    }
  }
  return '';
}

export function buildNotePublicUrl(baseUrl: string, slug: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanSlug = encodeURIComponent(slug.trim().replace(/^\/+/, ''));
  return `${cleanBase}/note/${cleanSlug}`;
}

export function buildPagePublicUrl(baseUrl: string, view: Exclude<SeoViewType, 'note'>): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  if (view === 'home') return `${cleanBase}/`;
  return `${cleanBase}/${view}`;
}

export function buildNoteHref(slug: string, baseUrl?: string): string {
  const prefix = resolveSitePathPrefix(baseUrl);
  const cleanSlug = encodeURIComponent(slug.trim().replace(/^\/+/, ''));
  return `${prefix}/note/${cleanSlug}`;
}

export function buildPageHref(view: Exclude<SeoViewType, 'note'>, baseUrl?: string): string {
  const prefix = resolveSitePathPrefix(baseUrl);
  if (view === 'home') return `${prefix}/`;
  return `${prefix}/${view}`;
}

export function isPlainSpaClick(e: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/**
 * Memperbarui <html lang>, hreflang, <title>, meta description, meta robots,
 * OpenGraph (termasuk og:locale), Canonical, dan menyuntikkan <script type="application/ld+json">.
 * Menjamin blok :::locked::: TIDAK PERNAH bocor ke metadata publik.
 */
export function applyAutoSeo(
  config: DevLogConfig,
  options: { note?: Note | null; view?: SeoViewType; notes?: Note[] }
): Record<string, unknown> {
  const baseUrl = (config.site.baseUrl || window.location.origin).replace(/\/+$/, '');
  const siteTitle = config.site.title || 'Mind Log';
  const siteDesc = config.site.description;
  const resolvedLang = normalizeSiteLanguage(config.site.language);
  const shortLang = getShortLangCode(resolvedLang);
  const ogLocale = getOgLocale(resolvedLang);
  const en = isEnglishLang(resolvedLang);

  document.documentElement.lang = shortLang;

  const isAdmin = options.view === 'admin';
  const note = options.note;
  const publishedNotes = (options.notes || []).filter((n) => n.status === 'published');

  let pageTitle = en
    ? `${siteTitle} – Encrypted & SEO-Ready Developer Notes`
    : `${siteTitle} – Catatan Developer Terenkripsi & Ramah SEO`;
  let description = siteDesc;
  let canonicalUrl = buildPagePublicUrl(baseUrl, 'home');
  let robotsContent = 'index, follow';
  let ogType = 'website';
  let schemaType: 'Blog' | 'TechArticle' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'WebPage' = 'Blog';
  let currentBreadcrumbName = en ? 'Home' : 'Beranda';

  if (isAdmin) {
    pageTitle = `Editor Room | ${siteTitle}`;
    robotsContent = 'noindex, nofollow';
    canonicalUrl = buildPagePublicUrl(baseUrl, 'admin');
    schemaType = 'WebPage';
    currentBreadcrumbName = 'Editor Room';
  } else if (options.view === 'guide') {
    pageTitle = en
      ? `Deployment Guide & Architecture | ${siteTitle}`
      : `Panduan Instalasi & Arsitektur | ${siteTitle}`;
    description = en
      ? `Step-by-step guide to deploy ${siteTitle} to GitHub Pages, Cloudflare Pages, and Cloudflare D1.`
      : `Panduan lengkap deploy ${siteTitle} ke GitHub Pages, Cloudflare Pages, dan Cloudflare D1.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'guide');
    schemaType = 'WebPage';
    currentBreadcrumbName = en ? 'Deploy Guide' : 'Panduan Deploy';
  } else if (options.view === 'seo') {
    pageTitle = en
      ? `Sitemap & JSON-LD Inspector | ${siteTitle}`
      : `Generator Sitemap & SEO Inspector | ${siteTitle}`;
    description = en
      ? `Inspect live JSON-LD TechArticle schema, hreflang tags, and sitemap.xml output for ${siteTitle}.`
      : `Inspeksi JSON-LD TechArticle, tag hreflang, dan generator sitemap.xml otomatis untuk Googlebot di ${siteTitle}.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'seo');
    schemaType = 'WebPage';
    currentBreadcrumbName = 'Sitemap & JSON-LD';
  } else if (options.view === 'tags') {
    pageTitle = en ? `Tag Archive | ${siteTitle}` : `Arsip Tag | ${siteTitle}`;
    description = en
      ? `Browse all ${siteTitle} technical notes organized by topic and tags.`
      : `Jelajahi seluruh catatan ${siteTitle} yang dikelompokkan berdasarkan topik dan tag.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'tags');
    schemaType = 'CollectionPage';
    currentBreadcrumbName = en ? 'Tag Archive' : 'Arsip Tag';
  } else if (options.view === 'about') {
    pageTitle = en ? `About Us | ${siteTitle}` : `Tentang Kami | ${siteTitle}`;
    description = config.adsense.aboutBio.slice(0, 158);
    canonicalUrl = buildPagePublicUrl(baseUrl, 'about');
    schemaType = 'AboutPage';
    currentBreadcrumbName = en ? 'About' : 'Tentang';
  } else if (options.view === 'privacy') {
    pageTitle = en ? `Privacy Policy | ${siteTitle}` : `Kebijakan Privasi | ${siteTitle}`;
    description = en
      ? `Privacy Policy, cookie usage, local browser storage, and Google AdSense transparency on ${siteTitle}.`
      : `Kebijakan Privasi, penggunaan cookie, penyimpanan lokal, dan transparansi periklanan Google AdSense di ${siteTitle}.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'privacy');
    schemaType = 'WebPage';
    currentBreadcrumbName = en ? 'Privacy Policy' : 'Kebijakan Privasi';
  } else if (options.view === 'terms') {
    pageTitle = en ? `Terms & Conditions | ${siteTitle}` : `Syarat & Ketentuan | ${siteTitle}`;
    description = en
      ? `Terms and conditions governing content, code snippets, and use of ${siteTitle}.`
      : `Syarat dan ketentuan penggunaan konten, cuplikan kode, serta layanan situs ${siteTitle}.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'terms');
    schemaType = 'WebPage';
    currentBreadcrumbName = en ? 'Terms & Conditions' : 'Syarat & Ketentuan';
  } else if (options.view === 'disclaimer') {
    pageTitle = `Disclaimer | ${siteTitle}`;
    description = en
      ? `Technical information disclaimer, code usage responsibility, and external link transparency on ${siteTitle}.`
      : `Penyangkalan informasi teknis, tanggung jawab penggunaan kode, dan transparansi tautan pada ${siteTitle}.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'disclaimer');
    schemaType = 'WebPage';
    currentBreadcrumbName = 'Disclaimer';
  } else if (options.view === 'contact') {
    pageTitle = en ? `Contact Us | ${siteTitle}` : `Hubungi Kami | ${siteTitle}`;
    description = en
      ? `Official contact channels, publisher details, and correspondence information for ${siteTitle}.`
      : `Informasi kontak resmi, lokasi, dan saluran korespondensi pengelola ${siteTitle}.`;
    canonicalUrl = buildPagePublicUrl(baseUrl, 'contact');
    schemaType = 'ContactPage';
    currentBreadcrumbName = en ? 'Contact' : 'Kontak';
  } else if (note) {
    pageTitle = `${note.title} | ${siteTitle}`;
    description = note.summary?.trim() || extractPublicExcerpt(note.contentMd, 158) || siteDesc;
    canonicalUrl = buildNotePublicUrl(baseUrl, note.slug);
    ogType = 'article';
    robotsContent = note.status === 'published' ? 'index, follow' : 'noindex, nofollow';
    schemaType = 'TechArticle';
    currentBreadcrumbName = note.title;
  }

  document.title = pageTitle;
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[name="robots"]', 'name', 'robots', robotsContent);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
  setMetaTag('meta[property="og:locale"]', 'property', 'og:locale', ogLocale);
  setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', siteTitle);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setLinkTag('canonical', canonicalUrl);
  syncHreflangTags(shortLang, canonicalUrl, robotsContent === 'index, follow');

  const homeUrl = buildPagePublicUrl(baseUrl, 'home');
  const siteAuthor = config.site.author || 'Developer Owner';
  const publisherObj = {
    '@type': 'Organization',
    name: siteTitle,
    url: homeUrl,
  };

  const toPostSchema = (item: Note) => {
    const postUrl = buildNotePublicUrl(baseUrl, item.slug);
    const thumb = extractNoteThumbnail(item);
    return {
      '@type': 'BlogPosting',
      headline: item.title,
      description: item.summary?.trim() || extractPublicExcerpt(item.contentMd, 158) || siteDesc,
      url: postUrl,
      mainEntityOfPage: postUrl,
      datePublished: item.createdAt,
      dateModified: item.updatedAt,
      inLanguage: resolvedLang,
      author: {
        '@type': 'Person',
        name: item.author || siteAuthor,
      },
      publisher: publisherObj,
      keywords: item.tags.join(', '),
      ...(thumb && !thumb.startsWith('data:') ? { image: thumb } : {}),
      isAccessibleForFree: true,
    };
  };

  const frontpageNavPages: Array<{ view: Exclude<SeoViewType, 'note' | 'home' | 'admin'>; name: string }> = [
    { view: 'tags', name: en ? 'Tag Archive' : 'Arsip Tag' },
    { view: 'about', name: en ? 'About Us' : 'Tentang Kami' },
    { view: 'privacy', name: en ? 'Privacy Policy' : 'Kebijakan Privasi' },
    { view: 'terms', name: en ? 'Terms & Conditions' : 'Syarat & Ketentuan' },
    { view: 'disclaimer', name: 'Disclaimer' },
    { view: 'contact', name: en ? 'Contact' : 'Kontak' },
    { view: 'guide', name: en ? 'Deploy Guide' : 'Panduan Deploy' },
    { view: 'seo', name: 'Sitemap & JSON-LD' },
  ];

  let jsonLd: Record<string, unknown>;

  if (note) {
    const thumb = extractNoteThumbnail(note);
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          '@id': `${canonicalUrl}#article`,
          headline: note.title,
          description,
          url: canonicalUrl,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
          },
          datePublished: note.createdAt,
          dateModified: note.updatedAt,
          inLanguage: resolvedLang,
          author: {
            '@type': 'Person',
            name: note.author || siteAuthor,
          },
          publisher: publisherObj,
          keywords: note.tags.join(', '),
          ...(thumb && !thumb.startsWith('data:') ? { image: thumb } : {}),
          isAccessibleForFree: true,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: en ? 'Home' : 'Beranda',
              item: homeUrl,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: note.title,
              item: canonicalUrl,
            },
          ],
        },
      ],
    };
  } else if (options.view === 'home' || !options.view) {
    const allFrontpageItems = [
      ...publishedNotes.map((n) => ({
        name: n.title,
        url: buildNotePublicUrl(baseUrl, n.slug),
      })),
      ...frontpageNavPages.map((p) => ({
        name: p.name,
        url: buildPagePublicUrl(baseUrl, p.view),
      })),
    ];

    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${homeUrl}#website`,
          name: siteTitle,
          description: siteDesc,
          url: homeUrl,
          inLanguage: resolvedLang,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${homeUrl}?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'Blog',
          '@id': `${homeUrl}#blog`,
          name: pageTitle,
          description,
          url: homeUrl,
          inLanguage: resolvedLang,
          author: {
            '@type': 'Person',
            name: siteAuthor,
          },
          publisher: publisherObj,
          blogPost: publishedNotes.map(toPostSchema),
        },
        {
          '@type': 'ItemList',
          '@id': `${homeUrl}#frontpage-urls`,
          name: en ? 'Frontpage Crawl Index' : 'Daftar URL Publik Beranda',
          numberOfItems: allFrontpageItems.length,
          itemListElement: allFrontpageItems.map((entry, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: entry.name,
            url: entry.url,
          })),
        },
      ],
    };
  } else {
    const pageEntity: Record<string, unknown> = {
      '@type': schemaType,
      '@id': `${canonicalUrl}#webpage`,
      name: pageTitle,
      description,
      url: canonicalUrl,
      inLanguage: resolvedLang,
      author: {
        '@type': 'Person',
        name: siteAuthor,
      },
      publisher: publisherObj,
    };

    if (options.view === 'tags' && publishedNotes.length > 0) {
      pageEntity.mainEntity = {
        '@type': 'ItemList',
        numberOfItems: publishedNotes.length,
        itemListElement: publishedNotes.map((n, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: n.title,
          url: buildNotePublicUrl(baseUrl, n.slug),
        })),
      };
    }

    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        pageEntity,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: en ? 'Home' : 'Beranda',
              item: homeUrl,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: currentBreadcrumbName,
              item: canonicalUrl,
            },
          ],
        },
      ],
    };
  }

  let ldScript = document.getElementById('devlog-jsonld') as HTMLScriptElement | null;
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'devlog-jsonld';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(jsonLd, null, 2);

  return jsonLd;
}

export function generateSitemapXml(notes: Note[], baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const published = notes.filter((n) => n.status === 'published');
  const today = new Date().toISOString().split('T')[0];

  const staticPages = [
    { loc: `${cleanBase}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `${cleanBase}/tags`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${cleanBase}/about`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${cleanBase}/privacy`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${cleanBase}/terms`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${cleanBase}/disclaimer`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${cleanBase}/contact`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${cleanBase}/guide`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${cleanBase}/seo`, changefreq: 'weekly', priority: '0.5' },
  ];

  const urls = [
    ...staticPages.map(
      (p) =>
        `  <url>\n    <loc>${escapeXml(p.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
    ),
    ...published.map((n) => {
      const lastmod = (n.updatedAt || today).split('T')[0];
      const loc = buildNotePublicUrl(cleanBase, n.slug);
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
    }),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function generateRobotsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${cleanBase}/sitemap.xml\n`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
