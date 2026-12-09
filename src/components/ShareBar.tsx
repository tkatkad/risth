import { Check } from 'lucide-react';
import { useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import type { SiteLanguage } from '../types/note';

interface ShareBarProps {
  title: string;
  url: string;
  compact?: boolean;
  language?: SiteLanguage;
}

export function ShareBar({ title, url, compact = false, language = 'id-ID' }: ShareBarProps) {
  const [igCopied, setIgCopied] = useState(false);
  const en = isEnglishLang(language);

  const shareText = title.trim();
  const safeUrl = url.trim();

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${safeUrl}`)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(shareText)}`;
  const xHref = `https://x.com/intent/tweet?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(shareText)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(safeUrl)}`;

  const handleInstagramShare = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${safeUrl}`);
      setIgCopied(true);
      setTimeout(() => setIgCopied(false), 3200);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts; anchor navigation still proceeds
    }
  };

  const buttonClass =
    'inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-[var(--ml-accent)] hover:text-[var(--ml-accent-text)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)]';

  return (
    <section
      aria-label={en ? 'Share this page' : 'Bagikan halaman ini'}
      className={
        compact
          ? 'pt-6 mt-8 border-t border-slate-200 dark:border-slate-800'
          : 'pt-6 border-t border-slate-200 dark:border-slate-800'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {en ? 'Share this page' : 'Bagikan halaman ini'}
          </p>
          {igCopied ? (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 mt-0.5">
              <Check className="w-3 h-3 shrink-0" />
              <span>
                {en
                  ? 'Link & title copied to clipboard — ready to paste on Instagram.'
                  : 'Tautan & judul disalin ke clipboard — siap ditempel di Instagram.'}
              </span>
            </p>
          ) : (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {en
                ? 'Send via WhatsApp, Telegram, X, Instagram, or Facebook'
                : 'Kirim via WhatsApp, Telegram, X, Instagram, atau Facebook'}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* WhatsApp */}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on WhatsApp' : 'Bagikan ke WhatsApp'}
            title={en ? 'Share on WhatsApp' : 'Bagikan ke WhatsApp'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.4 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
            </svg>
          </a>

          {/* Telegram */}
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on Telegram' : 'Bagikan ke Telegram'}
            title={en ? 'Share on Telegram' : 'Bagikan ke Telegram'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
            </svg>
          </a>

          {/* X (Twitter) */}
          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on X' : 'Bagikan ke X'}
            title={en ? 'Share on X' : 'Bagikan ke X'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[17px] h-[17px] fill-current" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>

          {/* Instagram (copies caption + URL & opens Instagram) */}
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleInstagramShare}
            aria-label={
              en
                ? 'Share to Instagram (copy link & open Instagram)'
                : 'Bagikan ke Instagram (salin tautan & buka Instagram)'
            }
            title={
              en
                ? 'Share to Instagram (copy link & open Instagram)'
                : 'Bagikan ke Instagram (salin tautan & buka Instagram)'
            }
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.9 1.35a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
            </svg>
          </a>

          {/* Facebook */}
          <a
            href={facebookHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on Facebook' : 'Bagikan ke Facebook'}
            title={en ? 'Share on Facebook' : 'Bagikan ke Facebook'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.29-.04-1.3-.12-2.48-.12-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32z" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
