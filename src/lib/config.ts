import type { AdSenseConfig, DevLogConfig } from '../types/note';
import {
  DEFAULT_ABOUT_BIO_EN,
  DEFAULT_ABOUT_BIO_ID,
  DEFAULT_CONTACT_NOTE_EN,
  DEFAULT_CONTACT_NOTE_ID,
  DEFAULT_HERO_TITLE_EN,
  DEFAULT_HERO_TITLE_ID,
  DEFAULT_SITE_DESC_EN,
  DEFAULT_SITE_DESC_ID,
  normalizeSiteLanguage,
} from './i18n';
import { isValidBackgroundMode, isValidLogoStyle, isValidPaletteId } from './palettes';

declare global {
  interface Window {
    DEVLOG_CONFIG?: Partial<DevLogConfig>;
  }
}

const OVERRIDE_STORAGE_KEY = 'devlog_runtime_config_override';

const DEFAULT_ADSENSE: AdSenseConfig = {
  publisherId: '',
  enableVerificationScript: false,
  enableCookieNotice: true,
  contactEmail: '',
  contactPhone: '',
  location: 'Indonesia',
  legalEntityName: '',
  aboutBio: DEFAULT_ABOUT_BIO_ID,
  contactNote: DEFAULT_CONTACT_NOTE_ID,
  customPrivacyExtra: '',
  lastUpdated: '2026-12-08',
};

const DEFAULT_CONFIG: DevLogConfig = {
  storageMode: 'github',
  site: {
    title: 'Mind Log',
    logoText: 'Mind Log',
    heroTitle: DEFAULT_HERO_TITLE_ID,
    description: DEFAULT_SITE_DESC_ID,
    author: 'Developer Owner',
    baseUrl: '',
    language: 'id-ID',
    palette: 'professional',
    paletteMode: 'light',
    logoStyle: 'auto',
    logoSlogan: '',
    showHeroKicker: true,
    heroKicker: '',
    notesPerPage: 5,
    footerCopyright: 'Pak Proyek',
    footerWhatsapp: '+628986886061',
  },
  github: {
    owner: '',
    repo: '',
    branch: 'main',
    notesPath: 'content/notes',
    imagesPath: 'content/images',
  },
  d1: {
    workerUrl: '',
  },
  admin: {
    passwordHash: '',
  },
  adsense: DEFAULT_ADSENSE,
};

function inferDefaultEmail(hostname: string): string {
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.github.io') ||
    hostname.endsWith('.pages.dev')
  ) {
    return 'redaksi@mindlog.example.com';
  }
  return `halo@${hostname.replace(/^www\./, '')}`;
}

