import type { DevLogConfig, Note } from '../types/note';
import { isEnglishLang } from './i18n';
import { extractPublicExcerpt } from './markdown';

export interface ParsedPublisherId {
  caPub: string; // ca-pub-1234567890123456
  pubOnly: string; // pub-1234567890123456
}

export interface AdSenseAuditItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'action';
  detail: string;
}

export function normalizePublisherId(raw: string): ParsedPublisherId | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;

  const digitsMatch = cleaned.match(/^(?:ca-)?pub-(\d{10,20})$/);
  if (!digitsMatch) return null;

  const digits = digitsMatch[1];
  return {
    caPub: `ca-pub-${digits}`,
    pubOnly: `pub-${digits}`,
  };
}

export function generateAdsTxt(publisherId: string): string {
  const parsed = normalizePublisherId(publisherId);
  if (!parsed) {
    return `# Belum ada Publisher ID AdSense yang valid.\n# Isi Publisher ID (misal ca-pub-1234567890123456) di Editor Room -> AdSense & Legal.\n# google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\n`;
  }
  return `google.com, ${parsed.pubOnly}, DIRECT, f08c47fec0942fa0\n`;
}

/**
 * Menyuntikkan meta google-adsense-account dan script adsbygoogle.js
 * HANYA pada halaman publik ketika Publisher ID valid dan diaktifkan oleh Admin.
 */
