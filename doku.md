# Dokumentasi Teknis & Log Perubahan — Mind Log

> **Mind Log** (sebelumnya *DevLog Vault*) adalah sistem catatan developer & ruang pikir terstruktur (*personal & public engineering notebook*) yang menggabungkan publikasi ramah SEO (*Googlebot-ready*) dengan brankas rahasia terenkripsi di sisi klien (*partial client-side encryption*). Nama situs, palet warna, dan jumlah catatan per halaman dapat dikustomisasi langsung oleh admin melalui menu **Tampilan & Config** maupun `public/config.js`.

---

## 1. Struktur Direktori Proyek

```text
mind-log/
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions otomatis build & deploy ke GitHub Pages
├── public/
│   ├── 404.html                    # Fallback SPA routing khusus GitHub Pages
│   ├── ads.txt                     # Template deklarasi Authorized Digital Sellers Google AdSense
│   ├── config.js                   # File konfigurasi pusat (Mode A/B, branding, palet, paginasi, SEO, AdSense)
│   ├── robots.txt                  # Aturan crawler Googlebot/Bingbot
│   └── sitemap.xml                 # Peta situs awal (beranda, 5 halaman legal, dan catatan publik)
├── scripts/
│   └── generate-seo.mjs            # Generator sitemap.xml & robots.txt saat build dari folder content/notes
├── src/
│   ├── components/
│   │   ├── AdminDashboard.tsx      # Editor Room: daftar catatan, editor, statistik, AdSense & Legal, pemilih palet & config
│   │   ├── AdminLoginModal.tsx     # Gerbang autentikasi Editor Room (GitHub PAT / D1 Secret / Passphrase SHA-256)
│   │   ├── AdSenseComplianceTab.tsx # Audit kesiapan AdSense riil, formulir identitas legal/Publisher ID, & generator ads.txt
│   │   ├── CookieConsentBanner.tsx # Banner pemberitahuan cookie privasi (persetujuan disimpan di localStorage)
│   │   ├── GuideView.tsx           # Halaman ringkasan arsitektur & demo gembok di dalam aplikasi
│   │   ├── LegalPagesView.tsx      # 5 halaman wajib AdSense: Tentang, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Kontak
│   │   ├── LockedBlockCard.tsx     # Kartu interaktif pembuka blok terenkripsi (dekripsi lokal di memori)
│   │   ├── Navbar.tsx              # Header 3-zona responsif (Desktop & Mobile)
│   │   ├── NoteDetailView.tsx      # Halaman baca catatan, segmen publik + gembok, Prev/Next & Related by Tags
│   │   ├── NoteEditor.tsx          # GUI editorial: Smart Paste WA/AI, upload WebP, & tombol kunci gembok
│   │   ├── NoteListView.tsx        # Beranda publik bersih: pencarian instan (judul/ringkasan/#tag), pengurutan, daftar judul+ringkasan, & paginasi
│   │   ├── SeoInspectorView.tsx    # Halaman inspeksi JSON-LD aktif & pengunduh sitemap.xml/robots.txt
│   │   ├── ShareBar.tsx            # Panel ikon bagikan halaman ke WhatsApp, Telegram, X, Instagram, dan Facebook
│   │   └── TagArchiveView.tsx      # Direktori pengelompokan catatan berdasarkan tag
│   ├── lib/
│   │   ├── storage/
│   │   │   └── adapter.ts          # Abstraksi StorageAdapter (Local Preview, GitHub Contents API, Cloudflare D1)
│   │   ├── adsense.ts              # Validasi Publisher ID, generator ads.txt, injeksi script publik, & audit prasyarat AdSense
│   │   ├── config.ts               # Pembaca window.DEVLOG_CONFIG + override lokal, default legal otomatis, & deteksi baseUrl
│   │   ├── crypto.ts               # Engine kriptografi Web Crypto API (PBKDF2 + AES-GCM 256-bit & hash passphrase Editor Room)
│   │   ├── i18n.ts                 # Helper dwibahasa (id-ID default / en-US), kode hreflang, og:locale, & penukar boilerplate aman
│   │   ├── imageCompressor.ts      # Kompresor gambar sisi klien menggunakan Canvas API ke format WebP
│   │   ├── markdown.ts             # Parser YAML frontmatter, splitter blok :::locked, & sanitasi DOMPurify
│   │   ├── palettes.ts             # Definisi 13 palet warna adaptif & helper penerapan tema ke DOM
│   │   ├── seedNotes.ts            # 6 catatan contoh awal dengan blok terenkripsi AES-GCM asli
│   │   ├── seo.ts                  # Mesin Auto-SEO (<html lang>, hreflang, og:locale, Canonical, & JSON-LD inLanguage)
│   │   └── smartPaste.ts           # Konverter otomatis teks WhatsApp & output LLM (Gemini/ChatGPT/Grok)
│   ├── types/
│   │   └── note.ts                 # Definisi tipe TypeScript (Note, AdSenseConfig, ThemePaletteId, DevLogConfig, dll.)
│   ├── App.tsx                     # Router SPA, orkestrasi state, Auto-SEO, AdSense head injector, & Cookie Banner
│   ├── index.css                   # Konfigurasi Tailwind CSS v4, CSS variables 13 palet warna, & tipografi Markdown
│   └── main.tsx                    # Entry point React
├── index.html                      # Kerangka HTML utama, Google Fonts, pemuat public/config.js, & anti-FOUC tema/palet
├── metadata.json                   # Metadata identitas aplikasi
├── package.json                    # Daftar dependensi (marked, dompurify, lucide-react, React, Vite, Tailwind)
├── schema.sql                      # Skema tabel SQLite Cloudflare D1 (notes, images, page_views, auth_rate_limits)
├── worker.js                       # Cloudflare Worker API lengkap (CRUD, anti-brute-force rate limit, anti-flood DDoS L7, sitemap)
├── vite.config.ts                  # Konfigurasi bundler Vite (relative base './' agar kompatibel GitHub Pages)
├── doku.md                         # Dokumentasi teknis & changelog (file ini)
└── doku.install.md                 # Panduan instalasi & deploy ramah pemula (langkah demi langkah)
```

