import type { LogoStyleMode, ThemeBackgroundMode, ThemePaletteId } from '../types/note';

export interface PaletteDefinition {
  id: ThemePaletteId;
  name: string;
  persona: string;
  category: 'standard' | 'iron-maiden';
  description: string;
  lightCanvas: string;
  darkCanvas: string;
  colors: string[];
}

export const THEME_PALETTES: PaletteDefinition[] = [
  {
    id: 'professional',
    name: 'Profesional (Cobalt & Slate)',
    persona: 'Profesional',
    category: 'standard',
    description: 'Bersih, terstruktur, dan kontras tajam untuk dokumentasi engineering dan catatan kerja.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#090D16',
    colors: ['#FFFFFF', '#090D16', '#2563EB', '#0F172A'],
  },
  {
    id: 'geeky',
    name: 'Geeky (Terminal Emerald)',
    persona: 'Geeky',
    category: 'standard',
    description: 'Nuansa terminal Unix & editor kode dengan aksen hijau fosfor yang tenang di mata.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#070D0A',
    colors: ['#FFFFFF', '#070D0A', '#059669', '#10B981'],
  },
  {
    id: 'macho',
    name: 'Macho (Carbon & Rust)',
    persona: 'Macho',
    category: 'standard',
    description: 'Karakter industrial tegas memadukan arang karbon dengan aksen tembaga dan baja.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#0C0A09',
    colors: ['#FFFFFF', '#0C0A09', '#C2410C', '#44403C'],
  },
  {
    id: 'feminist',
    name: 'Editorial Plum (Rosewood)',
    persona: 'Feminist',
    category: 'standard',
    description: 'Anggun, berani, dan modern dengan perpaduan batu hangat dan aksen plum-rosewood.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#110910',
    colors: ['#FFFFFF', '#110910', '#BE185D', '#831843'],
  },
  {
    id: 'modern',
    name: 'Modern (Obsidian Indigo)',
    persona: 'Modern',
    category: 'standard',
    description: 'Estetika studio desain kontemporer dengan monokrom netral dan aksen indigo elektrik.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#080914',
    colors: ['#FFFFFF', '#080914', '#4F46E5', '#1E1B4B'],
  },
  {
    id: 'youthful',
    name: 'Youthful (Sunlit Teal)',
    persona: 'Youthful',
    category: 'standard',
    description: 'Segar, ramah, dan energik dengan aksen teal cerah yang cocok untuk kreator dan mahasiswa.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#061012',
    colors: ['#FFFFFF', '#061012', '#0D9488', '#0F766E'],
  },
  // Koleksi Sampul Album Iron Maiden
  {
    id: 'somewhere-in-time',
    name: 'Somewhere in Time',
    persona: 'Iron Maiden (1986)',
    category: 'iron-maiden',
    description: 'Cyber-noir biru baja berpadu aksen merah neon dan oranye-emas futuristik.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#141923',
    colors: ['#141923', '#3B5875', '#7D8C9B', '#C82828', '#E66423', '#F0C832', '#5C3A28'],
  },
  {
    id: 'seventh-son',
    name: 'Seventh Son of a Seventh Son',
    persona: 'Iron Maiden (1988)',
    category: 'iron-maiden',
    description: 'Biru gletser dan biru es dengan sentuhan merah kontras yang dingin serta mistis.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#0C1A3E',
    colors: ['#0C1A3E', '#1D4B8F', '#4682B4', '#8FB8DE', '#E6F2FA', '#D92B2B', '#F27979'],
  },
  {
    id: 'powerslave',
    name: 'Powerslave',
    persona: 'Iron Maiden (1984)',
    category: 'iron-maiden',
    description: 'Biru malam kerajaan Mesir kuno dipadu emas piramida, perunggu, dan langit sian.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#0D1B3E',
    colors: ['#0D1B3E', '#1E408A', '#6E4726', '#B87D3B', '#E8B84B', '#F7E26B', '#45A2D6'],
  },
  {
    id: 'live-after-death',
    name: 'Live After Death',
    persona: 'Iron Maiden (1985)',
    category: 'iron-maiden',
    description: 'Biru malam pekat dan ungu panggung dengan kilau hijau petir serta kuning kontras.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#0B132B',
    colors: ['#0B132B', '#1C2E59', '#3B2854', '#8CE043', '#F2F0A1', '#E5B822', '#5C3D28'],
  },
  {
    id: 'the-trooper',
    name: 'The Trooper',
    persona: 'Iron Maiden (1983)',
    category: 'iron-maiden',
    description: 'Merah kavaleri klasik, biru seragam tua, kabut baja, dan aksen kuningan hangat.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#121A2D',
    colors: ['#C92127', '#1B2D59', '#5C7699', '#D9E1E8', '#EAB338', '#3D291D', '#D6BA96'],
  },
  {
    id: 'final-frontier',
    name: 'The Final Frontier',
    persona: 'Iron Maiden (2010)',
    category: 'iron-maiden',
    description: 'Ruang angkasa gelap dengan aksen teal kosmik dan merah peringatan reaktor.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#0B0E17',
    colors: ['#0B0E17', '#1D3557', '#2B6777', '#70C1B3', '#8A1C1C', '#D92B2B', '#D8E2DC'],
  },
  {
    id: 'dance-of-death',
    name: 'Dance of Death',
    persona: 'Iron Maiden (2003)',
    category: 'iron-maiden',
    description: 'Hitam pekat teaterikal dengan merah anggur, mawar pucat, dan perunggu klasik.',
    lightCanvas: '#FFFFFF',
    darkCanvas: '#0E0D12',
    colors: ['#0E0D12', '#7A1922', '#C84B63', '#D9B6A3', '#5A5C66', '#D4D6DC', '#9E7B4F'],
  },
];

