export type StorageMode = 'github' | 'd1';

export type NoteStatus = 'draft' | 'published';

export type SiteLanguage = 'id-ID' | 'en-US';

export type ThemeBackgroundMode = 'light' | 'dark';

export type LogoStyleMode =
  | 'auto'
  | 'modern-tech'
  | 'terminal-badge'
  | 'saas-gradient'
  | 'editorial-minimalist';

export type ThemePaletteId =
  | 'professional'
  | 'geeky'
  | 'macho'
  | 'feminist'
  | 'modern'
  | 'youthful'
  | 'somewhere-in-time'
  | 'seventh-son'
  | 'powerslave'
  | 'live-after-death'
  | 'the-trooper'
  | 'final-frontier'
  | 'dance-of-death';

export interface AdSenseConfig {
  publisherId: string; // Format: ca-pub-XXXXXXXXXXXXXXXX atau pub-XXXXXXXXXXXXXXXX
  enableVerificationScript: boolean;
  enableCookieNotice: boolean;
  contactEmail: string;
  contactPhone: string;
  location: string;
  legalEntityName: string;
  aboutBio: string;
  contactNote: string;
  customPrivacyExtra: string;
  lastUpdated: string;
}

export interface DevLogConfig {
  storageMode: StorageMode;
  site: {
    title: string;
    logoText: string;
    heroTitle: string;
    description: string;
    author: string;
    baseUrl: string;
    language: SiteLanguage;
    palette: ThemePaletteId;
    paletteMode: ThemeBackgroundMode;
    logoStyle: LogoStyleMode;
    logoSlogan: string;
    showHeroKicker: boolean;
    heroKicker: string;
    notesPerPage: number;
    footerCopyright: string;
    footerWhatsapp: string;
  };
  github: {
    owner: string;
    repo: string;
    branch: string;
    notesPath: string;
    imagesPath: string;
  };
  d1: {
    workerUrl: string;
  };
  admin: {
    passwordHash: string;
  };
  adsense: AdSenseConfig;
}

export interface Note {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contentMd: string;
  tags: string[];
  status: NoteStatus;
  hasLockedBlocks: boolean;
  lockedCount: number;
  coverImage?: string;
  author: string;
  readingTimeMin: number;
  createdAt: string;
  updatedAt: string;
  sha?: string;
}

export interface LockedBlock {
  id: string;
  hint: string;
  payload: string;
  rawBlock: string;
}

export interface ContentSegment {
  type: 'markdown' | 'locked';
  content: string;
  lockedBlock?: LockedBlock;
}

export interface CrawlerBreakdown {
  botName: string;
  count: number;
  lastSeen: string;
}

export interface TopNoteStat {
  slug: string;
  title: string;
  views: number;
  botViews: number;
  humanViews: number;
}

export interface VaultStats {
  source: 'd1-live' | 'local-session';
  totalViews: number;
  humanViews: number;
  botViews: number;
  crawlers: CrawlerBreakdown[];
  topNotes: TopNoteStat[];
  recentLogs: Array<{
    slug: string;
    viewerType: 'human' | 'bot';
    botName: string | null;
    viewedAt: string;
  }>;
}

export interface AdminSession {
  authenticated: boolean;
  method: 'passphrase' | 'github-pat' | 'd1-secret' | 'local-setup';
  githubToken?: string;
  d1Token?: string;
  githubUser?: string;
}

export interface CompressedImageResult {
  blob: Blob;
  base64: string;
  dataUrl: string;
  filename: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalSizeBytes: number;
}