---

## 2. Arsitektur & Penjelasan Alur Teknis

### A. Partial Client-Side Encryption (`src/lib/crypto.ts` & `src/components/LockedBlockCard.tsx`)

Mind Log mengenkripsi **hanya bagian tertentu** yang dibungkus penanda blok khusus di dalam Markdown:

```markdown
:::locked{id="sec-1" hint="API Key Staging" v="1"}
ENC_V1:<base64_salt>:<base64_iv>:<base64_ciphertext>
:::
```

1. **Derivasi Kunci (`PBKDF2`)**: `window.crypto.subtle.deriveKey` dengan hash **SHA-256**, **210.000 iterasi**, dan **16 byte *salt* acak**.
2. **Enkripsi Simetris (`AES-GCM 256-bit`)**: Menggunakan **12 byte IV acak** per blok.
3. **Isolasi Memori Browser**: Hasil dekripsi hanya disimpan di *React component state* sementara, tidak pernah ditulis ke `localStorage` atau dikirim ke server.

---

### B. Sistem 13 Palet Warna Adaptif & Logo Header CSS (`src/lib/palettes.ts`, `src/index.css`, `src/components/Navbar.tsx`)

Setiap palet dapat dipakai dengan **dasar putih bersih (`BG Putih` / `light`)** maupun **dasar gelap (`BG Gelap` / `dark`)** langsung dari masing-masing kartu palet di tab **Tampilan & Config** maupun lewat `site.paletteMode` di `public/config.js`. Atribut `data-palette` dan class `.dark` pada `<html>` mengatur variabel CSS (`--ml-canvas`, `--ml-surface`, `--ml-accent`, `--ml-accent-hover`, `--ml-accent-text`, `--ml-cta-bg`, `--ml-logo-accent-1`, `--ml-logo-accent-2`):