export type ResolvedLogoVariant =
  | 'auto-modern-tech'
  | 'auto-terminal'
  | 'auto-industrial'
  | 'auto-editorial'
  | 'modern-tech'
  | 'terminal-badge'
  | 'saas-gradient'
  | 'editorial-minimalist';

export interface LogoStyleOption {
  id: LogoStyleMode;
  label: string;
  description: string;
}

export const LOGO_STYLE_OPTIONS: LogoStyleOption[] = [
  {
    id: 'auto',
    label: 'Auto Mengikuti Tema Palet (Default)',
    description:
      'Otomatis menyesuaikan tipografi, ikon CSS (::before/::after), border, dan aksen dengan karakter palet aktif.',
  },
  {
    id: 'modern-tech',
    label: 'Modern Tech',
    description: 'Wordmark sans-serif bold rapat dengan ikon geometris kotak/lingkaran bersih.',
  },
  {
    id: 'terminal-badge',
    label: 'Terminal / Dev Badge',
    description: 'Gaya monospace developer dengan awalan >_ dan badge bingkai tipis.',
  },
  {
    id: 'saas-gradient',
    label: 'Clean SaaS Gradient',
    description: 'Wordmark modern beraksen gradien dua warna dari palet aktif.',
  },
  {
    id: 'editorial-minimalist',
    label: 'Editorial Minimalist',
    description: 'Tipografi editorial halus dengan aksen titik warna dan garis bawah tipis.',
  },
];

export function isValidPaletteId(val: unknown): val is ThemePaletteId {
  return typeof val === 'string' && THEME_PALETTES.some((p) => p.id === val);
}

export function isValidBackgroundMode(val: unknown): val is ThemeBackgroundMode {
  return val === 'light' || val === 'dark';
}

export function isValidLogoStyle(val: unknown): val is LogoStyleMode {
  return typeof val === 'string' && LOGO_STYLE_OPTIONS.some((o) => o.id === val);
}

export function resolveLogoVariant(
  palette: ThemePaletteId,
  logoStyle: LogoStyleMode
): ResolvedLogoVariant {
  if (logoStyle !== 'auto') {
    return logoStyle;
  }

  switch (palette) {
    case 'geeky':
      return 'auto-terminal';
    case 'feminist':
    case 'youthful':
      return 'auto-editorial';
    case 'macho':
    case 'somewhere-in-time':
    case 'seventh-son':
    case 'powerslave':
    case 'live-after-death':
    case 'the-trooper':
    case 'final-frontier':
    case 'dance-of-death':
      return 'auto-industrial';
    case 'professional':
    case 'modern':
    default:
      return 'auto-modern-tech';
  }
}

export function applyPaletteToDocument(paletteId: ThemePaletteId): void {
  if (typeof document === 'undefined') return;
  const resolved = isValidPaletteId(paletteId) ? paletteId : 'professional';
  document.documentElement.setAttribute('data-palette', resolved);
  try {
    window.localStorage.setItem('devlog_palette', resolved);
  } catch {
    // ignore
  }
}

export function applyThemeBackgroundMode(mode: ThemeBackgroundMode, persist = true): void {
  if (typeof document === 'undefined') return;
  const resolved: ThemeBackgroundMode = mode === 'dark' ? 'dark' : 'light';
  if (resolved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  if (persist) {
    try {
      window.localStorage.setItem('devlog_theme', resolved);
    } catch {
      // ignore
    }
  }
}
