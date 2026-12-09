import { Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { GuideView } from './components/GuideView';
import { LegalPagesView } from './components/LegalPagesView';
import { Navbar, type ActiveRoute } from './components/Navbar';
import { NoteDetailView } from './components/NoteDetailView';
import { NoteListView } from './components/NoteListView';
import { SeoInspectorView } from './components/SeoInspectorView';
import { ShareBar } from './components/ShareBar';
import { TagArchiveView } from './components/TagArchiveView';
import { syncAdSenseHeadTags } from './lib/adsense';
import { buildWaMeUrl, formatFooterCopyright, getRuntimeConfig } from './lib/config';
import { isEnglishLang } from './lib/i18n';
import { applyPaletteToDocument, applyThemeBackgroundMode } from './lib/palettes';
import {
  applyAutoSeo,
  buildNotePublicUrl,
  buildPageHref,
  buildPagePublicUrl,
  isPlainSpaClick,
  type SeoViewType,
} from './lib/seo';
import { StorageAdapter } from './lib/storage/adapter';
import type { AdminSession, DevLogConfig, Note } from './types/note';

const SESSION_KEY = 'devlog_admin_session_v1';
const FONT_SCALE_KEY = 'devlog_font_scale';
const FONT_SCALE_STEPS = [100, 115, 130, 145] as const;
const PATH_VIEW_ROUTES = new Set<ActiveRoute>([
  'guide',
  'seo',
  'tags',
  'about',
  'privacy',
  'terms',
  'disclaimer',
  'contact',
  'admin',
]);

function readStoredFontScale(): number {
  if (typeof window === 'undefined') return 100;
  try {
    const val = Number(window.localStorage.getItem(FONT_SCALE_KEY));
    if (FONT_SCALE_STEPS.includes(val as (typeof FONT_SCALE_STEPS)[number])) {
      return val;
    }
  } catch {
    // ignore
  }
  return 100;
}

function resolveBasePathPrefix(baseUrl?: string): string {
  if (baseUrl) {
    try {
      const parsed = new URL(baseUrl, typeof window !== 'undefined' ? window.location.origin : 'https://example.com');
      const p = parsed.pathname.replace(/\/+$/, '');
      if (p && p !== '/') return p;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    const firstSeg = window.location.pathname.split('/').filter(Boolean)[0];
    if (firstSeg && firstSeg !== 'note' && !PATH_VIEW_ROUTES.has(firstSeg as ActiveRoute)) {
      return `/${firstSeg}`;
    }
  }
  return '';
}

function readInitialRoute(): { route: ActiveRoute; slug: string | null; tag: string } {
  if (typeof window === 'undefined') return { route: 'home', slug: null, tag: '' };

  const params = new URLSearchParams(window.location.search);
  const tagParam = params.get('tag') || '';

  // 1. Clean path URLs: /note/:slug atau /:route
  let pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const basePrefix = resolveBasePathPrefix();
  if (basePrefix && pathname.startsWith(basePrefix)) {
    pathname = pathname.slice(basePrefix.length) || '/';
  }

  const noteMatch = pathname.match(/^\/note\/([^/?#]+)$/);
  if (noteMatch?.[1]) {
    return { route: 'note', slug: decodeURIComponent(noteMatch[1]), tag: '' };
  }

  const singleSeg = pathname.replace(/^\/+/, '');
  if (PATH_VIEW_ROUTES.has(singleSeg as ActiveRoute)) {
    return { route: singleSeg as ActiveRoute, slug: null, tag: '' };
  }

  // 2. Fallback kompatibilitas untuk tautan query-string lama (?note=, ?view=, ?admin=1)
  const noteSlug = params.get('note');
  if (noteSlug) return { route: 'note', slug: noteSlug, tag: '' };

  const viewParam = params.get('view');
  if (viewParam && PATH_VIEW_ROUTES.has(viewParam as ActiveRoute)) {
    return { route: viewParam as ActiveRoute, slug: null, tag: '' };
  }
  if (params.get('admin') === '1') {
    return { route: 'admin', slug: null, tag: '' };
  }

  return { route: 'home', slug: null, tag: tagParam };
}

function restoreStoredSession(): AdminSession {
  if (typeof window === 'undefined') return { authenticated: false, method: 'passphrase' };
  try {
    const raw =
      window.sessionStorage.getItem(SESSION_KEY) ||
      window.localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdminSession;
      if (parsed && parsed.authenticated) return parsed;
    }
  } catch {
    // ignore
  }
  return { authenticated: false, method: 'passphrase' };
}

export default function App() {
  const [config, setConfig] = useState<DevLogConfig>(() => getRuntimeConfig());
  const [session, setSession] = useState<AdminSession>(() => restoreStoredSession());
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  const initial = useMemo(() => readInitialRoute(), []);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(initial.route);
  const [activeSlug, setActiveSlug] = useState<string | null>(initial.slug);
  const [selectedTag, setSelectedTag] = useState(initial.tag);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [pendingEditNote, setPendingEditNote] = useState<Note | null>(null);
  const [jsonLd, setJsonLd] = useState<Record<string, unknown>>({});

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [fontScale, setFontScale] = useState<number>(() => readStoredFontScale());

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    try {
      window.localStorage.setItem(FONT_SCALE_KEY, String(fontScale));
    } catch {
      // ignore
    }
  }, [fontScale]);

  const handleIncreaseFontScale = useCallback(() => {
    setFontScale((prev) => {
      const idx = FONT_SCALE_STEPS.indexOf(prev as (typeof FONT_SCALE_STEPS)[number]);
      if (idx === -1 || idx === FONT_SCALE_STEPS.length - 1) {
        return FONT_SCALE_STEPS[0];
      }
      return FONT_SCALE_STEPS[idx + 1];
    });
  }, []);

  const handleDecreaseFontScale = useCallback(() => {
    setFontScale((prev) => {
      const idx = FONT_SCALE_STEPS.indexOf(prev as (typeof FONT_SCALE_STEPS)[number]);
      if (idx <= 0) return FONT_SCALE_STEPS[0];
      return FONT_SCALE_STEPS[idx - 1];
    });
  }, []);

  useEffect(() => {
    applyPaletteToDocument(config.site.palette);
  }, [config.site.palette]);

  const storage = useMemo(
    () =>
      new StorageAdapter(config, {
        githubToken: session.githubToken,
        d1Token: session.d1Token,
      }),
    [config, session.githubToken, session.d1Token]
  );

  const loadNotes = useCallback(async () => {
    setLoading(true);
    try {
      const list = await storage.listNotes(session.authenticated);
      setNotes(list);
    } catch (err) {
      console.error('Gagal memuat catatan:', err);
    } finally {
      setLoading(false);
    }
  }, [storage, session.authenticated]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Sinkronisasi history browser (Tombol Back / Forward)
  useEffect(() => {
    const onPopState = () => {
      const next = readInitialRoute();
      setActiveRoute(next.route);
      setActiveSlug(next.slug);
      setSelectedTag(next.tag);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const publishedNotes = useMemo(
    () => notes.filter((n) => n.status === 'published'),
    [notes]
  );

  const currentNote = useMemo(() => {
    if (activeRoute !== 'note' || !activeSlug) return null;
    return notes.find((n) => n.slug === activeSlug) || null;
  }, [activeRoute, activeSlug, notes]);

  const en = isEnglishLang(config.site.language);

  const pageShareMeta = useMemo(() => {
    const base = (
      config.site.baseUrl || (typeof window !== 'undefined' ? window.location.origin : '')
    ).replace(/\/+$/, '');
    const titlePrefix = config.site.title || 'Mind Log';
    switch (activeRoute) {
      case 'tags':
        return {
          title: `${en ? 'Tag Archive' : 'Arsip Tag'} — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'tags'),
          narrow: false,
        };
      case 'about':
        return {
          title: `${en ? 'About Us' : 'Tentang Kami'} — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'about'),
          narrow: true,
        };
      case 'privacy':
        return {
          title: `${en ? 'Privacy Policy' : 'Kebijakan Privasi'} — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'privacy'),
          narrow: true,
        };
      case 'terms':
        return {
          title: `${en ? 'Terms & Conditions' : 'Syarat & Ketentuan'} — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'terms'),
          narrow: true,
        };
      case 'disclaimer':
        return {
          title: `Disclaimer — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'disclaimer'),
          narrow: true,
        };
      case 'contact':
        return {
          title: `${en ? 'Contact' : 'Kontak'} — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'contact'),
          narrow: true,
        };
      case 'guide':
        return {
          title: `${en ? 'Deployment Guide' : 'Panduan Deploy'} — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'guide'),
          narrow: true,
        };
      case 'seo':
        return {
          title: `Sitemap & JSON-LD — ${titlePrefix}`,
          url: buildPagePublicUrl(base, 'seo'),
          narrow: false,
        };
      case 'note':
        return {
          title: currentNote ? `${currentNote.title} — ${titlePrefix}` : titlePrefix,
          url: currentNote
            ? buildNotePublicUrl(base, currentNote.slug)
            : typeof window !== 'undefined'
            ? window.location.href
            : `${base}/`,
          narrow: true,
        };
      default:
        return {
          title: `${titlePrefix} — ${config.site.description}`,
          url: buildPagePublicUrl(base, 'home'),
          narrow: false,
        };
    }
  }, [activeRoute, config.site.baseUrl, config.site.description, config.site.title, currentNote, en]);

  // Auto-SEO, JSON-LD & Google AdSense Head Injection
  useEffect(() => {
    const seoView: SeoViewType = activeRoute;

    const ld = applyAutoSeo(config, {
      note: currentNote,
      view: seoView,
      notes: publishedNotes,
    });
    setJsonLd(ld);

    const isPublicIndexablePage =
      activeRoute !== 'admin' && !(activeRoute === 'note' && currentNote?.status === 'draft');
    syncAdSenseHeadTags(config, isPublicIndexablePage);
  }, [config, activeRoute, currentNote, publishedNotes]);

  // Rekam view saat membuka catatan
  useEffect(() => {
    if (activeRoute === 'note' && activeSlug && currentNote) {
      storage.trackView(activeSlug);
    }
  }, [activeRoute, activeSlug, currentNote?.slug]);

  const navigateUrl = (route: ActiveRoute, slug: string | null = null, tagFilter?: string) => {
    setActiveRoute(route);
    setActiveSlug(slug);

    const basePrefix = resolveBasePathPrefix(config.site.baseUrl);
    let targetPath = `${basePrefix}/`;
    if (route === 'note' && slug) {
      targetPath = `${basePrefix}/note/${encodeURIComponent(slug.trim())}`;
    } else if (route !== 'home') {
      targetPath = `${basePrefix}/${route}`;
    }

    const nextUrl = new URL(targetPath, window.location.origin);
    if (route === 'home') {
      const nextTag = tagFilter ?? '';
      setSelectedTag(nextTag);
      if (nextTag) {
        nextUrl.searchParams.set('tag', nextTag);
      }
    }
    window.history.pushState({}, '', `${nextUrl.pathname}${nextUrl.search}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    if (session.authenticated) {
      navigateUrl('admin');
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleAuthenticated = (nextSession: AdminSession, rememberInLocalStorage: boolean) => {
    setSession(nextSession);
    const serialized = JSON.stringify(nextSession);
    window.sessionStorage.setItem(SESSION_KEY, serialized);
    if (rememberInLocalStorage) {
      window.localStorage.setItem(SESSION_KEY, serialized);
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
    setLoginModalOpen(false);
    navigateUrl('admin');
  };

  const handleLogout = () => {
    setSession({ authenticated: false, method: 'passphrase' });
    setPendingEditNote(null);
    window.sessionStorage.removeItem(SESSION_KEY);
    window.localStorage.removeItem(SESSION_KEY);
    navigateUrl('home');
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    const nextMode = nextDark ? 'dark' : 'light';
    setIsDark(nextDark);
    applyThemeBackgroundMode(nextMode, true);
  };

  return (
    <div className="min-h-screen flex flex-col ml-canvas text-slate-900 dark:text-slate-100">
      <Navbar
        logoText={config.site.logoText}
        language={config.site.language}
        baseUrl={config.site.baseUrl}
        palette={config.site.palette}
        logoStyle={config.site.logoStyle}
        logoSlogan={config.site.logoSlogan}
        activeRoute={activeRoute}
        isAuthenticated={session.authenticated}
        fontScale={fontScale}
        onIncreaseFontScale={handleIncreaseFontScale}
        onDecreaseFontScale={handleDecreaseFontScale}
        onNavigate={(r) => navigateUrl(r)}
        onOpenAdmin={handleOpenAdmin}
      />

      <div className="flex-1">
        {activeRoute === 'home' && (
          <NoteListView
            config={config}
            notes={publishedNotes}
            loading={loading}
            selectedTag={selectedTag}
            onSelectTag={(tag) => navigateUrl('home', null, tag)}
            onOpenNote={(slug) => navigateUrl('note', slug)}
            backendLabel={storage.getActiveBackendLabel()}
          />
        )}

        {activeRoute === 'tags' && (
          <TagArchiveView
            notes={publishedNotes}
            language={config.site.language}
            baseUrl={config.site.baseUrl}
            onOpenNote={(slug) => navigateUrl('note', slug)}
            onFilterByTag={(tag) => navigateUrl('home', null, tag)}
          />
        )}

        {activeRoute === 'guide' && (
          <GuideView language={config.site.language} onOpenAdmin={handleOpenAdmin} />
        )}

        {activeRoute === 'seo' && (
          <SeoInspectorView config={config} notes={notes} currentJsonLd={jsonLd} />
        )}

        {(activeRoute === 'about' ||
          activeRoute === 'privacy' ||
          activeRoute === 'terms' ||
          activeRoute === 'disclaimer' ||
          activeRoute === 'contact') && (
          <LegalPagesView
            page={activeRoute}
            config={config}
            onBack={() => navigateUrl('home')}
            onNavigateLegal={(page) => navigateUrl(page)}
          />
        )}

        {activeRoute === 'note' && (
          currentNote ? (
            <NoteDetailView
              config={config}
              note={currentNote}
              allPublishedNotes={publishedNotes}
              isAuthenticated={session.authenticated}
              onBack={() => navigateUrl('home')}
              onOpenNote={(slug) => navigateUrl('note', slug)}
              onSelectTag={(tag) => navigateUrl('home', null, tag)}
              onEditNote={(noteToEdit) => {
                setPendingEditNote(noteToEdit);
                navigateUrl('admin');
              }}
            />
          ) : (
            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
              <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                {loading
                  ? en
                    ? 'Loading note...'
                    : 'Memuat catatan...'
                  : en
                  ? 'Note not found'
                  : 'Catatan tidak ditemukan'}
              </h1>
              {!loading && (
                <>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {en
                      ? 'The requested note slug does not exist or is still saved as a Draft.'
                      : 'Slug catatan tidak tersedia atau masih berstatus Draft.'}
                  </p>
                  <a
                    href={buildPageHref('home', config.site.baseUrl)}
                    onClick={(e) => {
                      if (isPlainSpaClick(e)) {
                        e.preventDefault();
                        navigateUrl('home');
                      }
                    }}
                    className="inline-block mt-5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600"
                  >
                    {en ? 'Back to Home' : 'Kembali ke Beranda'}
                  </a>
                </>
              )}
            </main>
          )
        )}

        {activeRoute === 'admin' && session.authenticated && (
          <AdminDashboard
            config={config}
            session={session}
            notes={notes}
            storage={storage}
            isDark={isDark}
            initialEditNote={pendingEditNote}
            onNotesChanged={loadNotes}
            onConfigChanged={(next) => setConfig(next)}
            onThemeModeChanged={(mode) => setIsDark(mode === 'dark')}
            onOpenNotePublic={(slug) => navigateUrl('note', slug)}
            onOpenLegalPage={(page) => navigateUrl(page)}
            onLogout={handleLogout}
          />
        )}

        {activeRoute === 'admin' && !session.authenticated && (
          <main className="max-w-xl mx-auto px-4 py-16 text-center">
            <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              {en ? 'Editor Room Locked' : 'Editor Room Terkunci'}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {en
                ? 'Please authenticate first to manage notes and vault settings.'
                : 'Silakan autentikasi terlebih dahulu untuk mengelola catatan dan pengaturan vault.'}
            </p>
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="mt-5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600"
            >
              {en ? 'Open Login Dialog' : 'Buka Dialog Login'}
            </button>
          </main>
        )}

        {activeRoute !== 'admin' && !(activeRoute === 'note' && currentNote) && (
          <div
            className={`${
              pageShareMeta.narrow ? 'max-w-4xl' : 'max-w-6xl'
            } mx-auto px-4 sm:px-6 pb-4`}
          >
            <ShareBar
              title={pageShareMeta.title}
              url={pageShareMeta.url}
              language={config.site.language}
            />
          </div>
        )}
      </div>

      {/* Quiet Editorial Footer + AdSense Compliance Trust Navigation */}
      <footer className="border-t border-slate-200 dark:border-slate-800 ml-surface py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span>{formatFooterCopyright(config.site.footerCopyright)}</span>
              {buildWaMeUrl(config.site.footerWhatsapp) && (
                <a
                  href={buildWaMeUrl(config.site.footerWhatsapp) || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={en ? 'Contact via WhatsApp' : 'Hubungi via WhatsApp'}
                  title="WhatsApp"
                  className="inline-flex items-center justify-center p-1.5 rounded-md ml-accent-text hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.4 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                  </svg>
                </a>
              )}
            </div>

            <nav
              aria-label={en ? 'Information & legal links' : 'Tautan informasi & legal'}
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              {(
                [
                  { id: 'about', label: en ? 'About' : 'Tentang' },
                  { id: 'privacy', label: en ? 'Privacy Policy' : 'Kebijakan Privasi' },
                  { id: 'terms', label: en ? 'Terms & Conditions' : 'Syarat & Ketentuan' },
                  { id: 'disclaimer', label: 'Disclaimer' },
                  { id: 'contact', label: en ? 'Contact' : 'Kontak' },
                ] as const
              ).map((item) => (
                <a
                  key={item.id}
                  href={buildPageHref(item.id, config.site.baseUrl)}
                  onClick={(e) => {
                    if (isPlainSpaClick(e)) {
                      e.preventDefault();
                      navigateUrl(item.id);
                    }
                  }}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <a
                href={buildPageHref('guide', config.site.baseUrl)}
                onClick={(e) => {
                  if (isPlainSpaClick(e)) {
                    e.preventDefault();
                    navigateUrl('guide');
                  }
                }}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {en ? 'Deploy Guide' : 'Panduan Deploy'}
              </a>
              <a
                href={buildPageHref('seo', config.site.baseUrl)}
                onClick={(e) => {
                  if (isPlainSpaClick(e)) {
                    e.preventDefault();
                    navigateUrl('seo');
                  }
                }}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Sitemap &amp; JSON-LD
              </a>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark
                  ? en
                    ? 'Switch to light mode'
                    : 'Aktifkan mode terang'
                  : en
                  ? 'Switch to dark mode'
                  : 'Aktifkan mode gelap'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? (en ? 'Light' : 'Terang') : en ? 'Dark' : 'Gelap'}</span>
            </button>
          </div>
        </div>
      </footer>

      <CookieConsentBanner
        enabled={config.adsense.enableCookieNotice && activeRoute !== 'admin'}
        siteTitle={config.site.title}
        language={config.site.language}
        baseUrl={config.site.baseUrl}
        onOpenPrivacy={() => navigateUrl('privacy')}
      />

      {loginModalOpen && (
        <AdminLoginModal
          config={config}
          onClose={() => setLoginModalOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}