- **Logo Header CSS Murni (`site.logoStyle` & `site.logoSlogan`)**:
  - **`auto` (Auto Mengikuti Tema Palet — Default)**: Otomatis memilih karakter tipografi, pseudo-elemen `::before / ::after`, border, dan 2 warna aksen utama palet: *Profesional & Modern* (wordmark geometris), *Geeky* (monospace `>_` + badge hijau fosfor), *Macho & 7 Edisi Iron Maiden* (tipografi tegas + split bar industrial/metalik dual-aksen), serta *Feminist & Youthful* (editorial dengan titik warna & garis gradien lembut).
  - **Pilihan Manual**: `modern-tech` (*Modern Tech*), `terminal-badge` (*Terminal / Dev Badge*), `saas-gradient` (*Clean SaaS Gradient*), dan `editorial-minimalist` (*Editorial Minimalist*).
  - **Slogan Opsional (`site.logoSlogan`)**: Ditampilkan tepat di bawah logo utama (`~0.7rem` muted kontras di BG Putih & BG Gelap) saat diisi, dan disembunyikan otomatis saat kosong.

| Kategori | ID Palet | Nama & Karakter / Kode Warna |
| :--- | :--- | :--- |
| Umum | `professional` | **Profesional (Cobalt & Slate)** — Dokumentasi teknik & kerja korporat |
| Umum | `geeky` | **Geeky (Terminal Emerald)** — Nuansa terminal Unix & editor kode |
| Umum | `macho` | **Macho (Carbon & Rust)** — Industrial tegas arang & tembaga |
| Umum | `feminist` | **Editorial Plum (Rosewood)** — Hangat, anggun, dan berkarakter |
| Umum | `modern` | **Modern (Obsidian Indigo)** — Minimalis studio desain kontemporer |
| Umum | `youthful` | **Youthful (Sunlit Teal)** — Segar & energik untuk kreator dan mahasiswa |
| Iron Maiden | `somewhere-in-time` | **Somewhere in Time** (`#141923, #3B5875, #7D8C9B, #C82828, #E66423, #F0C832, #5C3A28`) |
| Iron Maiden | `seventh-son` | **Seventh Son of a Seventh Son** (`#0C1A3E, #1D4B8F, #4682B4, #8FB8DE, #E6F2FA, #D92B2B, #F27979`) |
| Iron Maiden | `powerslave` | **Powerslave** (`#0D1B3E, #1E408A, #6E4726, #B87D3B, #E8B84B, #F7E26B, #45A2D6`) |
| Iron Maiden | `live-after-death` | **Live After Death** (`#0B132B, #1C2E59, #3B2854, #8CE043, #F2F0A1, #E5B822, #5C3D28`) |
| Iron Maiden | `the-trooper` | **The Trooper** (`#C92127, #1B2D59, #5C7699, #D9E1E8, #EAB338, #3D291D, #D6BA96`) |
| Iron Maiden | `final-frontier` | **The Final Frontier** (`#0B0E17, #1D3557, #2B6777, #70C1B3, #8A1C1C, #D92B2B, #D8E2DC`) |
| Iron Maiden | `dance-of-death` | **Dance of Death** (`#0E0D12, #7A1922, #C84B63, #D9B6A3, #5A5C66, #D4D6DC, #9E7B4F`) |

---

### C. Hero & Paginasi Frontpage (`src/components/NoteListView.tsx`)