export function getRuntimeConfig(): DevLogConfig {
  const globalCfg = (typeof window !== 'undefined' && window.DEVLOG_CONFIG) || {};
  let overrideCfg: Partial<DevLogConfig> = {};

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(OVERRIDE_STORAGE_KEY);
      if (raw) {
        overrideCfg = JSON.parse(raw) as Partial<DevLogConfig>;
      }
    } catch {
      overrideCfg = {};
    }
  }

  const rawPalette =
    overrideCfg.site?.palette ?? globalCfg.site?.palette ?? DEFAULT_CONFIG.site.palette;
  const rawPaletteMode =
    overrideCfg.site?.paletteMode ?? globalCfg.site?.paletteMode ?? DEFAULT_CONFIG.site.paletteMode;
  const rawLogoStyle =
    overrideCfg.site?.logoStyle ?? globalCfg.site?.logoStyle ?? DEFAULT_CONFIG.site.logoStyle;
  const rawShowHeroKicker =
    overrideCfg.site?.showHeroKicker ??
    globalCfg.site?.showHeroKicker ??
    DEFAULT_CONFIG.site.showHeroKicker;
  const rawPerPage = Number(
    overrideCfg.site?.notesPerPage ?? globalCfg.site?.notesPerPage ?? DEFAULT_CONFIG.site.notesPerPage
  );

  const siteTitle =
    overrideCfg.site?.title ?? globalCfg.site?.title ?? DEFAULT_CONFIG.site.title;
  const siteAuthor =
    overrideCfg.site?.author ?? globalCfg.site?.author ?? DEFAULT_CONFIG.site.author;
  const footerWhatsapp =
    overrideCfg.site?.footerWhatsapp ??
    globalCfg.site?.footerWhatsapp ??
    DEFAULT_CONFIG.site.footerWhatsapp;

  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const resolvedLanguage = normalizeSiteLanguage(
    overrideCfg.site?.language ?? globalCfg.site?.language ?? DEFAULT_CONFIG.site.language
  );
  const isEn = resolvedLanguage === 'en-US';

  const mergedAdsense: AdSenseConfig = {
    ...DEFAULT_ADSENSE,
    ...(globalCfg.adsense || {}),
    ...(overrideCfg.adsense || {}),
  };

  if (!mergedAdsense.contactEmail.trim()) {
    mergedAdsense.contactEmail = inferDefaultEmail(hostname);
  }
  if (!mergedAdsense.contactPhone.trim()) {
    mergedAdsense.contactPhone = footerWhatsapp.trim() || DEFAULT_CONFIG.site.footerWhatsapp;
  }
  if (!mergedAdsense.legalEntityName.trim()) {
    mergedAdsense.legalEntityName = `${siteTitle} (${siteAuthor})`;
  }
  if (isEn && mergedAdsense.aboutBio.trim() === DEFAULT_ABOUT_BIO_ID) {
    mergedAdsense.aboutBio = DEFAULT_ABOUT_BIO_EN;
  }
  if (isEn && mergedAdsense.contactNote.trim() === DEFAULT_CONTACT_NOTE_ID) {
    mergedAdsense.contactNote = DEFAULT_CONTACT_NOTE_EN;
  }

  const rawHeroTitle =
    overrideCfg.site?.heroTitle ??
    globalCfg.site?.heroTitle ??
    DEFAULT_CONFIG.site.heroTitle;
  const resolvedHeroTitle =
    isEn && rawHeroTitle.trim() === DEFAULT_HERO_TITLE_ID
      ? DEFAULT_HERO_TITLE_EN
      : rawHeroTitle;

  const resolvedLogoText =
    overrideCfg.site?.logoText ??
    globalCfg.site?.logoText ??
    globalCfg.site?.title ??
    DEFAULT_CONFIG.site.logoText;

  const rawDescription =
    overrideCfg.site?.description ??
    globalCfg.site?.description ??
    DEFAULT_CONFIG.site.description;
  const resolvedDescription =
    isEn && rawDescription.trim() === DEFAULT_SITE_DESC_ID
      ? DEFAULT_SITE_DESC_EN
      : rawDescription;

  const merged: DevLogConfig = {
    storageMode: overrideCfg.storageMode ?? globalCfg.storageMode ?? DEFAULT_CONFIG.storageMode,
    site: {
      ...DEFAULT_CONFIG.site,
      ...(globalCfg.site || {}),
      ...(overrideCfg.site || {}),
      logoText: resolvedLogoText,
      heroTitle: resolvedHeroTitle,
      description: resolvedDescription,
      language: resolvedLanguage,
      palette: isValidPaletteId(rawPalette) ? rawPalette : DEFAULT_CONFIG.site.palette,
      paletteMode: isValidBackgroundMode(rawPaletteMode)
        ? rawPaletteMode
        : DEFAULT_CONFIG.site.paletteMode,
      logoStyle: isValidLogoStyle(rawLogoStyle) ? rawLogoStyle : DEFAULT_CONFIG.site.logoStyle,
      logoSlogan: String(
        overrideCfg.site?.logoSlogan ?? globalCfg.site?.logoSlogan ?? DEFAULT_CONFIG.site.logoSlogan
      ),
      showHeroKicker: rawShowHeroKicker !== false,
      heroKicker: String(
        overrideCfg.site?.heroKicker ?? globalCfg.site?.heroKicker ?? DEFAULT_CONFIG.site.heroKicker
      ),
      notesPerPage:
        Number.isFinite(rawPerPage) && rawPerPage >= 2 && rawPerPage <= 50 ? rawPerPage : 5,
    },
    github: {
      ...DEFAULT_CONFIG.github,
      ...(globalCfg.github || {}),
      ...(overrideCfg.github || {}),
    },
    d1: {
      ...DEFAULT_CONFIG.d1,
      ...(globalCfg.d1 || {}),
      ...(overrideCfg.d1 || {}),
    },
    admin: {
      ...DEFAULT_CONFIG.admin,
      ...(globalCfg.admin || {}),
      ...(overrideCfg.admin || {}),
    },
    adsense: mergedAdsense,
  };

  if (!merged.site.baseUrl && typeof window !== 'undefined') {
    const pathname = window.location.pathname;
    const segments = pathname.split('/').filter(Boolean);
    if (
      window.location.hostname.endsWith('github.io') &&
      segments.length > 0 &&
      segments[0] !== 'note'
    ) {
      merged.site.baseUrl = `${window.location.origin}/${segments[0]}`;
    } else {
      merged.site.baseUrl = window.location.origin;
    }
  }

  merged.site.baseUrl = merged.site.baseUrl.replace(/\/+$/, '');
  if (merged.d1.workerUrl) {
    merged.d1.workerUrl = merged.d1.workerUrl.replace(/\/+$/, '');
  }

  return merged;
}

