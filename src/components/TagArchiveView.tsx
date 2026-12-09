import { ArrowUpRight, Hash, Lock } from 'lucide-react';
import { useMemo } from 'react';
import { isEnglishLang } from '../lib/i18n';
import { buildNoteHref, isPlainSpaClick, resolveSitePathPrefix } from '../lib/seo';
import type { Note, SiteLanguage } from '../types/note';

interface TagArchiveViewProps {
  notes: Note[];
  language?: SiteLanguage;
  baseUrl?: string;
  onOpenNote: (slug: string) => void;
  onFilterByTag: (tag: string) => void;
}

export function TagArchiveView({
  notes,
  language = 'id-ID',
  baseUrl,
  onOpenNote,
  onFilterByTag,
}: TagArchiveViewProps) {
  const en = isEnglishLang(language);
  const pathPrefix = resolveSitePathPrefix(baseUrl);

  const grouped = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const note of notes) {
      const tags = note.tags.length > 0 ? note.tags : [en ? 'untagged' : 'tanpa-tag'];
      for (const tag of tags) {
        const list = map.get(tag) || [];
        list.push(note);
        map.set(tag, list);
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }, [notes, en]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <header className="mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
          {en ? `Topic Index · ${grouped.length} Active Tags` : `Indeks Topik · ${grouped.length} Tag Aktif`}
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
          {en ? 'Notes Archive by Tag' : 'Arsip Catatan Berdasarkan Tag'}
        </h1>
      </header>

      {grouped.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {en ? 'No published notes yet.' : 'Belum ada catatan yang dipublikasikan.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {grouped.map(([tag, items]) => (
            <section
              key={tag}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                <a
                  href={`${pathPrefix}/?tag=${encodeURIComponent(tag)}`}
                  onClick={(e) => {
                    if (isPlainSpaClick(e)) {
                      e.preventDefault();
                      onFilterByTag(tag);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-base font-display font-bold text-slate-900 dark:text-white hover:text-[var(--ml-accent-text)] transition-colors"
                >
                  <Hash className="w-4 h-4 ml-accent-text" />
                  <span>{tag}</span>
                </a>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {en ? `${items.length} ${items.length === 1 ? 'note' : 'notes'}` : `${items.length} catatan`}
                </span>
              </div>

              <ul className="space-y-2.5">
                {items.map((note) => (
                  <li key={`${tag}-${note.slug}`}>
                    <a
                      href={buildNoteHref(note.slug, baseUrl)}
                      onClick={(e) => {
                        if (isPlainSpaClick(e)) {
                          e.preventDefault();
                          onOpenNote(note.slug);
                        }
                      }}
                      className="w-full text-left flex items-start justify-between gap-2 text-sm text-slate-700 dark:text-slate-300 hover:text-[var(--ml-accent-text)] transition-colors"
                    >
                      <span className="line-clamp-1">{note.title}</span>
                      <span className="inline-flex items-center gap-1 shrink-0 text-slate-400">
                        {note.hasLockedBlocks && <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400" />}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