- **3 Elemen Hero Beranda yang Dapat Dikustomisasi Live**:
  1. **Baris Info Hero (`site.showHeroKicker` & `site.heroKicker`)**: Baris kecil di atas judul utama. Bila `heroKicker` kosong (`""`), menampilkan label mode penyimpanan & enkripsi otomatis; bila diisi, menampilkan teks kustom Anda secara *live*; dan bila `showHeroKicker: false` (lewat checkbox di **Editor Room → Tampilan & Config**), baris ini disembunyikan penuh.
  2. **Judul Utama Beranda (`site.title`)**: Nama brand/judul besar `<h1>` di beranda.
  3. **Subjudul Beranda (`site.description`)**: Deskripsi ringkas di bawah judul utama sekaligus *meta description* SEO default.
- Jumlah catatan per halaman dikontrol oleh `site.notesPerPage` di `public/config.js` atau di menu **Tampilan & Config** Admin (pilihan `3`, `5`, `8`, `10`, `15`; bawaan `5`).
- `NoteListView` secara otomatis me-reset halaman aktif kembali ke **Halaman 1** setiap kali kata kunci pencarian, filter tag, filter gembok, atau urutan diubah.
- Navigasi halaman menyediakan tombol **Sebelumnya**, nomor halaman cerdas (`1`, `2`, `…`, `N`), **Berikutnya**, serta penghitung rentang catatan aktif.

---

### D. Pemisahan Segmen, Smart Paste, Auto-SEO & Kompresi WebP

- **Sanitasi & Pemisahan (`src/lib/markdown.ts`)**: `splitContentSegments()` memisahkan blok `:::locked:::` sebelum `marked.parse()` dan `DOMPurify.sanitize()` berjalan.
- **Smart Paste (`src/lib/smartPaste.ts`)**: Deteksi otomatis format WhatsApp (`*bold*`, `_italic_`, `~strike~`, timestamp forward) dan pembersihan output LLM (`zero-width space`, label `Copy code`, penutup fence terpotong).
- **Auto-SEO & Dwibahasa (`src/lib/seo.ts`, `src/lib/i18n.ts`)**: Editor dapat memilih bahasa seluruh situs antara **Bahasa Indonesia (`id-ID`, Default)** atau **English (`en-US`)** di **Editor Room → Tampilan & Config** maupun `site.language` pada `public/config.js`. Pilihan ini otomatis mengatur `<html lang="id|en">` (termasuk pre-paint di `index.html`), `<link rel="alternate" hreflang="id|en">` + `x-default` pada halaman publik terindeks (dihapus pada halaman `noindex`), `<meta property="og:locale" content="id_ID|en_US">`, skema **JSON-LD (`inLanguage`)**, seluruh navigasi/UI pembaca, serta ke-5 halaman legal Google AdSense (dengan `resolveLocalizedBoilerplate` yang hanya menukar teks bawaan tanpa menimpa kustomisasi manual).
- **Kompresi WebP (`src/lib/imageCompressor.ts`)**: Mengecilkan gambar hingga lebar maksimal `1440px` dan ukuran `< 450 KB` di sisi klien menggunakan Canvas API.
- **Dual Storage Adapter (`src/lib/storage/adapter.ts`)**: Mendukung Mode A (`GitHub Contents API`), Mode B (`Cloudflare D1 + Worker`), dan fallback penyimpanan browser lokal untuk pratinjau instan.

### E. Kepatuhan & Kesiapan Pengajuan Google AdSense (`src/lib/adsense.ts`, `LegalPagesView.tsx`, `AdSenseComplianceTab.tsx`)

