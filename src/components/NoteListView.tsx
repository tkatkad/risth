import { ArrowUpRight, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import { extractNoteThumbnail } from '../lib/markdown';
import { buildNoteHref, buildPageHref, isPlainSpaClick, resolveSitePathPrefix } from '../lib/seo';
import type { DevLogConfig, Note } from '../types/note';

function NoteCardThumbnail({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <div className="w-24 h-24 sm:w-36 sm:h-28 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 shadow-2xs">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}

interface NoteListViewProps {
  config: DevLogConfig;
  notes: Note[];
  loading: boolean;
  selectedTag: string;
  onSelectTag: (tag: string) => void;
  onOpenNote: (slug: string) => void;
  backendLabel: string;
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function NoteListView({
  config,
  notes,
  loading,
  selectedTag,
  onSelectTag,
  onOpenNote,
  backendLabel,
}: NoteListViewProps) {
  const [query, setQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q') || '';
  });
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [currentPage, setCurrentPage] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const raw = Number(new URLSearchParams(window.location.search).get('page'));
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  });

  const en = isEnglishLang(config.site.language);
  const pageSize = Math.max(2, config.site.notesPerPage || 5);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tagQ = q.replace(/^#+/, '');
    const list = notes.filter((n) => {
      if (selectedTag && !n.tags.includes(selectedTag)) return false;
      if (!q) return true;
      if (q.startsWith('#')) {
        return tagQ ? n.tags.some((t) => t.toLowerCase().includes(tagQ)) : true;
      }
      return (
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) =>
      sortOrder === 'newest'
        ? b.updatedAt.localeCompare(a.updatedAt)
        : a.updatedAt.localeCompare(b.updatedAt)
    );
  }, [notes, selectedTag, query, sortOrder]);

  // Reset ke halaman 1 hanya saat filter/pencarian/urutan berubah setelah mount
  const hasMountedRef = useRef(false);
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    setCurrentPage(1);
  }, [query, selectedTag, sortOrder, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredNotes.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedNotes = filteredNotes.slice(startIdx, startIdx + pageSize);

  const buildListPageHref = (page: number): string => {
    const prefix = resolveSitePathPrefix(config.site.baseUrl);
    const params = new URLSearchParams();
    if (selectedTag) params.set('tag', selectedTag);
    if (query.trim()) params.set('q', query.trim());
    if (page > 1) params.set('page', String(page));
    const qs = params.toString();
    return `${prefix}/${qs ? `?${qs}` : ''}`;
  };

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', buildListPageHref(clamped));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Editorial Hero Introduction */}
      <section className="max-w-3xl mb-10">
        {config.site.showHeroKicker !== false && (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
            {config.site.heroKicker.trim() ||
              `${backendLabel} · ${
                en
                  ? 'Partial AES-GCM Encryption · Auto-SEO JSON-LD'
                  : 'Enkripsi Parsial AES-GCM · Auto-SEO JSON-LD'
              }`}
          </p>
        )}
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] text-balance">
          {(config.site.heroTitle || '').trim() ||
            (en ? 'Developer Notes & Thinking Space' : 'Catatan Developer & Ruang Pikir')}
        </h1>
        {config.site.description.trim() && (
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {config.site.description}
          </p>
        )}
      </section>

      {/* Search & Interactive Tag Filter Toolbar */}
      <section
        aria-label={en ? 'Search and filter notes' : 'Pencarian dan filter catatan'}
        className="pb-6 mb-8 border-b border-slate-200 dark:border-slate-800 space-y-4"
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                en
                  ? 'Search note titles, summaries, or #tag...'
                  : 'Cari judul catatan, ringkasan, atau #tag...'
              }
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--ml-accent)] min-h-[42px]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 min-h-[42px]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 mx-2 hidden sm:block" />
              <button
                type="button"
                onClick={() => setSortOrder('newest')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sortOrder === 'newest'
                    ? 'ml-accent-bg'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {en ? 'Newest' : 'Terbaru'}
              </button>
              <button
                type="button"
                onClick={() => setSortOrder('oldest')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  sortOrder === 'oldest'
                    ? 'ml-accent-bg'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {en ? 'Oldest' : 'Terlama'}
              </button>
            </div>
          </div>
        </div>

        {selectedTag && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span>
              {en ? 'Active topic filter:' : 'Filter topik aktif:'}{' '}
              <strong className="ml-accent-text">#{selectedTag}</strong>
            </span>
            <a
              href={buildPageHref('home', config.site.baseUrl)}
              onClick={(e) => {
                if (isPlainSpaClick(e)) {
                  e.preventDefault();
                  onSelectTag('');
                }
              }}
              className="font-medium underline underline-offset-4 hover:text-slate-900 dark:hover:text-white"
            >
              {en ? 'Show all notes' : 'Tampilkan semua catatan'}
            </a>
          </div>
        )}
      </section>

      {/* Notes Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 animate-pulse"
            >
              <div className="h-6 w-2/3 bg-slate-200 dark:bg-slate-800 rounded mb-3" />
              <div className="h-4 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
            </div>
          ))}
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-10 text-center">
          <p className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
            {en ? 'No matching notes found' : 'Tidak ada catatan yang cocok'}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            {en
              ? 'Try changing your search keywords or resetting the active tag filter.'
              : 'Coba ubah kata kunci pencarian atau reset filter tag yang aktif.'}
          </p>
          {(query || selectedTag) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSelectTag('');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg ml-cta-btn transition-opacity"
            >
              {en ? 'Reset Filters' : 'Reset Filter'}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {paginatedNotes.map((note) => {
              const thumbnailUrl = extractNoteThumbnail(note);
              const noteHref = buildNoteHref(note.slug, config.site.baseUrl);
              return (
                <article key={note.slug} className="py-7 first:pt-6 last:pb-6 group">
                  <a
                    href={noteHref}
                    onClick={(e) => {
                      if (isPlainSpaClick(e)) {
                        e.preventDefault();
                        onOpenNote(note.slug);
                      }
                    }}
                    className="w-full text-left block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)] rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4 sm:gap-6">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-[var(--ml-accent-text)] transition-colors">
                            {note.title}
                          </h2>
                          {!thumbnailUrl && (
                            <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-[var(--ml-accent-text)] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          )}
                        </div>

                        <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl line-clamp-3">
                          {note.summary}
                        </p>
                      </div>

                      {thumbnailUrl && (
                        <NoteCardThumbnail src={thumbnailUrl} alt={note.title} />
                      )}
                    </div>
                  </a>
                </article>
              );
            })}
          </div>

          {/* Frontpage Pagination Navigation */}
          <nav
            aria-label={en ? 'Notes list pagination' : 'Paginasi daftar catatan'}
            className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {en
                ? `Showing ${startIdx + 1}–${Math.min(startIdx + pageSize, filteredNotes.length)} of ${filteredNotes.length} notes (Page ${safePage} of ${totalPages})`
                : `Menampilkan ${startIdx + 1}–${Math.min(startIdx + pageSize, filteredNotes.length)} dari ${filteredNotes.length} catatan (Halaman ${safePage} dari ${totalPages})`}
            </p>

            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {safePage <= 1 ? (
                <span
                  aria-disabled="true"
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 opacity-40 pointer-events-none whitespace-nowrap min-h-[40px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{en ? 'Previous' : 'Sebelumnya'}</span>
                </span>
              ) : (
                <a
                  href={buildListPageHref(safePage - 1)}
                  rel="prev"
                  onClick={(e) => {
                    if (isPlainSpaClick(e)) {
                      e.preventDefault();
                      goToPage(safePage - 1);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[40px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{en ? 'Previous' : 'Sebelumnya'}</span>
                </a>
              )}

              {getPageNumbers(safePage, totalPages).map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`el-${idx}`}
                    className="px-2 text-xs text-slate-400 select-none"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ) : (
                  <a
                    key={item}
                    href={buildListPageHref(item)}
                    aria-current={item === safePage ? 'page' : undefined}
                    onClick={(e) => {
                      if (isPlainSpaClick(e)) {
                        e.preventDefault();
                        goToPage(item);
                      }
                    }}
                    className={`inline-flex items-center justify-center min-w-[40px] min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors tabular-nums ${
                      item === safePage
                        ? 'ml-accent-bg'
                        : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item}
                  </a>
                )
              )}

              {safePage >= totalPages ? (
                <span
                  aria-disabled="true"
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 opacity-40 pointer-events-none whitespace-nowrap min-h-[40px]"
                >
                  <span>{en ? 'Next' : 'Berikutnya'}</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              ) : (
                <a
                  href={buildListPageHref(safePage + 1)}
                  rel="next"
                  onClick={(e) => {
                    if (isPlainSpaClick(e)) {
                      e.preventDefault();
                      goToPage(safePage + 1);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[40px]"
                >
                  <span>{en ? 'Next' : 'Berikutnya'}</span>
                  <ChevronRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </nav>
        </>
      )}
    </main>
  );
}
