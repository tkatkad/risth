import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CircleAlert,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  Globe,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  auditAdSenseReadiness,
  generateAdsTxt,
  normalizePublisherId,
} from '../lib/adsense';
import { DEFAULT_CONTACT_NOTE_EN, DEFAULT_CONTACT_NOTE_ID, isEnglishLang } from '../lib/i18n';
import type { StorageAdapter } from '../lib/storage/adapter';
import type { AdSenseConfig, AdminSession, DevLogConfig, Note } from '../types/note';
import type { LegalPageId } from './LegalPagesView';

interface AdSenseComplianceTabProps {
  config: DevLogConfig;
  notes: Note[];
  session: AdminSession;
  storage: StorageAdapter;
  onSaveAdsenseConfig: (nextAdsense: AdSenseConfig) => void;
  onOpenLegalPage: (page: LegalPageId) => void;
}

function downloadAdsTxt(content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ads.txt';
  a.click();
  URL.revokeObjectURL(url);
}

export function AdSenseComplianceTab({
  config,
  notes,
  session,
  storage,
  onSaveAdsenseConfig,
  onOpenLegalPage,
}: AdSenseComplianceTabProps) {
  const [form, setForm] = useState<AdSenseConfig>(config.adsense);
  const [copiedAdsTxt, setCopiedAdsTxt] = useState(false);
  const [syncingAdsTxt, setSyncingAdsTxt] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const en = isEnglishLang(config.site.language);

  useEffect(() => {
    setForm(config.adsense);
  }, [config.adsense]);

  const previewConfig: DevLogConfig = useMemo(
    () => ({ ...config, adsense: form }),
    [config, form]
  );

  const auditItems = useMemo(
    () => auditAdSenseReadiness(previewConfig, notes),
    [previewConfig, notes]
  );

  const adsTxtContent = useMemo(() => generateAdsTxt(form.publisherId), [form.publisherId]);
  const parsedPub = useMemo(() => normalizePublisherId(form.publisherId), [form.publisherId]);

  const passedCount = auditItems.filter((i) => i.status === 'pass').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (form.publisherId.trim() && !parsedPub) {
      setFeedback({
        type: 'err',
        text: en
          ? 'Invalid Publisher ID format. Use ca-pub-XXXXXXXXXXXXXXXX (10–20 digits).'
          : 'Format Publisher ID tidak valid. Gunakan format ca-pub-XXXXXXXXXXXXXXXX (10–20 digit angka).',
      });
      return;
    }

    onSaveAdsenseConfig({
      ...form,
      publisherId: parsedPub ? parsedPub.caPub : form.publisherId.trim(),
    });
    setFeedback({
      type: 'ok',
      text: en
        ? 'AdSense compliance & legal page details saved. Copy public/config.js to commit permanently.'
        : 'Data kepatuhan AdSense & halaman legal berhasil disimpan. Jangan lupa salin config.js untuk deploy permanen.',
    });
  };

  const handleAutofillDefaults = () => {
    const today = new Date().toISOString().split('T')[0];
    setForm((prev) => ({
      ...prev,
      enableCookieNotice: true,
      contactPhone: config.site.footerWhatsapp?.trim() || '+628986886061',
      location: prev.location.trim() || 'Indonesia',
      legalEntityName: `${config.site.title} (${config.site.author})`,
      lastUpdated: today,
      aboutBio: en
        ? `${config.site.title} is a technical notebook, software engineering publication, and open knowledge archive written by ${config.site.author} to help developers and technology learners understand practical system implementations.`
        : `${config.site.title} adalah publikasi catatan teknis, dokumentasi rekayasa perangkat lunak, serta arsip pengetahuan terbuka yang ditulis oleh ${config.site.author} untuk membantu developer dan pembelajar teknologi memahami implementasi sistem secara praktis.`,
      contactNote: en ? DEFAULT_CONTACT_NOTE_EN : DEFAULT_CONTACT_NOTE_ID,
    }));
    setFeedback({
      type: 'ok',
      text: en
        ? 'Default details populated from your site name, author, and footer WhatsApp number. Click Save AdSense Settings to apply.'
        : 'Isian default otomatis telah diisi berdasarkan nama situs, penulis, dan nomor WhatsApp footer Anda. Klik Simpan Pengaturan AdSense untuk menerapkan.',
    });
  };

  const handleCopyAdsTxt = async () => {
    await navigator.clipboard.writeText(adsTxtContent);
    setCopiedAdsTxt(true);
    setTimeout(() => setCopiedAdsTxt(false), 2000);
  };

  const handleCommitAdsTxt = async () => {
    setSyncingAdsTxt(true);
    setFeedback(null);
    try {
      await storage.syncAdsTxtToGitHub(adsTxtContent);
      setFeedback({
        type: 'ok',
        text: en
          ? 'public/ads.txt committed to your GitHub repository.'
          : 'File public/ads.txt berhasil di-commit ke repository GitHub.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : en
            ? 'Failed to commit ads.txt to GitHub.'
            : 'Gagal mengirim ads.txt ke GitHub.',
      });
    } finally {
      setSyncingAdsTxt(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live AdSense Readiness Audit */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 ml-accent-text" />
              <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                {en
                  ? 'Google AdSense Approval Readiness Audit'
                  : 'Audit Prasyarat Persetujuan Google AdSense'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {en
                ? 'Live check of site structure, mandatory legal pages, and published article depth.'
                : 'Pemeriksaan langsung dari struktur situs, halaman wajib, dan jumlah artikel publik saat ini.'}
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 tabular-nums">
            {passedCount} / {auditItems.length} {en ? 'Checks Passed' : 'Syarat Terpenuhi'}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {auditItems.map((item) => (
            <div key={item.id} className="py-3.5 flex items-start gap-3">
              {item.status === 'pass' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : item.status === 'warn' ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <CircleAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.label}
                  </p>
                  <span
                    className={`text-[11px] font-semibold ${
                      item.status === 'pass'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : item.status === 'warn'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {item.status === 'pass'
                      ? en
                        ? 'Ready'
                        : 'Siap'
                      : item.status === 'warn'
                      ? en
                        ? 'Needs Attention'
                        : 'Perlu Perhatian'
                      : en
                      ? 'Required'
                      : 'Wajib Dilengkapi'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Links to Generated Trust Pages */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            {en ? 'Preview Mandatory Pages:' : 'Pratinjau Halaman Wajib:'}
          </span>
          {(
            [
              { id: 'about' as const, label: en ? 'About Us' : 'Tentang Kami' },
              { id: 'privacy' as const, label: en ? 'Privacy Policy' : 'Kebijakan Privasi' },
              { id: 'terms' as const, label: en ? 'Terms & Conditions' : 'Syarat & Ketentuan' },
              { id: 'disclaimer' as const, label: 'Disclaimer' },
              { id: 'contact' as const, label: en ? 'Contact' : 'Kontak' },
            ]
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpenLegalPage(p.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span>{p.label}</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </button>
          ))}
        </div>
      </section>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`px-4 py-3 rounded-xl border text-xs font-medium ${
            feedback.type === 'err'
              ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300'
              : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Manual + Auto-Populated AdSense & Legal Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
              {en
                ? 'AdSense Application & Legal Publisher Identity'
                : 'Data Pengajuan AdSense & Identitas Legal'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {en
                ? 'Default fields are pre-populated; update your active email address and Publisher ID before submitting for review.'
                : 'Seluruh isian dasar sudah otomatis terisi; sesuaikan email aktif dan Publisher ID Anda sebelum mengajukan review.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAutofillDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{en ? 'Refill Smart Defaults' : 'Isi Ulang Default Otomatis'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">
              {en
                ? 'Google AdSense Publisher ID (Optional before signup)'
                : 'Google AdSense Publisher ID (Opsional sebelum daftar)'}
            </label>
            <input
              type="text"
              value={form.publisherId}
              onChange={(e) => setForm((p) => ({ ...p, publisherId: e.target.value }))}
              placeholder="ca-pub-1234567890123456"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {en
                ? 'Official Contact Email (Shown on Contact & Privacy)'
                : 'Email Kontak Resmi Pemilik (Tampil di Kontak & Privasi)'}
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
              placeholder={en ? 'hello@yourdomain.com' : 'halo@domainanda.com'}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {en
                ? 'Official Phone / WhatsApp Number (Defaults from Footer WA)'
                : 'Nomor Telepon / WhatsApp Resmi (Default dari Footer WA)'}
            </label>
            <input
              type="tel"
              value={form.contactPhone}
              onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
              placeholder={config.site.footerWhatsapp || '+628986886061'}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {en
                ? `Automatically inherits footer WhatsApp (${config.site.footerWhatsapp || '+628986886061'}) if left blank.`
                : `Otomatis mewarisi nomor WhatsApp footer (${config.site.footerWhatsapp || '+628986886061'}) bila dikosongkan.`}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              {en ? 'Publisher / Legal Entity Name' : 'Nama Pengelola / Entitas Legal'}
            </label>
            <input
              type="text"
              value={form.legalEntityName}
              onChange={(e) => setForm((p) => ({ ...p, legalEntityName: e.target.value }))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                {en ? 'Location / Country' : 'Lokasi / Negara'}
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {en ? 'Legal Last-Updated Date' : 'Tanggal Pembaruan Legal'}
              </label>
              <input
                type="date"
                value={form.lastUpdated}
                onChange={(e) => setForm((p) => ({ ...p, lastUpdated: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            {en ? '"About Us" Page Description' : 'Deskripsi Halaman "Tentang Kami"'}
          </label>
          <textarea
            rows={3}
            value={form.aboutBio}
            onChange={(e) => setForm((p) => ({ ...p, aboutBio: e.target.value }))}
            className="w-full p-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            {en ? '"Contact Us" Intro Message' : 'Pesan Pengantar Halaman "Kontak"'}
          </label>
          <input
            type="text"
            value={form.contactNote}
            onChange={(e) => setForm((p) => ({ ...p, contactNote: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">
            {en
              ? 'Additional Privacy Policy Clauses (Optional)'
              : 'Ketentuan Tambahan Kebijakan Privasi (Opsional)'}
          </label>
          <textarea
            rows={2}
            value={form.customPrivacyExtra}
            onChange={(e) => setForm((p) => ({ ...p, customPrivacyExtra: e.target.value }))}
            placeholder={
              en
                ? 'e.g., affiliate disclosures or third-party analytics tools if applicable...'
                : 'Misal: keterangan afiliasi atau layanan analitik tambahan jika ada...'
            }
            className="w-full p-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enableVerificationScript}
              onChange={(e) =>
                setForm((p) => ({ ...p, enableVerificationScript: e.target.checked }))
              }
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              {en ? (
                <>
                  <strong>Enable Google AdSense verification script (Auto Ads)</strong> and{' '}
                  <code className="font-mono">google-adsense-account</code> meta tag on indexable public pages (requires valid Publisher ID; automatically disabled in Editor Room &amp; Drafts).
                </>
              ) : (
                <>
                  <strong>Aktifkan injeksi skrip verifikasi Google AdSense (Auto Ads)</strong> dan meta{' '}
                  <code className="font-mono">google-adsense-account</code> di halaman publik (memerlukan Publisher ID valid; otomatis nonaktif di Editor Room &amp; Draft).
                </>
              )}
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enableCookieNotice}
              onChange={(e) => setForm((p) => ({ ...p, enableCookieNotice: e.target.checked }))}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              {en ? (
                <>
                  <strong>Show privacy cookie consent banner</strong> to new visitors (recommended for GDPR &amp; AdSense personalized ad compliance).
                </>
              ) : (
                <>
                  <strong>Tampilkan banner pemberitahuan cookie privasi</strong> untuk pengunjung baru (disarankan untuk kepatuhan GDPR &amp; iklan personalisasi AdSense).
                </>
              )}
            </span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2.5 text-xs font-semibold rounded-lg ml-cta-btn min-h-[40px]"
          >
            {en ? 'Save AdSense Settings' : 'Simpan Pengaturan AdSense'}
          </button>
        </div>
      </form>

      {/* ads.txt Generator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              {en ? 'ads.txt File Generator' : 'Generator File'}{' '}
              {!en && <code className="font-mono">ads.txt</code>}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {en ? (
                <>
                  Must be served at root domain (<code className="font-mono">https://yourdomain.com/ads.txt</code>).
                </>
              ) : (
                <>
                  Wajib ditempatkan di root domain (<code className="font-mono">https://domainanda.com/ads.txt</code>).
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAdsTxt}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {copiedAdsTxt ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAdsTxt ? (en ? 'Copied' : 'Tersalin') : en ? 'Copy' : 'Salin'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadAdsTxt(adsTxtContent)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg ml-cta-btn"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{en ? 'Download ads.txt' : 'Unduh ads.txt'}</span>
            </button>
            {config.storageMode === 'github' && session.githubToken && (
              <button
                type="button"
                disabled={syncingAdsTxt}
                onClick={handleCommitAdsTxt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Globe className="w-3.5 h-3.5 ml-accent-text" />
                <span>
                  {syncingAdsTxt
                    ? en
                      ? 'Uploading...'
                      : 'Mengunggah...'
                    : en
                    ? 'Commit to GitHub'
                    : 'Commit ke GitHub'}
                </span>
              </button>
            )}
          </div>
        </div>
        <pre className="p-4 text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#0B1120] overflow-x-auto">
          {adsTxtContent}
        </pre>
      </section>
    </div>
  );
}
