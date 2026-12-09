import { Check, Copy, Download, FileCode2, Globe, Languages } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getOgLocale,
  getShortLangCode,
  isEnglishLang,
  normalizeSiteLanguage,
} from '../lib/i18n';
import { generateRobotsTxt, generateSitemapXml } from '../lib/seo';
import type { DevLogConfig, Note } from '../types/note';

interface SeoInspectorViewProps {
  config: DevLogConfig;
  notes: Note[];
  currentJsonLd: Record<string, unknown>;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function SeoInspectorView({ config, notes, currentJsonLd }: SeoInspectorViewProps) {
  const [copiedType, setCopiedType] = useState<'sitemap' | 'robots' | 'jsonld' | 'hreflang' | null>(null);
  const baseUrl = (config.site.baseUrl || window.location.origin).replace(/\/+$/, '');
  const en = isEnglishLang(config.site.language);
  const resolvedLang = normalizeSiteLanguage(config.site.language);
  const shortLang = getShortLangCode(resolvedLang);
  const ogLocale = getOgLocale(resolvedLang);

  const sitemapXml = useMemo(() => generateSitemapXml(notes, baseUrl), [notes, baseUrl]);
  const robotsTxt = useMemo(() => generateRobotsTxt(baseUrl), [baseUrl]);
  const jsonLdPretty = useMemo(() => JSON.stringify(currentJsonLd, null, 2), [currentJsonLd]);
  const hreflangHeadPreview = useMemo(
    () =>
      `<html lang="${shortLang}">\n<meta property="og:locale" content="${ogLocale}" />\n<link rel="canonical" href="${baseUrl}/" />\n<link rel="alternate" hreflang="${shortLang}" href="${baseUrl}/" />\n<link rel="alternate" hreflang="x-default" href="${baseUrl}/" />`,
    [shortLang, ogLocale, baseUrl]
  );

  const publishedCount = notes.filter((n) => n.status === 'published').length;

  const handleCopy = async (type: 'sitemap' | 'robots' | 'jsonld' | 'hreflang', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <header className="mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
          Auto-SEO Engine · Schema.org TechArticle · Googlebot Ready
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
          {en ? 'Sitemap Generator & JSON-LD Inspector' : 'Generator Sitemap & Inspeksi JSON-LD'}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          {en ? (
            <>
              Every public note automatically injects Open Graph metadata, active <code className="font-mono text-xs">hreflang</code>, and <code className="font-mono text-xs">TechArticle</code> JSON-LD (<code className="font-mono text-xs">inLanguage: &quot;{resolvedLang}&quot;</code>) without ever leaking encrypted blocks.
            </>
          ) : (
            <>
              Setiap catatan publik otomatis menyuntikkan metadata Open Graph, tag <code className="font-mono text-xs">hreflang</code>, dan skema{' '}
              <code className="font-mono text-xs">TechArticle</code> (<code className="font-mono text-xs">inLanguage: &quot;{resolvedLang}&quot;</code>) tanpa membocorkan isi blok terenkripsi.
            </>
          )}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? 'Detected Domain' : 'Domain Terdeteksi'}
          </p>
          <p className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
            {baseUrl}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? 'Active Language / hreflang' : 'Bahasa Aktif / hreflang'}
          </p>
          <p className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
            {resolvedLang} ({shortLang})
          </p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? 'URLs Indexed in Sitemap' : 'URL Terindeks di Sitemap'}
          </p>
          <p className="mt-1 text-xl font-display font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {publishedCount + 9} URL
          </p>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? 'Crawler Mode' : 'Mode Crawler'}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {config.storageMode === 'd1'
              ? en
                ? 'Dynamic via Cloudflare Worker'
                : 'Dinamis via Cloudflare Worker'
              : en
              ? 'Static / GitHub Commit'
              : 'Statis / GitHub Commit'}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Active hreflang & HTML Locale Tags */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                {en
                  ? 'Active HTML lang, og:locale & hreflang Tags'
                  : 'Tag HTML lang, og:locale & hreflang Aktif'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('hreflang', hreflangHeadPreview)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {copiedType === 'hreflang' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedType === 'hreflang' ? (en ? 'Copied' : 'Tersalin') : en ? 'Copy' : 'Salin'}</span>
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto bg-slate-50 dark:bg-[#0B1120]">
            {hreflangHeadPreview}
          </pre>
        </section>

        {/* Sitemap XML */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                {en
                  ? 'sitemap.xml (Auto-generated from Published Notes & Legal Pages)'
                  : 'sitemap.xml (Otomatis dari Catatan Published & Halaman Legal)'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('sitemap', sitemapXml)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedType === 'sitemap' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedType === 'sitemap' ? (en ? 'Copied' : 'Tersalin') : en ? 'Copy XML' : 'Salin XML'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('sitemap.xml', sitemapXml, 'application/xml')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600 hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{en ? 'Download sitemap.xml' : 'Unduh sitemap.xml'}</span>
              </button>
            </div>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto bg-slate-50 dark:bg-[#0B1120] max-h-72">
            {sitemapXml}
          </pre>
        </section>

        {/* robots.txt */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
                robots.txt
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('robots', robotsTxt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedType === 'robots' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedType === 'robots' ? (en ? 'Copied' : 'Tersalin') : en ? 'Copy' : 'Salin'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('robots.txt', robotsTxt, 'text/plain')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600 hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{en ? 'Download robots.txt' : 'Unduh robots.txt'}</span>
              </button>
            </div>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto bg-slate-50 dark:bg-[#0B1120]">
            {robotsTxt}
          </pre>
        </section>

        {/* Live JSON-LD */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
              {en ? 'Active JSON-LD on This Page' : 'JSON-LD Aktif di Halaman Ini'}
            </h2>
            <button
              type="button"
              onClick={() => handleCopy('jsonld', jsonLdPretty)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {copiedType === 'jsonld' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedType === 'jsonld' ? (en ? 'Copied' : 'Tersalin') : en ? 'Copy JSON-LD' : 'Salin JSON-LD'}</span>
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto bg-slate-50 dark:bg-[#0B1120]">
            {jsonLdPretty}
          </pre>
        </section>
      </div>
    </main>
  );
}