export function syncAdSenseHeadTags(config: DevLogConfig, isPublicIndexablePage: boolean): void {
  if (typeof document === 'undefined') return;

  const parsed = normalizePublisherId(config.adsense.publisherId);
  const shouldInject =
    isPublicIndexablePage && Boolean(parsed) && config.adsense.enableVerificationScript;

  const existingMeta = document.querySelector<HTMLMetaElement>('meta[name="google-adsense-account"]');
  const existingScript = document.getElementById('mindlog-adsense-script');

  if (!shouldInject || !parsed) {
    existingMeta?.remove();
    existingScript?.remove();
    return;
  }

  let meta = existingMeta;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'google-adsense-account';
    document.head.appendChild(meta);
  }
  meta.content = parsed.caPub;

  const expectedSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${parsed.caPub}`;
  if (!existingScript || existingScript.getAttribute('src') !== expectedSrc) {
    existingScript?.remove();
    const script = document.createElement('script');
    script.id = 'mindlog-adsense-script';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = expectedSrc;
    document.head.appendChild(script);
  }
}

/**
 * Mengaudit kesiapan situs secara riil berdasarkan prasyarat persetujuan Google AdSense.
 */
export function auditAdSenseReadiness(config: DevLogConfig, notes: Note[]): AdSenseAuditItem[] {
  const published = notes.filter((n) => n.status === 'published');
  const wordCounts = published.map((n) => {
    const publicText = extractPublicExcerpt(n.contentMd, 50_000);
    return publicText.split(/\s+/).filter(Boolean).length;
  });

  const avgWords =
    wordCounts.length > 0
      ? Math.round(wordCounts.reduce((sum, c) => sum + c, 0) / wordCounts.length)
      : 0;
  const thinPosts = wordCounts.filter((w) => w < 200).length;

  const baseUrl = config.site.baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  const isCustomDomain =
    Boolean(baseUrl) &&
    !baseUrl.includes('localhost') &&
    !baseUrl.includes('127.0.0.1') &&
    !baseUrl.includes('.github.io') &&
    !baseUrl.includes('.pages.dev') &&
    !baseUrl.includes('.run.app');

  const hasValidEmail =
    Boolean(config.adsense.contactEmail.trim()) &&
    !config.adsense.contactEmail.includes('example.com') &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.adsense.contactEmail.trim());

  const parsedPub = normalizePublisherId(config.adsense.publisherId);
  const en = isEnglishLang(config.site.language);

  if (en) {
    return [
      {
        id: 'trust-pages',
        label: 'Required Trust Pages (About, Privacy, Terms, Disclaimer, Contact)',
        status: 'pass',
        detail:
          'All five compliance pages are generated automatically, linked in the footer, indexed by search crawlers, and included in sitemap.xml.',
      },
      {
        id: 'contact-identity',
        label: 'Publisher Identity, Email & Official Contact',
        status: hasValidEmail ? 'pass' : 'warn',
        detail: hasValidEmail
          ? `Using active contact email: ${config.adsense.contactEmail}${config.adsense.contactPhone ? ` · WhatsApp/Phone: ${config.adsense.contactPhone}` : ''}`
          : `Email is still a placeholder (${config.adsense.contactEmail}). Replace it with your active email before applying for AdSense.${config.adsense.contactPhone ? ` (Default WhatsApp/Phone active: ${config.adsense.contactPhone})` : ''}`,
      },
      {
        id: 'published-volume',
        label: 'Published Article Volume (Recommended >= 12–15 posts)',
        status: published.length >= 12 ? 'pass' : published.length >= 6 ? 'warn' : 'action',
        detail: `Currently ${published.length} published notes. Google AdSense typically expects at least 12–15 original indexed articles.`,
      },
      {
        id: 'content-depth',
        label: 'Public Content Depth (Anti Thin-Content)',
        status: avgWords >= 300 && thinPosts === 0 ? 'pass' : 'warn',
        detail: `Average ${avgWords} public words per note (${thinPosts} notes under 200 words). Aim for >= 300 informative public words outside locked blocks.`,
      },
      {
        id: 'cookie-notice',
        label: 'Cookie Consent & Ad Personalization Notice',
        status: config.adsense.enableCookieNotice ? 'pass' : 'warn',
        detail: config.adsense.enableCookieNotice
          ? 'Cookie consent banner is enabled for first-time visitors with a direct link to the Privacy Policy.'
          : 'Cookie consent banner is disabled. Recommended to enable for personalized ad compliance.',
      },
      {
        id: 'custom-domain',
        label: 'Custom Top-Level Domain (.com / .id / .dev)',
        status: isCustomDomain ? 'pass' : 'warn',
        detail: isCustomDomain
          ? `Using custom domain: ${baseUrl}`
          : `Detected preview/hosting subdomain (${baseUrl}). AdSense applications require your own Top-Level Domain.`,
      },
      {
        id: 'publisher-id',
        label: 'Publisher ID (ca-pub-...) & ads.txt',
        status: parsedPub ? 'pass' : 'warn',
        detail: parsedPub
          ? `Publisher ID ${parsedPub.caPub} is ready for ads.txt${config.adsense.enableVerificationScript ? ' and <head> verification script is active.' : ' (enable the verification script toggle before submitting for review).'}`
          : 'Not set yet. Enter your Publisher ID once you create a Google AdSense account.',
      },
    ];
  }

  return [
    {
      id: 'trust-pages',
      label: 'Halaman Wajib (Tentang, Privasi, Ketentuan, Disclaimer, Kontak)',
      status: 'pass',
      detail:
        'Kelima halaman kepatuhan tersedia otomatis, tertaut di footer situs, terindeks Googlebot, dan masuk ke sitemap.xml.',
    },
    {
      id: 'contact-identity',
      label: 'Identitas, Email & Kontak Resmi Pemilik',
      status: hasValidEmail ? 'pass' : 'warn',
      detail: hasValidEmail
        ? `Menggunakan email kontak aktif: ${config.adsense.contactEmail}${config.adsense.contactPhone ? ` · WhatsApp/Telp: ${config.adsense.contactPhone}` : ''}`
        : `Email saat ini masih placeholder (${config.adsense.contactEmail}). Ganti dengan email aktif Anda sebelum mendaftar AdSense.${config.adsense.contactPhone ? ` (WhatsApp/Telp default aktif: ${config.adsense.contactPhone})` : ''}`,
    },
    {
      id: 'published-volume',
      label: 'Jumlah Artikel Publik (Rekomendasi >= 12–15 artikel)',
      status: published.length >= 12 ? 'pass' : published.length >= 6 ? 'warn' : 'action',
      detail: `Saat ini ada ${published.length} catatan Published. Google AdSense umumnya menyetujui blog dengan minimal 12–15 artikel orisinal yang terindeks.`,
    },
    {
      id: 'content-depth',
      label: 'Kedalaman Konten Publik (Anti Thin-Content)',
      status: avgWords >= 300 && thinPosts === 0 ? 'pass' : 'warn',
      detail: `Rata-rata ${avgWords} kata publik per catatan (${thinPosts} catatan di bawah 200 kata). Usahakan tiap artikel publik memiliki >= 300 kata informatif di luar blok gembok.`,
    },
    {
      id: 'cookie-notice',
      label: 'Pemberitahuan Cookie & Privasi Iklan',
      status: config.adsense.enableCookieNotice ? 'pass' : 'warn',
      detail: config.adsense.enableCookieNotice
        ? 'Banner pemberitahuan cookie aktif untuk pengunjung pertama beserta tautan ke Kebijakan Privasi.'
        : 'Banner pemberitahuan cookie dimatikan. Disarankan aktif untuk kepatuhan iklan personalisasi.',
    },
    {
      id: 'custom-domain',
      label: 'Domain Kustom TLD (.com / .id / .dev)',
      status: isCustomDomain ? 'pass' : 'warn',
      detail: isCustomDomain
        ? `Menggunakan domain kustom: ${baseUrl}`
        : `Terdeteksi domain hosting/pratinjau (${baseUrl}). Pengajuan AdSense memerlukan domain milik sendiri (Top-Level Domain) yang dapat diakses publik.`,
    },
    {
      id: 'publisher-id',
      label: 'Publisher ID (ca-pub-...) & File ads.txt',
      status: parsedPub ? 'pass' : 'warn',
      detail: parsedPub
        ? `Publisher ID ${parsedPub.caPub} siap untuk ads.txt${config.adsense.enableVerificationScript ? ' dan skrip verifikasi <head> aktif.' : ' (aktifkan toggle skrip verifikasi saat mengajukan review).'}`
        : 'Belum diisi. Isi Publisher ID setelah Anda membuat akun Google AdSense.',
    },
  ];
}
