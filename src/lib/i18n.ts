import type { DevLogConfig, SiteLanguage } from '../types/note';

export const DEFAULT_HERO_TITLE_ID = 'Catatan Developer & Ruang Pikir';
export const DEFAULT_HERO_TITLE_EN = 'Developer Notes & Thinking Space';

export const DEFAULT_SITE_DESC_ID =
  'Catatan developer & ruang pikir terstruktur dengan partial client-side encryption (AES-GCM), penyimpanan ganda, dan Auto-SEO.';
export const DEFAULT_SITE_DESC_EN =
  'Structured developer notebook & knowledge vault featuring partial client-side AES-GCM encryption, dual storage, and Auto-SEO.';

export const DEFAULT_ABOUT_BIO_ID =
  'Mind Log adalah publikasi catatan teknis, dokumentasi rekayasa perangkat lunak, serta arsip pengetahuan terbuka yang ditulis untuk membantu developer dan pembelajar teknologi memahami implementasi sistem secara praktis.';
export const DEFAULT_ABOUT_BIO_EN =
  'Mind Log is a technical notebook, software engineering publication, and open knowledge archive written to help developers and technology learners understand real-world system implementations practically.';

export const DEFAULT_CONTACT_NOTE_ID =
  'Kami terbuka untuk masukan teknis, koreksi artikel, pertanyaan hak cipta, maupun kerja sama publikasi melalui email resmi di bawah ini.';
export const DEFAULT_CONTACT_NOTE_EN =
  'We welcome technical feedback, article corrections, copyright inquiries, and publication collaborations via our official channels below.';

export function normalizeSiteLanguage(raw?: unknown): SiteLanguage {
  if (typeof raw === 'string' && raw.trim().toLowerCase().startsWith('en')) {
    return 'en-US';
  }
  return 'id-ID';
}

export function isEnglishLang(lang?: unknown): boolean {
  return normalizeSiteLanguage(lang) === 'en-US';
}

export function getShortLangCode(lang?: unknown): 'id' | 'en' {
  return isEnglishLang(lang) ? 'en' : 'id';
}

export function getOgLocale(lang?: unknown): 'id_ID' | 'en_US' {
  return isEnglishLang(lang) ? 'en_US' : 'id_ID';
}

/**
 * Menukar teks boilerplate default (jika admin belum mengubahnya secara manual)
 * saat bahasa situs diganti antara Bahasa Indonesia dan Bahasa Inggris.
 */
export function resolveLocalizedBoilerplate(
  config: DevLogConfig,
  nextLang: SiteLanguage
): {
  heroTitle: string;
  description: string;
  aboutBio: string;
  contactNote: string;
  location: string;
} {
  const en = nextLang === 'en-US';
  const curHeroTitle = (config.site.heroTitle || '').trim();
  const curDesc = config.site.description.trim();
  const curBio = config.adsense.aboutBio.trim();
  const curNote = config.adsense.contactNote.trim();
  const curLoc = config.adsense.location.trim();

  let heroTitle = config.site.heroTitle;
  if (en && curHeroTitle === DEFAULT_HERO_TITLE_ID) {
    heroTitle = DEFAULT_HERO_TITLE_EN;
  } else if (!en && curHeroTitle === DEFAULT_HERO_TITLE_EN) {
    heroTitle = DEFAULT_HERO_TITLE_ID;
  }

  let description = config.site.description;
  if (en && curDesc === DEFAULT_SITE_DESC_ID) {
    description = DEFAULT_SITE_DESC_EN;
  } else if (!en && curDesc === DEFAULT_SITE_DESC_EN) {
    description = DEFAULT_SITE_DESC_ID;
  }

  let aboutBio = config.adsense.aboutBio;
  if (en && curBio === DEFAULT_ABOUT_BIO_ID) {
    aboutBio = DEFAULT_ABOUT_BIO_EN;
  } else if (!en && curBio === DEFAULT_ABOUT_BIO_EN) {
    aboutBio = DEFAULT_ABOUT_BIO_ID;
  }

  let contactNote = config.adsense.contactNote;
  if (en && curNote === DEFAULT_CONTACT_NOTE_ID) {
    contactNote = DEFAULT_CONTACT_NOTE_EN;
  } else if (!en && curNote === DEFAULT_CONTACT_NOTE_EN) {
    contactNote = DEFAULT_CONTACT_NOTE_ID;
  }

  let location = config.adsense.location;
  if (en && (!curLoc || curLoc === 'Indonesia')) {
    location = 'Indonesia';
  }

  return { heroTitle, description, aboutBio, contactNote, location };
}
