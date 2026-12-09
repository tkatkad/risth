import { ArrowLeft, Check, Copy, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { buildWaMeUrl } from '../lib/config';
import { isEnglishLang } from '../lib/i18n';
import { buildPageHref, isPlainSpaClick } from '../lib/seo';
import type { DevLogConfig } from '../types/note';

export type LegalPageId = 'about' | 'privacy' | 'terms' | 'disclaimer' | 'contact';

interface LegalPagesViewProps {
  page: LegalPageId;
  config: DevLogConfig;
  onBack: () => void;
  onNavigateLegal: (page: LegalPageId) => void;
}

export function LegalPagesView({
  page,
  config,
  onBack,
  onNavigateLegal,
}: LegalPagesViewProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderSubject, setSenderSubject] = useState('');
  const [senderMessage, setSenderMessage] = useState('');

  const en = isEnglishLang(config.site.language);
  const siteTitle = config.site.title || 'Mind Log';
  const baseUrl = config.site.baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  const entity = config.adsense.legalEntityName || `${siteTitle} (${config.site.author})`;
  const email = config.adsense.contactEmail || 'redaksi@mindlog.example.com';
  const phone =
    config.adsense.contactPhone?.trim() || config.site.footerWhatsapp?.trim() || '+628986886061';
  const waHref = buildWaMeUrl(phone);
  const location = config.adsense.location || 'Indonesia';
  const lastUpdated = config.adsense.lastUpdated || '2026-12-08';

  const navTabs: Array<{ id: LegalPageId; label: string }> = en
    ? [
        { id: 'about', label: 'About Us' },
        { id: 'privacy', label: 'Privacy Policy' },
        { id: 'terms', label: 'Terms & Conditions' },
        { id: 'disclaimer', label: 'Disclaimer' },
        { id: 'contact', label: 'Contact' },
      ]
    : [
        { id: 'about', label: 'Tentang Kami' },
        { id: 'privacy', label: 'Kebijakan Privasi' },
        { id: 'terms', label: 'Syarat & Ketentuan' },
        { id: 'disclaimer', label: 'Disclaimer' },
        { id: 'contact', label: 'Kontak' },
      ];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // ignore
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    senderSubject ||
      (en
        ? `[${siteTitle}] Message from ${senderName || 'Reader'}`
        : `[${siteTitle}] Pesan dari ${senderName || 'Pembaca'}`)
  )}&body=${encodeURIComponent(senderMessage)}`;

  const waMessageHref = waHref
    ? `${waHref}?text=${encodeURIComponent(
        en
          ? `Hello ${siteTitle} team${senderName ? `, I am ${senderName}` : ''}.${
              senderSubject ? `\nSubject: ${senderSubject}` : ''
            }${senderMessage ? `\n\n${senderMessage}` : ''}`
          : `Halo pengelola ${siteTitle}${senderName ? `, saya ${senderName}` : ''}.${
              senderSubject ? `\nPerihal: ${senderSubject}` : ''
            }${senderMessage ? `\n\n${senderMessage}` : ''}`
      )}`
    : null;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
        <a
          href={buildPageHref('home', config.site.baseUrl)}
          onClick={(e) => {
            if (isPlainSpaClick(e)) {
              e.preventDefault();
              onBack();
            }
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{en ? 'Back to Home' : 'Kembali ke Beranda'}</span>
        </a>

        <nav
          aria-label={en ? 'Legal and info page navigation' : 'Navigasi halaman informasi'}
          className="flex flex-wrap items-center gap-1.5"
        >
          {navTabs.map((t) => (
            <a
              key={t.id}
              href={buildPageHref(t.id, config.site.baseUrl)}
              aria-current={page === t.id ? 'page' : undefined}
              onClick={(e) => {
                if (isPlainSpaClick(e)) {
                  e.preventDefault();
                  onNavigateLegal(t.id);
                }
              }}
              className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                page === t.id
                  ? 'ml-accent-bg'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </a>
          ))}
        </nav>
      </div>

      {page === 'about' && (
        <article className="devlog-prose max-w-3xl">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? `Publication Profile · ${entity}` : `Profil Publikasi · ${entity}`}
          </p>
          <h1 className="mt-1">{en ? `About ${siteTitle}` : `Tentang ${siteTitle}`}</h1>
          <p>{config.adsense.aboutBio}</p>

          <h2>{en ? 'Editorial Mission & Content Standards' : 'Misi Editorial & Standar Konten'}</h2>
          <p>
            {en ? (
              <>
                All articles and technical documentation published on <strong>{siteTitle}</strong> are originally authored from real-world engineering implementations, system architecture experiments, and official technology references. We strive to keep information accurate, include testable code examples, and update notes whenever underlying versions evolve.
              </>
            ) : (
              <>
                Seluruh artikel dan dokumentasi teknis di <strong>{siteTitle}</strong> ditulis secara orisinal berdasarkan pengalaman implementasi nyata, eksperimen arsitektur sistem, serta rujukan resmi teknologi terkait. Kami berkomitmen menjaga akurasi informasi, menyertakan contoh kode yang dapat diuji, dan memperbarui catatan bila terdapat perubahan versi teknologi.
              </>
            )}
          </p>

          <h2>{en ? 'Transparency & Reader Privacy' : 'Transparansi & Privasi Pembaca'}</h2>
          <p>
            {en ? (
              <>
                Public note sections are freely accessible to everyone without registration. Selected technical notes contain locally encrypted archive blocks (<em>partial client-side encryption</em>) reserved for the site owner without affecting the readability of public educational material.
              </>
            ) : (
              <>
                Bagian catatan publik dapat diakses secara bebas dan gratis oleh siapa saja. Beberapa catatan teknis memuat blok arsip privat terenkripsi (<em>partial client-side encryption</em>) yang ditujukan khusus bagi pemilik catatan tanpa memengaruhi keterbacaan materi edukasi publik.
              </>
            )}
          </p>

          <h2>{en ? 'Publisher Details' : 'Pengelola Situs'}</h2>
          <ul>
            <li>
              <strong>{en ? 'Publication / Publisher:' : 'Nama Publikasi / Pengelola:'}</strong>{' '}
              {entity}
            </li>
            <li>
              <strong>{en ? 'Lead Author:' : 'Penulis Utama:'}</strong> {config.site.author}
            </li>
            <li>
              <strong>{en ? 'Location:' : 'Lokasi:'}</strong> {location}
            </li>
            <li>
              <strong>{en ? 'Official Email:' : 'Email Korespondensi:'}</strong>{' '}
              <a href={`mailto:${email}`}>{email}</a>
            </li>
            {phone && (
              <li>
                <strong>{en ? 'WhatsApp / Phone:' : 'WhatsApp / Telepon:'}</strong>{' '}
                {waHref ? (
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    {phone}
                  </a>
                ) : (
                  phone
                )}
              </li>
            )}
          </ul>
        </article>
      )}

      {page === 'privacy' && (
        <article className="devlog-prose max-w-3xl">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? `Last updated: ${lastUpdated} · ${entity}` : `Terakhir diperbarui: ${lastUpdated} · ${entity}`}
          </p>
          <h1 className="mt-1">{en ? 'Privacy Policy' : 'Kebijakan Privasi'}</h1>
          <p>
            {en ? (
              <>
                Visitor privacy is important to <strong>{siteTitle}</strong> ({baseUrl}). This Privacy Policy outlines the types of information collected, how it is used, and your rights when browsing this website.
              </>
            ) : (
              <>
                Privasi pengunjung adalah hal yang penting bagi <strong>{siteTitle}</strong> ({baseUrl}). Dokumen Kebijakan Privasi ini menjelaskan jenis informasi yang dikumpulkan, bagaimana informasi tersebut digunakan, dan hak Anda saat mengakses situs ini.
              </>
            )}
          </p>

          <h2>{en ? '1. Log Files & Visit Analytics' : '1. File Log & Analitik Kunjungan'}</h2>
          <p>
            {en
              ? `Like standard websites, ${siteTitle} may log non-personal technical metadata such as browser User-Agent, visited pages, access timestamps, and referring URLs solely for technical maintenance, search engine crawler diagnostics, and measuring helpful content.`
              : `Seperti situs web standar lainnya, ${siteTitle} dapat mencatat informasi teknis non-pribadi seperti jenis peramban (User-Agent), halaman yang dikunjungi, waktu akses, dan perujuk (referer) untuk keperluan pemeliharaan teknis, deteksi bot mesin pencari, serta evaluasi konten yang paling bermanfaat bagi pembaca.`}
          </p>

          <h2>{en ? '2. Cookies, Local Storage & Google AdSense' : '2. Cookie, Penyimpanan Lokal & Google AdSense'}</h2>
          <p>
            {en ? (
              <>
                This website uses browser local storage (<code>localStorage</code>) strictly to remember display preferences (light/dark theme, cookie notice acknowledgement) without collecting personal identity data.
              </>
            ) : (
              <>
                Situs ini menggunakan penyimpanan lokal peramban (<code>localStorage</code>) untuk menyimpan preferensi tampilan Anda (mode terang/gelap, pilihan persetujuan cookie) tanpa mengumpulkan data identitas pribadi.
              </>
            )}
          </p>
          <p>
            {en
              ? 'When Google AdSense advertising is enabled on this site:'
              : 'Apabila iklan Google AdSense diaktifkan pada situs ini:'}
          </p>
          <ul>
            <li>
              {en ? (
                <>
                  Third-party vendors, including <strong>Google</strong>, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites.
                </>
              ) : (
                <>
                  Vendor pihak ketiga, termasuk <strong>Google</strong>, menggunakan cookie untuk menayangkan iklan berdasarkan kunjungan pengguna sebelumnya ke situs ini atau situs web lain di internet.
                </>
              )}
            </li>
            <li>
              {en
                ? `Google's use of advertising cookies enables it and its partners to serve ads to visitors based on their visits to ${siteTitle} and/or other sites across the Internet.`
                : `Penggunaan cookie periklanan oleh Google memungkinkan Google dan mitranya menayangkan iklan kepada pengguna berdasarkan kunjungan mereka ke ${siteTitle} dan/atau situs lain di internet.`}
            </li>
            <li>
              {en ? (
                <>
                  Users may opt out of personalized advertising by visiting{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Ads Settings (adssettings.google.com)
                  </a>{' '}
                  or via{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    aboutads.info
                  </a>.
                </>
              ) : (
                <>
                  Pengguna dapat memilih untuk menonaktifkan iklan yang dipersonalisasi dengan mengunjungi halaman{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Pengaturan Iklan Google (adssettings.google.com)
                  </a>{' '}
                  atau melalui{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    aboutads.info
                  </a>.
                </>
              )}
            </li>
          </ul>

          <h2>{en ? '3. Client-Side Encryption Compliance' : '3. Kepatuhan Enkripsi Sisi Klien'}</h2>
          <p>
            {en
              ? 'Decryption of encrypted note segments (Web Crypto AES-GCM) runs exclusively inside your browser memory. Passwords entered to unlock encrypted sections are never transmitted to our servers or third parties.'
              : 'Fitur dekripsi blok terenkripsi (Web Crypto AES-GCM) berjalan sepenuhnya di memori peramban Anda. Password yang Anda masukkan saat membuka blok terkunci tidak pernah dikirimkan ke server kami maupun pihak ketiga.'}
          </p>

          <h2>{en ? '4. Visitor Data Rights (GDPR & Privacy)' : '4. Hak Pengunjung (GDPR & Perlindungan Data Pribadi)'}</h2>
          <p>
            {en
              ? 'You have the right to disable cookies via your browser settings, request deletion of prior email correspondence, or contact us for any privacy clarification.'
              : 'Anda berhak menonaktifkan cookie melalui pengaturan peramban masing-masing, meminta penghapusan data korespondensi email yang pernah dikirimkan, atau menghubungi kami untuk klarifikasi kebijakan data.'}
          </p>

          {config.adsense.customPrivacyExtra && (
            <>
              <h2>{en ? '5. Additional Publisher Disclosures' : '5. Ketentuan Tambahan Pengelola'}</h2>
              <p>{config.adsense.customPrivacyExtra}</p>
            </>
          )}

          <h2>{en ? 'Privacy Contact' : 'Kontak Privasi'}</h2>
          <p>
            {en ? (
              <>
                If you have questions regarding this Privacy Policy, please contact us via email at{' '}
                <a href={`mailto:${email}`}>{email}</a>
                {phone && (
                  <>
                    {' '}or official WhatsApp / phone{' '}
                    {waHref ? (
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        {phone}
                      </a>
                    ) : (
                      phone
                    )}
                  </>
                )}
                .
              </>
            ) : (
              <>
                Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini, silakan hubungi kami melalui email{' '}
                <a href={`mailto:${email}`}>{email}</a>
                {phone && (
                  <>
                    {' '}atau WhatsApp / telepon resmi{' '}
                    {waHref ? (
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        {phone}
                      </a>
                    ) : (
                      phone
                    )}
                  </>
                )}
                .
              </>
            )}
          </p>
        </article>
      )}

      {page === 'terms' && (
        <article className="devlog-prose max-w-3xl">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? `Last updated: ${lastUpdated} · ${entity}` : `Terakhir diperbarui: ${lastUpdated} · ${entity}`}
          </p>
          <h1 className="mt-1">{en ? 'Terms & Conditions' : 'Syarat & Ketentuan Penggunaan'}</h1>
          <p>
            {en ? (
              <>
                By accessing and reading content on <strong>{siteTitle}</strong> ({baseUrl}), you agree to be bound by the following terms and conditions.
              </>
            ) : (
              <>
                Dengan mengakses dan membaca materi di <strong>{siteTitle}</strong> ({baseUrl}), Anda menyetujui syarat dan ketentuan penggunaan di bawah ini.
              </>
            )}
          </p>

          <h2>{en ? '1. Content & Code Snippet Usage' : '1. Penggunaan Konten & Cuplikan Kode'}</h2>
          <p>
            {en ? (
              <>
                Tutorials, documentation, and editorial articles on this site are provided for educational and software engineering reference. You may adapt and use code snippets in personal or commercial projects, provided you do not bulk-scrape or republish full articles without attribution linking back to {siteTitle}.
              </>
            ) : (
              <>
                Artikel tutorial, dokumentasi, dan tulisan editorial di situs ini disediakan untuk tujuan edukasi dan referensi pengembangan perangkat lunak. Anda diperbolehkan memodifikasi serta memakai cuplikan kode contoh pada proyek pribadi maupun komersial, namun dilarang menyalin ulang keseluruhan artikel secara massal (<em>scraping</em> / <em>republishing</em>) tanpa menyertakan atribusi sumber tautan ke {siteTitle}.
              </>
            )}
          </p>

          <h2>{en ? '2. Prohibited Activities' : '2. Penggunaan yang Dilarang'}</h2>
          <ul>
            <li>
              {en ? (
                <>
                  Attempting unauthorized access (<em>brute-force</em>, script injection, or service disruption) against our hosting infrastructure or Editor Room.
                </>
              ) : (
                <>
                  Melakukan percobaan akses tidak sah (<em>brute-force</em>, injeksi skrip, atau perusakan layanan) terhadap infrastruktur hosting maupun Editor Room.
                </>
              )}
            </li>
            <li>
              {en
                ? `Using site materials for fraud, spam, or activities violating applicable laws in ${location}.`
                : `Menggunakan konten situs untuk aktivitas penipuan, spam, atau pelanggaran hukum yang berlaku di ${location}.`}
            </li>
          </ul>

          <h2>{en ? '3. Third-Party Links' : '3. Tautan ke Situs Pihak Ketiga'}</h2>
          <p>
            {en
              ? 'This site may reference external documentation (such as GitHub, Cloudflare, or web standards portals). We have no control over the content or privacy practices of external websites.'
              : 'Situs ini dapat mencantumkan tautan rujukan ke dokumentasi eksternal (misalnya GitHub, Cloudflare, atau dokumentasi standar web). Kami tidak memiliki kendali atas isi dan kebijakan situs eksternal tersebut.'}
          </p>

          <h2>{en ? '4. Modifications to Terms' : '4. Perubahan Ketentuan'}</h2>
          <p>
            {en
              ? `${siteTitle} reserves the right to revise these Terms & Conditions at any time. The latest revision date is always displayed at the top of this page.`
              : `Pengelola ${siteTitle} berhak memperbarui Syarat & Ketentuan ini sewaktu-waktu tanpa pemberitahuan sebelumnya. Tanggal pembaruan terbaru selalu dicantumkan di bagian atas halaman ini.`}
          </p>

          <h2>{en ? '5. Questions & Inquiries' : '5. Pertanyaan & Klarifikasi'}</h2>
          <p>
            {en ? (
              <>
                Questions regarding content usage may be directed to <a href={`mailto:${email}`}>{email}</a>
                {phone && (
                  <>
                    {' '}or via WhatsApp{' '}
                    {waHref ? (
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        {phone}
                      </a>
                    ) : (
                      phone
                    )}
                  </>
                )}
                .
              </>
            ) : (
              <>
                Pertanyaan terkait penggunaan konten dapat dikirimkan ke <a href={`mailto:${email}`}>{email}</a>
                {phone && (
                  <>
                    {' '}atau melalui WhatsApp{' '}
                    {waHref ? (
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        {phone}
                      </a>
                    ) : (
                      phone
                    )}
                  </>
                )}
                .
              </>
            )}
          </p>
        </article>
      )}

      {page === 'disclaimer' && (
        <article className="devlog-prose max-w-3xl">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {en ? `Last updated: ${lastUpdated} · ${entity}` : `Terakhir diperbarui: ${lastUpdated} · ${entity}`}
          </p>
          <h1 className="mt-1">{en ? 'Disclaimer' : 'Disclaimer (Penyangkalan)'}</h1>
          <p>
            {en ? (
              <>
                All information published on <strong>{siteTitle}</strong> ({baseUrl}) is provided in good faith strictly for general technical knowledge and educational purposes.
              </>
            ) : (
              <>
                Seluruh informasi yang diterbitkan di <strong>{siteTitle}</strong> ({baseUrl}) disajikan dengan itikad baik dan semata-mata untuk tujuan informasi teknis serta edukasi umum.
              </>
            )}
          </p>

          <h2>{en ? '1. Technical Accuracy & Implementation Risk' : '1. Akurasi Teknis & Risiko Penerapan'}</h2>
          <p>
            {en ? (
              <>
                Software engineering evolves rapidly. While we endeavor to keep every guide and configuration accurate, we make no absolute warranty regarding completeness, reliability, or suitability for your production environment. Any action taken based on information from this site is strictly at your own risk, and testing in a <em>staging</em> environment is always recommended.
              </>
            ) : (
              <>
                Teknologi perangkat lunak berkembang cepat. Meskipun kami berupaya menjaga setiap panduan dan konfigurasi tetap akurat, kami tidak memberikan jaminan mutlak atas kelengkapan, keandalan, atau kesesuaian materi terhadap sistem produksi Anda. Segala tindakan yang Anda ambil berdasarkan informasi dari situs ini sepenuhnya menjadi tanggung jawab Anda sendiri, dan disarankan selalu melakukan uji coba di lingkungan <em>staging</em> terlebih dahulu.
              </>
            )}
          </p>

          <h2>{en ? '2. Advertising & External Link Transparency' : '2. Transparansi Iklan & Tautan Eksternal'}</h2>
          <p>
            {en
              ? 'This site may display third-party advertisements (including Google AdSense) to support domain maintenance and keep technical guides free for readers. Displaying an ad does not constitute personal endorsement by the publisher.'
              : 'Situs ini dapat menayangkan iklan pihak ketiga (termasuk Google AdSense) untuk mendukung biaya operasional domain dan pemeliharaan dokumentasi gratis bagi pembaca. Penayangan iklan tidak merupakan bentuk dukungan atau rekomendasi pribadi dari pengelola terhadap produk pengiklan.'}
          </p>

          <h2>{en ? '3. Consent' : '3. Persetujuan'}</h2>
          <p>
            {en ? (
              <>
                By using this website, you hereby consent to this disclaimer and agree to its terms. For further clarification, reach us at <a href={`mailto:${email}`}>{email}</a>
                {phone && (
                  <>
                    {' '}or WhatsApp{' '}
                    {waHref ? (
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        {phone}
                      </a>
                    ) : (
                      phone
                    )}
                  </>
                )}
                .
              </>
            ) : (
              <>
                Dengan menggunakan situs ini, Anda menyetujui penyangkalan ini beserta seluruh ketentuannya. Untuk klarifikasi lebih lanjut, hubungi <a href={`mailto:${email}`}>{email}</a>
                {phone && (
                  <>
                    {' '}atau WhatsApp{' '}
                    {waHref ? (
                      <a href={waHref} target="_blank" rel="noopener noreferrer">
                        {phone}
                      </a>
                    ) : (
                      phone
                    )}
                  </>
                )}
                .
              </>
            )}
          </p>
        </article>
      )}

      {page === 'contact' && (
        <div className="max-w-3xl space-y-8">
          <header>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {en ? `Official Correspondence · ${entity}` : `Korespondensi Resmi · ${entity}`}
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
              {en ? `Contact ${siteTitle}` : `Hubungi ${siteTitle}`}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {config.adsense.contactNote}
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <Mail className="w-4 h-4 ml-accent-text" />
                <span>{en ? 'Official Email' : 'Email Resmi'}</span>
              </div>
              <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 break-all">
                {email}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg ml-cta-btn"
                >
                  {en ? 'Send Email' : 'Kirim Email'}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? (en ? 'Copied' : 'Tersalin') : (en ? 'Copy' : 'Salin')}</span>
                </button>
              </div>
            </div>

            {phone && (
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <MessageCircle className="w-4 h-4 ml-accent-text" />
                  <span>{en ? 'WhatsApp / Phone' : 'WhatsApp / Telepon'}</span>
                </div>
                <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 break-all">
                  {phone}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg ml-cta-btn"
                    >
                      {en ? 'Chat WhatsApp' : 'Chat WhatsApp'}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPhone ? (en ? 'Copied' : 'Tersalin') : (en ? 'Copy' : 'Salin')}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <MapPin className="w-4 h-4 ml-accent-text" />
                <span>{en ? 'Location & Publisher' : 'Lokasi & Pengelola'}</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {entity}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {en
                  ? `Based in ${location} · Typical response within 1–2 business days.`
                  : `Berbasis di ${location} · Respons umumnya dalam 1–2 hari kerja.`}
              </p>
            </div>
          </div>

          {/* Direct Message Composer via mailto or WhatsApp */}
          <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 ml-accent-text" />
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                {en ? 'Quick Message Composer' : 'Tulis Pesan Cepat'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {en ? 'Your Name' : 'Nama Anda'}
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={en ? 'Full name...' : 'Nama lengkap...'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {en ? 'Subject' : 'Subjek'}
                </label>
                <input
                  type="text"
                  value={senderSubject}
                  onChange={(e) => setSenderSubject(e.target.value)}
                  placeholder={en ? 'Article feedback / Inquiry...' : 'Masukan artikel / Pertanyaan...'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {en ? 'Message' : 'Isi Pesan'}
              </label>
              <textarea
                rows={4}
                value={senderMessage}
                onChange={(e) => setSenderMessage(e.target.value)}
                placeholder={en ? 'Write your message here...' : 'Tulis pesan Anda di sini...'}
                className="w-full p-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg ml-cta-btn min-h-[40px]"
              >
                <Mail className="w-4 h-4" />
                <span>{en ? 'Open Email App & Send' : 'Buka Aplikasi Email & Kirim'}</span>
              </a>
              {waMessageHref && (
                <a
                  href={waMessageHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[40px]"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{en ? 'Send via WhatsApp' : 'Kirim via WhatsApp'}</span>
                </a>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