- **5 Halaman Legal & Kepercayaan Wajib (`/?view=about|privacy|terms|disclaimer|contact`)**: Dibuat otomatis dari data situs dan pengelola, tertaut jelas pada footer publik, serta otomatis masuk ke `sitemap.xml` (baik statis maupun dinamis di `worker.js`). Halaman **Kebijakan Privasi** sudah menyertakan klausul cookie periklanan Google AdSense & tautan opt-out `adssettings.google.com`.
- **Injeksi Skrip Verifikasi Aman (`syncAdSenseHeadTags`)**: Menyuntikkan `<meta name="google-adsense-account">` dan skrip resmi `pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-...` **hanya** pada halaman publik yang boleh diindeks (otomatis dilepas di Editor Room dan catatan berstatus `draft`).
- **Audit Kesiapan Riil & Isian Default Otomatis**: Tab **AdSense & Legal** di Editor Room memeriksa 7 prasyarat faktual (halaman legal, validitas email kontak, target jumlah artikel >= 12–15, rata-rata kedalaman kata publik >= 300 kata, cookie banner, domain kustom TLD, serta validitas Publisher ID / `ads.txt`) dan menyediakan formulir yang sudah terisi nilai default cerdas.
- **Generator `ads.txt` & Worker Route**: Mendukung unduhan/salin/commit langsung `public/ads.txt` via GitHub API dan menyajikan `GET /ads.txt` secara dinamis di `worker.js` via `env.ADSENSE_PUBLISHER_ID`.

### F. Pemisahan Repo Open-Source vs Data Pribadi (2 Metode Aman)

Karena aturan GitHub tidak mengizinkan *fork* repo milik akun sendiri dan *fork* dari repo *Public* tidak bisa diubah menjadi *Private*, pemilik proyek yang ingin membagikan kode secara gratis sekaligus memakainya untuk catatan pribadi disarankan memilih salah satu dari 2 pola berikut:
1. **Metode 1 — Template Repository (Mode A):** Jadikan repo bersih sebagai **Template repository** (*Public*), lalu buat repo kedua via **"Use this template"** yang diset **Private** saat di-deploy lewat **Cloudflare Pages** (sehingga file Markdown & *draft* pribadi tetap tertutup).
2. **Metode 2 — 1 Repo Public + Database Privat (Mode B):** Pertahankan 1 repo *Public* untuk kode frontend, sementara seluruh catatan, gambar WebP, dan blok tergembok disimpan di **Cloudflare D1** privat.
- Pada kedua metode, segmen `:::locked:::` (`ENC_V1:...`) tetap terenkripsi **AES-GCM 256-bit** dengan kunci di luar repositori; pastikan token **GitHub PAT** dan **`ADMIN_SECRET`** tidak pernah di-*commit* ke `public/config.js`.

---

## 3. Changelog / Riwayat Perubahan Kode