export function saveRuntimeConfigOverride(partial: Partial<DevLogConfig>): DevLogConfig {
  if (typeof window !== 'undefined') {
    const current = getRuntimeConfig();
    const next: DevLogConfig = {
      ...current,
      ...partial,
      site: { ...current.site, ...(partial.site || {}) },
      github: { ...current.github, ...(partial.github || {}) },
      d1: { ...current.d1, ...(partial.d1 || {}) },
      admin: { ...current.admin, ...(partial.admin || {}) },
      adsense: { ...current.adsense, ...(partial.adsense || {}) },
    };
    window.localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(next));
    return getRuntimeConfig();
  }
  return getRuntimeConfig();
}

export function clearRuntimeConfigOverride(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(OVERRIDE_STORAGE_KEY);
  }
}

export function exportConfigJsContent(cfg: DevLogConfig): string {
  const clean = {
    storageMode: cfg.storageMode,
    site: {
      title: cfg.site.title,
      logoText: cfg.site.logoText,
      heroTitle: cfg.site.heroTitle,
      description: cfg.site.description,
      author: cfg.site.author,
      baseUrl: cfg.site.baseUrl === window.location.origin ? '' : cfg.site.baseUrl,
      language: cfg.site.language,
      palette: cfg.site.palette,
      paletteMode: cfg.site.paletteMode,
      logoStyle: cfg.site.logoStyle,
      logoSlogan: cfg.site.logoSlogan,
      showHeroKicker: cfg.site.showHeroKicker,
      heroKicker: cfg.site.heroKicker,
      notesPerPage: cfg.site.notesPerPage,
      footerCopyright: cfg.site.footerCopyright,
      footerWhatsapp: cfg.site.footerWhatsapp,
    },
    github: cfg.github,
    d1: cfg.d1,
    admin: cfg.admin,
    adsense: cfg.adsense,
  };

  return `/**
 * Mind Log — File Konfigurasi Pusat (public/config.js)
 */
window.DEVLOG_CONFIG = ${JSON.stringify(clean, null, 2)};
`;
}

export function formatFooterCopyright(raw: string): string {
  const year = String(new Date().getFullYear());
  const trimmed = (raw || '').trim();
  if (!trimmed) return `© ${year} Pak Proyek`;
  if (trimmed.includes('{year}')) {
    return trimmed.replace(/\{year\}/g, year);
  }
  return `© ${year} ${trimmed}`;
}

export function buildWaMeUrl(rawPhone: string): string | null {
  let digits = (rawPhone || '').replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  }
  if (digits.length < 7 || digits.length > 16) return null;
  return `https://wa.me/${digits}`;
}
