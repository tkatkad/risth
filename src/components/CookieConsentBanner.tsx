import { useEffect, useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import { buildPageHref, isPlainSpaClick } from '../lib/seo';
import type { SiteLanguage } from '../types/note';

const CONSENT_KEY = 'mindlog_cookie_consent_v1';

interface CookieConsentBannerProps {
  enabled: boolean;
  siteTitle: string;
  language?: SiteLanguage;
  baseUrl?: string;
  onOpenPrivacy: () => void;
}

export function CookieConsentBanner({
  enabled,
  siteTitle,
  language = 'id-ID',
  baseUrl,
  onOpenPrivacy,
}: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);
  const en = isEnglishLang(language);
  const privacyHref = buildPageHref('privacy', baseUrl);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(false);
    }
  }, [enabled]);

  if (!visible) return null;

  const handleChoice = (choice: 'all' | 'essential') => {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, at: new Date().toISOString() }));
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label={en ? 'Cookie and privacy notice' : 'Pemberitahuan cookie dan privasi'}
      className="fixed bottom-3 left-3 right-3 z-40 max-w-4xl mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-lg px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
    >
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        {en ? (
          <>
            <strong>{siteTitle}</strong> uses local storage &amp; cookies for display preferences and relevant ad delivery. View our{' '}
            <a
              href={privacyHref}
              onClick={(e) => {
                if (isPlainSpaClick(e)) {
                  e.preventDefault();
                  onOpenPrivacy();
                }
              }}
              className="font-semibold ml-accent-text underline underline-offset-2"
            >
              Privacy Policy
            </a>
            .
          </>
        ) : (
          <>
            <strong>{siteTitle}</strong> menggunakan penyimpanan lokal &amp; cookie untuk preferensi tampilan serta penayangan iklan yang relevan. Lihat{' '}
            <a
              href={privacyHref}
              onClick={(e) => {
                if (isPlainSpaClick(e)) {
                  e.preventDefault();
                  onOpenPrivacy();
                }
              }}
              className="font-semibold ml-accent-text underline underline-offset-2"
            >
              Kebijakan Privasi
            </a>
            .
          </>
        )}
      </p>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          {en ? 'Essential Only' : 'Esensial Saja'}
        </button>
        <button
          type="button"
          onClick={() => handleChoice('all')}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg ml-cta-btn whitespace-nowrap"
        >
          {en ? 'Accept' : 'Setuju'}
        </button>
      </div>
    </aside>
  );
}
