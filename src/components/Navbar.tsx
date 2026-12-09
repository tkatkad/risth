import { ALargeSmall, Menu, Minus, X } from 'lucide-react';
import { useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import { resolveLogoVariant } from '../lib/palettes';
import { buildPageHref, isPlainSpaClick } from '../lib/seo';
import type { LogoStyleMode, SiteLanguage, ThemePaletteId } from '../types/note';

export type ActiveRoute =
  | 'home'
  | 'tags'
  | 'guide'
  | 'seo'
  | 'note'
  | 'admin'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'contact';

interface NavbarProps {
  logoText: string;
  language?: SiteLanguage;
  baseUrl?: string;
  palette: ThemePaletteId;
  logoStyle: LogoStyleMode;
  logoSlogan: string;
  activeRoute: ActiveRoute;
  isAuthenticated: boolean;
  fontScale: number;
  onIncreaseFontScale: () => void;
  onDecreaseFontScale: () => void;
  onNavigate: (route: ActiveRoute) => void;
  onOpenAdmin: () => void;
}

export function Navbar({
  logoText,
  language = 'id-ID',
  baseUrl,
  palette,
  logoStyle,
  logoSlogan,
  activeRoute,
  fontScale,
  onIncreaseFontScale,
  onDecreaseFontScale,
  onNavigate,
  onOpenAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const en = isEnglishLang(language);

  const logoVariant = resolveLogoVariant(palette, logoStyle);
  const trimmedSlogan = (logoSlogan || '').trim();
  const isEnlarged = fontScale > 100;

  const navItems: Array<{ id: 'home' | 'tags' | 'about' | 'contact'; label: string }> = [
    { id: 'home', label: en ? 'Notes' : 'Catatan' },
    { id: 'tags', label: en ? 'Tags' : 'Arsip Tag' },
    { id: 'about', label: en ? 'About' : 'Tentang' },
    { id: 'contact', label: en ? 'Contact' : 'Kontak' },
  ];

  const handleNav = (id: ActiveRoute) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 ml-sticky-surface backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-[64px] py-2 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Pure-CSS Adaptive Brand Wordmark (+ optional slogan), separate from frontpage H1 */}
        <a
          href={buildPageHref('home', baseUrl)}
          onClick={(e) => {
            if (isPlainSpaClick(e)) {
              e.preventDefault();
              handleNav('home');
            }
          }}
          data-logo-variant={logoVariant}
          className="ml-logo text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)] rounded-md"
        >
          <span className="ml-logo-wordmark">
            <span className="ml-logo-text">{(logoText || '').trim() || 'Mind Log'}</span>
          </span>
          {trimmedSlogan && (
            <span className="ml-logo-slogan">{trimmedSlogan}</span>
          )}
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label={en ? 'Primary navigation' : 'Navigasi utama'}
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-slate-600 dark:text-slate-300"
        >
          {navItems.map((item) => {
            const isActive =
              activeRoute === item.id || (item.id === 'home' && activeRoute === 'note');
            return (
              <a
                key={item.id}
                href={buildPageHref(item.id, baseUrl)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (isPlainSpaClick(e)) {
                    e.preventDefault();
                    handleNav(item.id);
                  }
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)] rounded-t ${
                  isActive
                    ? 'ml-accent-border text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Font Size Enlarge Icon + Primary Action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 overflow-hidden"
            role="group"
            aria-label={en ? 'Reading text size' : 'Ukuran huruf bacaan'}
          >
            {isEnlarged && (
              <button
                type="button"
                onClick={onDecreaseFontScale}
                aria-label={en ? 'Decrease font size' : 'Perkecil huruf'}
                title={en ? 'Decrease font size' : 'Perkecil huruf'}
                className="inline-flex items-center justify-center w-[34px] h-[40px] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)]"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onIncreaseFontScale}
              aria-label={
                isEnlarged
                  ? en
                    ? `Enlarge font size (currently ${fontScale}%)`
                    : `Perbesar huruf (saat ini ${fontScale}%)`
                  : en
                  ? 'Enlarge font size for comfortable reading'
                  : 'Perbesar huruf agar nyaman dibaca'
              }
              title={
                en
                  ? `Font size: ${fontScale}% — tap to enlarge`
                  : `Ukuran huruf: ${fontScale}% — ketuk untuk perbesar`
              }
              className={`inline-flex items-center justify-center gap-1 px-2.5 h-[40px] text-[12px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)] ${
                isEnlarged
                  ? 'ml-accent-soft-bg'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <ALargeSmall className="w-[18px] h-[18px] shrink-0" />
              <span className="tabular-nums">{isEnlarged ? `${fontScale}%` : 'A+'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-[12px] font-semibold rounded-lg ml-cta-btn transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)]"
          >
            Editor Room
          </button>

          <button
            type="button"
            aria-label={
              mobileOpen
                ? en
                  ? 'Close menu'
                  : 'Tutup menu'
                : en
                ? 'Open menu'
                : 'Buka menu'
            }
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-[42px] h-[42px] rounded-lg border transition-colors ml-inv-menu-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-inv-accent)]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t ml-inv-menu-panel px-4 py-4 space-y-1.5 shadow-lg">
          {navItems.map((item) => {
            const isActive =
              activeRoute === item.id || (item.id === 'home' && activeRoute === 'note');
            return (
              <a
                key={item.id}
                href={buildPageHref(item.id, baseUrl)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (isPlainSpaClick(e)) {
                    e.preventDefault();
                    handleNav(item.id);
                  } else {
                    setMobileOpen(false);
                  }
                }}
                className={`block w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                  isActive
                    ? 'ml-inv-menu-item-active font-semibold'
                    : 'ml-inv-menu-item'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-2 mt-1 border-t border-[var(--ml-inv-border)]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold ml-inv-cta-btn transition-colors min-h-[44px]"
            >
              Editor Room
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