| Versi | Tanggal | Ringkasan Perubahan | File Terkait |
| :--- | :--- | :--- | :--- |
| `v1.6.2` | 2026-12-08 | Menambahkan **menu shortcut navigasi cepat di bagian atas dan bawah** tab **Tampilan & Config** (`AdminDashboard.tsx`) untuk melompat langsung ke masing-masing bagian pengaturan (*1. Palet Warna, 2. Bahasa & Mode, 3. Brand & Logo, 4. Hero & Footer, 5. Repo & Password, 6. Salin config.js*) serta tombol **Atas / Bawah** dengan *smooth scroll* dan offset header (`scroll-mt-24`). | `src/components/AdminDashboard.tsx`, `doku.md`, `doku.install.md` |
| `v1.6.1` | 2026-12-08 | Menjadikan ke-3 elemen Hero Beranda (`NoteListView.tsx`) dapat dikustomisasi penuh secara *live* dari **Editor Room → Tampilan & Config** dan `public/config.js`: menambahkan kontrol **Tampilkan Baris Info Hero** (`site.showHeroKicker`) untuk menyembunyikan baris status kecil di atas judul, input **Teks Kustom Baris Info Hero** (`site.heroKicker`) dengan fallback otomatis saat kosong, serta pembaruan *live* untuk **Judul Situs** (`site.title`) dan **Deskripsi Situs** (`site.description`). | `src/types/note.ts`, `src/lib/config.ts`, `src/components/NoteListView.tsx`, `src/components/AdminDashboard.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.6.0` | 2026-12-08 | Menambahkan opsi **Bahasa Website (`id-ID` default / `en-US`)** di **Editor Room → Tampilan & Config** (`site.language` di `public/config.js`) yang otomatis mengubah tag teknis `<html lang>`, `<link rel="alternate" hreflang="id\|en">` + `x-default`, `og:locale`, **JSON-LD (`inLanguage`)**, seluruh navigasi & komponen UI publik, banner cookie, audit kesiapan AdSense, serta seluruh 5 halaman wajib Google AdSense (*About, Privacy Policy, Terms & Conditions, Disclaimer, Contact*) secara *live*. | `src/lib/i18n.ts`, `src/types/note.ts`, `src/lib/config.ts`, `src/lib/seo.ts`, `src/lib/adsense.ts`, `src/components/LegalPagesView.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/Navbar.tsx`, `src/components/NoteListView.tsx`, `src/components/NoteDetailView.tsx`, `src/components/TagArchiveView.tsx`, `src/components/GuideView.tsx`, `src/components/SeoInspectorView.tsx`, `src/components/ShareBar.tsx`, `src/components/CookieConsentBanner.tsx`, `src/components/LockedBlockCard.tsx`, `src/components/AdminLoginModal.tsx`, `src/App.tsx`, `index.html`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.5.1` | 2026-12-08 | Menambahkan panduan **2 Metode Pemisahan Repo Open-Source vs Data Pribadi** (*Template Repository* untuk Mode A dan *1 Repo Public + Cloudflare D1 Privat* untuk Mode B) beserta checklist keamanan blok gembok `:::locked:::` di dokumentasi. | `doku.md`, `doku.install.md` |
| `v1.5.0` | 2026-12-08 | Mengintegrasikan sistem **logo header CSS murni** (`site.logoStyle` & `site.logoSlogan`) di tab **Tampilan & Config** yang terhubung langsung dengan ke-13 palet warna adaptif (*Auto Mengikuti Tema Palet*, *Modern Tech*, *Terminal / Dev Badge*, *Clean SaaS Gradient*, *Editorial Minimalist*), lengkap dengan pembaruan live saat mengetik judul, mengganti slogan, memilih gaya logo, atau menukar palet Light/Dark. | `src/types/note.ts`, `src/lib/palettes.ts`, `src/lib/config.ts`, `src/index.css`, `src/components/Navbar.tsx`, `src/components/AdminDashboard.tsx`, `src/App.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.4.0` | 2026-12-08 | Mitigasi keamanan **Editor Room** terhadap **brute force** dan **DDoS Layer-7**: peningkatan hash password lokal ke **PBKDF2-HMAC-SHA256 210.000 iterasi + salt** (min. 8 karakter), *lockout* progresif di dialog login, pembatasan klaim password lokal saat GitHub PAT aktif, tabel `auth_rate_limits` di `schema.sql`, serta *rate limiting* IP (`429`), *anti-flood* penulisan `page_views`, batas ukuran payload JSON (`413`), validasi slug, dan penegakan ketat `ALLOWED_ORIGIN` (`403`) di `worker.js`. | `src/lib/crypto.ts`, `src/lib/storage/adapter.ts`, `src/components/AdminLoginModal.tsx`, `src/components/AdminDashboard.tsx`, `schema.sql`, `worker.js`, `doku.md`, `doku.install.md` |
| `v1.3.9` | 2026-12-08 | Mengganti seluruh istilah antarmuka **Panel Admin** / **Admin Mode** menjadi **Editor Room** pada navbar, menu mobile, header ruang editorial, dialog autentikasi, panduan, metadata SEO, starter notes, serta dokumentasi. | `src/components/Navbar.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdminLoginModal.tsx`, `src/components/GuideView.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/LegalPagesView.tsx`, `src/App.tsx`, `src/lib/seo.ts`, `src/lib/adsense.ts`, `src/lib/seedNotes.ts`, `public/config.js`, `public/robots.txt`, `public/ads.txt`, `doku.md`, `doku.install.md` |
| `v1.3.8` | 2026-12-08 | Menyederhanakan form pencarian beranda (`NoteListView.tsx`) dengan menghapus opsi filter **Berisi Gembok**, serta membersihkan tiap *island* artikel di beranda dari metadata tanggal, lama membaca, breadcrumb tag, dan jumlah bagian terkunci sehingga hanya menampilkan judul dan ringkasan artikel secara rapi. | `src/components/NoteListView.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.7` | 2026-12-08 | Merapikan beranda (`NoteListView.tsx`) agar **default bersih tanpa deretan hashtag terpajang** di bawah form pencarian sehingga fokus tetap ke daftar catatan; seluruh hashtag tetap dapat dicari langsung di kolom pencarian (termasuk awalan `#tag`) dan direktori tag lengkap tersedia di menu **Arsip Tag**. | `src/components/NoteListView.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.6` | 2026-12-08 | Menambahkan komponen **ShareBar** berisi 5 ikon bagikan halaman (**WhatsApp, Telegram, X, Instagram, dan Facebook**) di setiap halaman publik (Beranda, Detail Catatan, Arsip Tag, Tentang, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Kontak, Panduan Deploy, dan Sitemap & JSON-LD), termasuk salin otomatis tautan + judul saat membagikan ke Instagram. | `src/components/ShareBar.tsx`, `src/components/NoteDetailView.tsx`, `src/App.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.5` | 2026-12-08 | Mengubah tampilan tautan `wa.me` di **footer** menjadi **ikon WhatsApp yang dapat diklik saja** (tanpa teks nomor di footer), sekaligus menjadikan nomor `site.footerWhatsapp` (`+628986886061`) sebagai **default nomor telepon/WhatsApp resmi** (`adsense.contactPhone`) di seluruh halaman prasyarat AdSense (*Tentang, Kebijakan Privasi, Syarat & Ketentuan, Disclaimer, Kontak*) dan form **AdSense & Legal**. | `src/types/note.ts`, `src/lib/config.ts`, `src/lib/adsense.ts`, `src/App.tsx`, `src/components/AdminDashboard.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/LegalPagesView.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.3.4` | 2026-12-08 | Menambahkan pengaturan **Footer Copyright** dengan tahun berjalan otomatis (default `Pak Proyek`) diikuti tautan **WhatsApp `wa.me`** (default `+628986886061`) yang dapat diubah admin di tab **Tampilan & Config** dan `public/config.js`. | `src/types/note.ts`, `src/lib/config.ts`, `src/components/AdminDashboard.tsx`, `src/App.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.3.3` | 2026-12-08 | Menggayakan tombol dan panel **hamburger menu** (`Navbar.tsx`) mengikuti palet warna aktif pilihan admin dengan **warna dasar latar berlawanan** (panel gelap beraksen palet saat halaman berlatar putih, dan panel putih beraksen palet saat halaman berlatar gelap) via variabel `--ml-inv-*`. | `src/index.css`, `src/components/Navbar.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.2` | 2026-12-08 | Merapikan navigasi atas (`Navbar.tsx`) dengan memindahkan **Panduan Deploy** dan **SEO & Sitemap** agar hanya tampil di bagian bawah halaman (footer), serta menampilkan navigasi pembaca publik (*Catatan, Arsip Tag, Tentang, Kontak*) di header atas. | `src/components/Navbar.tsx`, `doku.md`, `doku.install.md` |
| `v1.3.1` | 2026-12-08 | Menambahkan tombol pilihan **BG Putih (Light)** vs **BG Gelap (Dark)** langsung di **masing-masing kartu dari ke-13 palet warna** pada panel Admin, menyetel seluruh mode Terang ke warna dasar putih (`#FFFFFF`), menambahkan konfigurasi bawaan `site.paletteMode` di `public/config.js` & `index.html`, serta menyinkronkan permukaan header dan footer dengan palet aktif. | `src/types/note.ts`, `src/lib/palettes.ts`, `src/lib/config.ts`, `src/index.css`, `src/components/AdminDashboard.tsx`, `src/components/Navbar.tsx`, `src/App.tsx`, `public/config.js`, `index.html`, `doku.md`, `doku.install.md` |
| `v1.3.0` | 2026-12-08 | Menambahkan kesiapan & kepatuhan penuh **Google AdSense**: 5 halaman wajib (*Tentang, Kebijakan Privasi dengan klausul AdSense/DART, Syarat & Ketentuan, Disclaimer, Kontak*), banner pemberitahuan cookie (`CookieConsentBanner`), tab admin **AdSense & Legal** dengan audit prasyarat riil + formulir data otomatis/manual, injeksi aman skrip verifikasi & meta `google-adsense-account` khusus halaman publik, generator & endpoint `ads.txt`, serta pembaruan `sitemap.xml` statis & Worker. | `src/types/note.ts`, `src/lib/config.ts`, `src/lib/adsense.ts`, `src/lib/seo.ts`, `src/lib/storage/adapter.ts`, `src/components/LegalPagesView.tsx`, `src/components/CookieConsentBanner.tsx`, `src/components/AdSenseComplianceTab.tsx`, `src/components/AdminDashboard.tsx`, `src/components/Navbar.tsx`, `src/App.tsx`, `public/config.js`, `public/ads.txt`, `public/sitemap.xml`, `scripts/generate-seo.mjs`, `worker.js`, `doku.md`, `doku.install.md` |
| `v1.2.0` | 2026-12-08 | Menambahkan 7 palet warna adaptif edisi sampul album **Iron Maiden** (*Somewhere in Time, Seventh Son of a Seventh Son, Powerslave, Live After Death, The Trooper, The Final Frontier, Dance of Death*) lengkap dengan pratinjau seluruh kode hex di panel Admin dan dukungan Light/Dark Mode. | `src/types/note.ts`, `src/lib/palettes.ts`, `src/index.css`, `src/components/AdminDashboard.tsx`, `public/config.js`, `doku.md`, `doku.install.md` |
| `v1.1.0` | 2026-12-08 | Mengganti nama bawaan aplikasi menjadi **Mind Log** (tetap dapat dikustomisasi admin); menambahkan navigasi **paginasi frontpage** lengkap dengan pengaturan `notesPerPage` (`3/5/8/10/15`); menambahkan **6 pilihan palet warna adaptif** (*Profesional, Geeky, Macho, Feminist/Editorial Plum, Modern, Youthful*) di panel Admin untuk Light & Dark Mode; memperbarui starter notes menjadi 6 catatan agar paginasi langsung terlihat. | `public/config.js`, `index.html`, `src/index.css`, `src/types/note.ts`, `src/lib/config.ts`, `src/lib/palettes.ts`, `src/lib/seedNotes.ts`, `src/lib/seo.ts`, `src/lib/storage/adapter.ts`, `src/components/Navbar.tsx`, `src/components/NoteListView.tsx`, `src/components/NoteDetailView.tsx`, `src/components/TagArchiveView.tsx`, `src/components/GuideView.tsx`, `src/components/AdminDashboard.tsx`, `src/App.tsx`, `public/404.html`, `public/sitemap.xml`, `worker.js`, `schema.sql`, `.github/workflows/deploy.yml` |
| `v1.0.0` | 2026-12-08 | Rilis awal lengkap aplikasi catatan developer: arsitektur penyimpanan ganda (GitHub Repo Only & Cloudflare D1 + Worker), enkripsi parsial Web Crypto PBKDF2 + AES-GCM 256-bit, editorial GUI dengan Smart Paste WA & AI, kompresi gambar WebP sisi klien, Auto-SEO JSON-LD `TechArticle`, generator sitemap/robots, dashboard crawler bot, serta dokumentasi `doku.md` dan `doku.install.md`. | Struktur awal repositori |
