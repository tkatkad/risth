import { BookOpen, Database, GitBranch, Lock, ShieldCheck } from 'lucide-react';
import { isEnglishLang } from '../lib/i18n';
import type { SiteLanguage } from '../types/note';

interface GuideViewProps {
  language?: SiteLanguage;
  onOpenAdmin: () => void;
}

export function GuideView({ language = 'id-ID', onOpenAdmin }: GuideViewProps) {
  const en = isEnglishLang(language);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <header className="mb-10 pb-6 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
          {en ? 'Architecture Overview & Quickstart Guide' : 'Ringkasan Arsitektur & Panduan Cepat'}
        </p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
          {en ? 'How Mind Log Works & Deployment' : 'Cara Kerja & Deploy Mind Log'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          {en ? (
            <>
              Complete step-by-step instructions are available in{' '}
              <code className="font-mono text-xs">doku.install.md</code> and{' '}
              <code className="font-mono text-xs">doku.md</code> inside the project repository. You can update the site name, language, and color palette anytime in Editor Room.
            </>
          ) : (
            <>
              Panduan lengkap langkah demi langkah tersedia di file{' '}
              <code className="font-mono text-xs">doku.install.md</code> dan{' '}
              <code className="font-mono text-xs">doku.md</code> pada repositori proyek. Nama situs, bahasa, dan palet warna dapat Anda ubah kapan saja di Editor Room.
            </>
          )}
        </p>
      </header>

      <div className="space-y-8">
        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 mb-3">
            <GitBranch className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {en ? 'Mode A — GitHub Repo Only (Zero Database, Free)' : 'Mode A — GitHub Repo Only (Zero Database, Gratis)'}
            </h2>
          </div>
          {en ? (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                <strong>Fork Repository:</strong> Click Fork on GitHub (or &ldquo;Use this template&rdquo; for a private personal repo) to create your own copy.
              </li>
              <li>
                <strong>Configure <code className="font-mono text-xs">public/config.js</code>:</strong> Set{' '}
                <code className="font-mono text-xs">storageMode: &quot;github&quot;</code>, then fill in your{' '}
                <code className="font-mono text-xs">owner</code> and <code className="font-mono text-xs">repo</code>.
              </li>
              <li>
                <strong>Free Deployment:</strong> Connect to <strong>GitHub Pages</strong> or{' '}
                <strong>Cloudflare Pages</strong> (<code className="font-mono text-xs">npm run build</code> → output{' '}
                <code className="font-mono text-xs">dist</code>).
              </li>
              <li>
                <strong>Enter Editor Room:</strong> Create a <em>Fine-Grained Personal Access Token</em> (<em>Contents: Read &amp; Write</em> permission scoped to this repo) and sign in to write Markdown notes and upload WebP images directly.
              </li>
            </ol>
          ) : (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                <strong>Fork Repositori:</strong> Klik tombol Fork di GitHub agar Anda memiliki salinan repositori sendiri.
              </li>
              <li>
                <strong>Atur <code className="font-mono text-xs">public/config.js</code>:</strong> Pastikan{' '}
                <code className="font-mono text-xs">storageMode: &quot;github&quot;</code>, lalu isi{' '}
                <code className="font-mono text-xs">owner</code> dan <code className="font-mono text-xs">repo</code> Anda.
              </li>
              <li>
                <strong>Deploy Gratis:</strong> Hubungkan ke <strong>GitHub Pages</strong> atau{' '}
                <strong>Cloudflare Pages</strong> (<code className="font-mono text-xs">npm run build</code> → output{' '}
                <code className="font-mono text-xs">dist</code>).
              </li>
              <li>
                <strong>Masuk Editor Room:</strong> Buat <em>Fine-Grained Personal Access Token</em> (izin{' '}
                <em>Contents: Read &amp; Write</em> khusus 1 repo ini) dan login untuk langsung menulis catatan Markdown &amp; upload gambar WebP ke repo.
              </li>
            </ol>
          )}
        </section>

        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 mb-3">
            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {en ? 'Mode B — Optional Cloudflare D1 + Worker' : 'Mode B — Opsional Cloudflare D1 + Worker'}
            </h2>
          </div>
          {en ? (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                Create a D1 database in the Cloudflare Dashboard, then execute{' '}
                <code className="font-mono text-xs">schema.sql</code>.
              </li>
              <li>
                Deploy <code className="font-mono text-xs">worker.js</code>, bind your D1 database as{' '}
                <code className="font-mono text-xs">DB</code>, and configure secret{' '}
                <code className="font-mono text-xs">ADMIN_SECRET</code>.
              </li>
              <li>
                Set <code className="font-mono text-xs">storageMode: &quot;d1&quot;</code> and enter{' '}
                <code className="font-mono text-xs">d1.workerUrl</code> in <code className="font-mono text-xs">public/config.js</code>{' '}
                (or in Editor Room settings).
              </li>
            </ol>
          ) : (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                Buat database D1 di Cloudflare Dashboard, lalu jalankan isi file{' '}
                <code className="font-mono text-xs">schema.sql</code>.
              </li>
              <li>
                Deploy file <code className="font-mono text-xs">worker.js</code>, ikat D1 dengan nama binding{' '}
                <code className="font-mono text-xs">DB</code>, dan tambahkan secret{' '}
                <code className="font-mono text-xs">ADMIN_SECRET</code>.
              </li>
              <li>
                Ubah <code className="font-mono text-xs">storageMode: &quot;d1&quot;</code> dan isi{' '}
                <code className="font-mono text-xs">d1.workerUrl</code> di <code className="font-mono text-xs">public/config.js</code>{' '}
                (atau di menu Pengaturan Editor Room).
              </li>
            </ol>
          )}
        </section>

        <section className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 mb-3">
            <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {en ? 'Try the Lock Feature (Demo Password)' : 'Coba Fitur Klik Gembok (Demo Password)'}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {en ? (
              <>
                On the starter sample note, you can test client-side encryption (Web Crypto{' '}
                <code className="font-mono text-xs">PBKDF2</code> + <code className="font-mono text-xs">AES-GCM 256-bit</code>) using demo password:{' '}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">
                  rahasia123
                </code>
                . When authoring your own notes in Editor Room, you can assign any unique secret password per block.
              </>
            ) : (
              <>
                Pada catatan contoh bawaan, Anda dapat menguji enkripsi sisi klien (Web Crypto{' '}
                <code className="font-mono text-xs">PBKDF2</code> + <code className="font-mono text-xs">AES-GCM 256-bit</code>) menggunakan password demo:{' '}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">
                  rahasia123
                </code>
                . Saat menulis catatan sendiri di Editor Room, Anda bebas memakai password rahasia apa pun per blok.
              </>
            )}
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-slate-700 dark:text-slate-200 shrink-0" />
            <div>
              <p className="text-sm font-display font-semibold text-slate-900 dark:text-white">
                {en ? 'Ready to try the Editor & Smart Paste?' : 'Siap mencoba Editor & Smart Paste?'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {en
                  ? 'Sign in to Editor Room to compose notes, insert encrypted lock blocks, or configure settings.'
                  : 'Masuk ke Editor Room untuk membuat catatan baru, menyisipkan blok gembok, atau mengatur penyimpanan.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 text-white dark:bg-blue-600 hover:opacity-90 min-h-[42px]"
          >
            <BookOpen className="w-4 h-4" />
            <span>{en ? 'Open Editor Room' : 'Buka Editor Room'}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
