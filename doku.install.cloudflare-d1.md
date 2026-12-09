# Tutorial 2: Instalasi Mind Log dengan Cloudflare Pages + Worker + D1 + Custom Domain & DNS Cloudflare

Panduan ini ditujukan untuk Anda yang melakukan **Fork** repositori GitHub **Mind Log**, lalu men-deploy seluruh sistemnya di ekosistem **Cloudflare Stack Lengkap**:

- **Kode & Auto-Build:** Repo GitHub hasil fork *(bisa diset **Private** secara gratis!)*
- **Hosting Frontend & CDN:** **Cloudflare Pages** (terhubung ke GitHub)
- **Domain & DNS:** **Custom Domain** yang dikelola melalui **Cloudflare DNS**
- **Backend API & Keamanan:** **Cloudflare Worker** (`worker.js`) dengan proteksi CORS (`ALLOWED_ORIGIN`), anti-brute-force, dan anti-flood
- **Database Artikel, Gambar WebP, & Statistik Crawler:** **Cloudflare D1** (`schema.sql`, `storageMode: "d1"`)

---

## Arsitektur Singkat & Pembagian Peran (Pages vs Worker)

1. Pengunjung membuka `https://domainanda.com` → dilayani sangat cepat dari CDN **Cloudflare Pages** (`dist/`).
2. Aplikasi React di browser memanggil API backend Anda di `https://mindlog-api.NAMA_AKUN.workers.dev` (atau subdomain API opsional seperti `https://api.domainanda.com`).
3. **Cloudflare Worker** membaca & menulis catatan, gambar WebP terkompresi, serta statistik kunjungan manusia vs crawler bot (Googlebot, Bingbot, GPTBot, dll.) ke database **Cloudflare D1**.
4. Setiap kali Anda memperbarui kode atau `public/config.js` di GitHub, **Cloudflare Pages** otomatis membangun ulang dan menayangkan versi terbaru.

### Wajib Dipahami: Mana yang Masuk ke Pages dan Mana yang Masuk ke Worker?

| Pengaturan | Dipasang di Mana? | Penjelasan Penting |
| :--- | :--- | :--- |
| **Custom Domain Utama** (`domainanda.com` / `notes.domainanda.com`) | **Cloudflare Pages** *(BUKAN di Worker)* | **Cloudflare Pages** menyajikan aplikasi web & HTML utama. `worker.js` adalah *pure API* (tidak melayani HTML)—jika domain utama diarahkan ke Worker, browser hanya akan mendapat `404 {"error":"Endpoint tidak ditemukan."}`. *(Opsional: Worker cukup memakai URL `.workers.dev`, atau subdomain khusus API seperti `api.domainanda.com`).* |
| **D1 Database Binding (`DB`)** | **Cloudflare Worker** *(BUKAN di Pages)* | Seluruh query SQL ke D1 (`env.DB`) dijalankan oleh **`worker.js`**. Proyek Cloudflare Pages hanya menyajikan aset statis `dist/` sehingga **tidak memerlukan** binding D1. |
| **Secret & Environment Variables** (`ADMIN_SECRET`, `ALLOWED_ORIGIN`, `SITE_BASE_URL`, `ADSENSE_PUBLISHER_ID`) | **Cloudflare Worker** *(BUKAN di Pages)* | Semua variabel `env.*` tersebut dibaca oleh **`worker.js`**. Anda **tidak perlu** mengisi variabel lingkungan apa pun di Settings Cloudflare Pages (kecuali opsional `SITE_BASE_URL` saat build statis). |

---

## Langkah 1: Fork (atau Use Template) Repositori GitHub

1. Login ke akun GitHub Anda dan buka repositori **Mind Log**.
2. Klik **Fork** di pojok kanan atas → **Create fork**.
   - *(Jika Anda pemilik repositori asli: aktifkan **Settings → Template repository**, lalu klik **Use this template → Create a new repository**).*
3. **Keunggulan jalur Cloudflare:** Jika Anda tidak ingin kode atau konfigurasi situs Anda terlihat publik di GitHub, Anda bebas menyetel repositori hasil template Anda menjadi **Private** (Cloudflare Pages mendukung repo Private secara gratis).
4. Pastikan file penting berikut ada di repositori Anda: `schema.sql`, `worker.js`, `public/config.js`.

---

## Langkah 2: Menyiapkan Custom Domain & Cloudflare DNS

Pastikan Anda sudah memiliki domain (misalnya `domainanda.com` atau subdomain `notes.domainanda.com`) dan akun Cloudflare gratis di [dash.cloudflare.com](https://dash.cloudflare.com/).

1. Login ke **Cloudflare Dashboard**.
2. Jika domain Anda belum terdaftar di Cloudflare:
   - Buka menu **Websites** (atau **Account Home**) → klik **Add a domain** / **Add a site**.
   - Masukkan nama domain Anda (misal `domainanda.com`) → pilih paket **Free ($0)**.
   - Cloudflare akan memindai DNS lama Anda, lalu memberikan **2 alamat Nameserver Cloudflare** (contoh: `alice.ns.cloudflare.com` dan `bob.ns.cloudflare.com`).
   - Buka panel registrar tempat Anda membeli domain (Niagahoster, Namecheap, Cloudflare Registrar, dll.) dan ganti Nameserver domain ke 2 Nameserver dari Cloudflare tersebut.
   - Tunggu hingga status domain di Cloudflare berubah menjadi **Active** (biasanya 5–30 menit).

---

## Langkah 3: Membuat Database Cloudflare D1 & Menjalankan `schema.sql`

Database D1 berfungsi menyimpan catatan publik, *draft*, blok gembok terenkripsi, gambar WebP terkompresi, log trafik bot crawler, dan tabel pembatas login.

1. Di **Cloudflare Dashboard**, buka menu **Storage & Databases** → **D1 SQL Database**.
2. Klik **Create** → beri nama database misalnya `mindlog-db` → pilih lokasi terdekat (misal *APAC* untuk Indonesia) → klik **Create**.
3. Setelah database dibuat, buka database `mindlog-db` → klik tab **Console**.
4. Buka file `schema.sql` di repositori GitHub Anda, salin seluruh isi SQL-nya, lalu tempel ke kotak **Console** di Cloudflare D1.
5. Klik **Execute**.
6. Pastikan tidak ada error dan keempat tabel berikut terbentuk (cek di tab **Tables**):
   - `notes`
   - `images`
   - `page_views`
   - `auth_rate_limits`

---

## Langkah 4: Deploy Cloudflare Worker (`worker.js`) & Pengaturan Keamanan

Worker bertindak sebagai API aman di depan database D1.

1. Di **Cloudflare Dashboard**, buka menu **Compute (Workers)** / **Workers & Pages** → klik **Create** → pilih **Create Worker** (atau **Start with Hello World!**).
2. Beri nama Worker, misalnya `mindlog-api` → klik **Deploy**.
3. Setelah Worker terbuat, klik **Edit code** di pojok kanan atas.
4. Hapus seluruh kode bawaan yang ada di editor, lalu buka file `worker.js` dari repositori GitHub Anda, salin seluruh isinya, dan tempelkan ke editor Worker tersebut.
5. Klik **Deploy** di pojok kanan atas untuk menyimpan kode Worker.
6. Catat alamat URL Worker Anda (contoh: `https://mindlog-api.NAMA_AKUN.workers.dev`).

### Langkah 4B: Menghubungkan Binding D1 & Environment Variables ke Worker

> **Penting:** Langkah Binding D1 dan Secrets/Variables di bawah ini dilakukan di **Settings Cloudflare Worker (`mindlog-api`)**, **bukan** di Cloudflare Pages.

Masih di halaman Worker `mindlog-api`:

1. Buka tab **Settings** → **Bindings** → klik **Add** → pilih **D1 database**:
   - **Variable name:** `DB` *(WAJIB huruf besar persis `DB`)*
   - **D1 database:** pilih `mindlog-db`
   - Klik **Save**.
2. Buka bagian **Variables and Secrets** di tab **Settings** → klik **Add** untuk menambahkan item berikut:
   - **Secret `ADMIN_SECRET`** *(Pilih tipe **Secret**, BUKAN Plaintext)*:
     - Isi dengan password/token acak yang kuat (**minimal 32 karakter**). Token inilah yang nanti dipakai untuk login ke **Editor Room**.
   - **Variable `ALLOWED_ORIGIN`** *(Sangat penting untuk keamanan CORS)*:
     - Isi dengan alamat lengkap domain frontend Anda tanpa garis miring `/` di akhir.
     - Anda dapat memasukkan beberapa origin sekaligus dipisahkan koma (berguna agar alamat preview `.pages.dev` dan domain kustom Anda sama-sama diizinkan), contoh:
       `https://domainanda.com,https://mind-log.pages.dev`
     - *(Jika ingin memakai `www` juga, tambahkan: `,https://www.domainanda.com`)*.
   - **Variable `SITE_BASE_URL`** *(Opsional — untuk `/sitemap.xml` & `/robots.txt` Worker)*:
     - Isi dengan `https://domainanda.com` (tanpa garis miring di akhir).
   - **Variable `ADSENSE_PUBLISHER_ID`** *(Opsional — untuk `/ads.txt` dinamis dari Worker)*:
     - Isi dengan `ca-pub-XXXXXXXXXXXXXXXX` jika sudah terdaftar di Google AdSense.
3. Klik **Save** / **Deploy** jika diminta untuk menerapkan variabel baru.

> **Uji Cepat Worker:** Coba buka `https://mindlog-api.NAMA_AKUN.workers.dev/api/health` di tab baru browser. Jika berhasil, Anda akan melihat JSON: `{"ok":true,"mode":"cloudflare-d1"}`.

---

## Langkah 5: Mengonfigurasi `public/config.js` di Repositori GitHub

1. Buka repositori hasil fork Anda di GitHub.
2. Buka file `public/config.js` → klik ikon pensil (**Edit this file**).
3. Atur `storageMode` ke `"d1"`, masukkan URL Worker Anda pada `d1.workerUrl` (**tanpa garis miring `/` di akhir**), serta isi informasi situs Anda:

```javascript
/**
 * Mind Log — File Konfigurasi Pusat (public/config.js)
 */
window.DEVLOG_CONFIG = {
  storageMode: "d1",
  site: {
    title: "Mind Log", // Ganti dengan nama brand/blog Anda
    description: "Catatan developer, dokumentasi teknis, dan arsip pemikiran.",
    author: "Nama Anda",
    baseUrl: "https://domainanda.com", // Atau "" untuk deteksi otomatis
    language: "id-ID", // "id-ID" (Indonesia) atau "en-US" (English)
    palette: "professional", // professional, geeky, macho, feminist, modern, youthful, atau edisi Iron Maiden
    paletteMode: "light", // "light" atau "dark"
    logoStyle: "auto",
    logoSlogan: "",
    showHeroKicker: true,
    heroKicker: "",
    notesPerPage: 5,
    footerCopyright: "Nama Anda",
    footerWhatsapp: "+628986886061", // Kosongkan "" jika tidak dipakai
  },
  github: {
    owner: "",
    repo: "",
    branch: "main",
    notesPath: "content/notes",
    imagesPath: "content/images",
  },
  d1: {
    workerUrl: "https://mindlog-api.NAMA_AKUN.workers.dev", // Ganti dengan URL Worker Anda (tanpa / di akhir)
  },
  admin: {
    passwordHash: "",
  },
  adsense: {
    publisherId: "",
    enableVerificationScript: false,
    enableCookieNotice: true,
    contactEmail: "halo@domainanda.com",
    contactPhone: "+628986886061",
    location: "Indonesia",
    legalEntityName: "Nama Anda / Entitas",
    aboutBio:
      "Publikasi catatan teknis, dokumentasi rekayasa perangkat lunak, serta arsip pengetahuan terbuka.",
    contactNote:
      "Kami terbuka untuk masukan teknis, koreksi artikel, maupun pertanyaan hak cipta melalui email resmi di bawah ini.",
    customPrivacyExtra: "",
    lastUpdated: "2026-12-08",
  },
};
```

4. Klik **Commit changes...** ke branch `main`.

---

## Langkah 6: Menghubungkan Repo GitHub ke Cloudflare Pages

1. Di **Cloudflare Dashboard**, buka **Workers & Pages** → klik **Create** → pilih tab **Pages** → klik **Connect to Git**.
2. Otorisasi akun GitHub Anda, lalu pilih repositori hasil fork (`NAMA_REPO`).
3. Isi pengaturan build persis sebagai berikut:
   - **Production branch:** `main`
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Klik **Save and Deploy**.
5. Tunggu 1–2 menit hingga proses build selesai. Website Anda kini aktif di alamat sementara `https://NAMA_PROYEK.pages.dev`.

---

## Langkah 7: Menghubungkan Custom Domain Utama ke Cloudflare Pages (Cloudflare DNS)

> **Penting:** Pastikan **Custom Domain utama** (`domainanda.com` atau `notes.domainanda.com`) dipasang di **Cloudflare Pages → Custom domains**, **bukan** di Worker. Worker tetap menggunakan alamat `https://mindlog-api.NAMA_AKUN.workers.dev` (atau opsional subdomain terpisah seperti `api.domainanda.com` lewat *Worker Custom Domains* jika ingin menyembunyikan URL `.workers.dev`).

1. Buka proyek **Cloudflare Pages** yang baru saja Anda deploy (jangan bingung dengan halaman Worker).
2. Klik tab **Custom domains** → klik **Set up a custom domain**.
3. Ketik domain atau subdomain utama Anda (contoh: `domainanda.com` atau `notes.domainanda.com`) → klik **Continue**.
4. Karena domain Anda sudah berada di **Cloudflare DNS** (dari Langkah 2), Cloudflare akan menampilkan pratinjau pembuatan record **CNAME** otomatis → klik **Activate domain**.
5. Tunggu 1–5 menit hingga status SSL/TLS berubah menjadi **Active**.
6. Sekarang buka `https://domainanda.com`!
   - Pastikan `ALLOWED_ORIGIN` pada **Worker** (Langkah 4B) sudah mencakup `https://domainanda.com` agar API D1 berjalan mulus tanpa blokir CORS.

---

## Langkah 8: Login ke Editor Room & Verifikasi Koneksi D1

1. Buka `https://domainanda.com` → klik **Editor Room** di pojok kanan atas.
2. Pada dialog login (yang otomatis mendeteksi mode **Cloudflare D1 Worker**), masukkan nilai **`ADMIN_SECRET`** yang Anda buat di Langkah 4B.
3. Klik **Masuk Editor Room**.
4. Di dalam Editor Room, Anda kini dapat:
   - Menulis, mengedit, menyimpan *Draft* (tersembunyi dari publik & tersimpan aman di D1), serta mengunci segmen rahasia dengan `:::locked:::`.
   - Mengunggah gambar yang otomatis dikompresi ke WebP dan disimpan di tabel `images` D1.
   - Memantau **Statistik Pengunjung Manusia & Crawler Bot** (Googlebot, Bingbot, GPTBot, ClaudeBot, dll.) di tab **Statistik**.
   - Mengubah tema, bahasa (`id-ID` / `en-US`), logo CSS, serta menyalin ulang `public/config.js` untuk di-commit ke GitHub bila ada perubahan tampilan.

---

## Langkah 9 (Opsional): Persiapan & Pengajuan Google AdSense

Dengan domain kustom aktif di Cloudflare Pages + D1, website Anda sudah memenuhi arsitektur teknis untuk mendaftar [Google AdSense](https://adsense.google.com):

1. Buka **Editor Room → AdSense & Legal**.
2. Pastikan **Email Kontak Resmi** valid dan aktif, serta seluruh 5 halaman wajib (*About, Privacy Policy, Terms & Conditions, Disclaimer, Contact*) terisi lengkap.
3. Terbitkan minimal **12–15 catatan berstatus Published** yang orisinal (> 300 kata publik di luar blok gembok).
4. Setelah mendaftar di AdSense, masukkan **Publisher ID** (`ca-pub-...`) di tab **AdSense & Legal**, centang opsi verifikasi skrip, lalu simpan perubahan ke `public/config.js` di repo GitHub Anda.
5. Unduh `ads.txt` dan letakkan di `public/ads.txt` pada repo GitHub Anda (atau isi variable `ADSENSE_PUBLISHER_ID` di Cloudflare Worker).
6. Daftarkan `https://domainanda.com/sitemap.xml` (atau `https://mindlog-api.NAMA_AKUN.workers.dev/sitemap.xml` untuk sitemap dinamis langsung dari D1) ke Google Search Console.

---

## Apa yang Terjadi & Terdampak pada Model Cloudflare Stack?

### 1. Saat Config Diubah
- **Jika diubah lewat Editor Room (`Tampilan & Config` / `AdSense & Legal`):**
  - Perubahan hanya ditulis ke `localStorage` browser Anda (`devlog_runtime_config_override`) sehingga langsung terlihat *live* di perangkat Anda saja. Pengunjung lain **belum** terpengaruh.
- **Jika file `public/config.js` di-commit ke branch `main` GitHub:**
  - Memicu **Cloudflare Pages** melakukan auto-build (`npm run build` → `dist/`) dan memperbarui aset statis di CDN global Cloudflare (±1–2 menit).
  - **Database Cloudflare D1 dan Worker tidak tersentuh/tidak ter-reset.** Seluruh catatan, gambar, dan statistik tetap utuh.
- **Jika variabel Worker diubah (`ADMIN_SECRET`, `ALLOWED_ORIGIN`, `SITE_BASE_URL`, `ADSENSE_PUBLISHER_ID`):**
  - Diubah melalui **Cloudflare Dashboard → Worker → Settings → Variables and Secrets** dan langsung berlaku pada API Worker tanpa perlu rebuild Cloudflare Pages.

### 2. Saat Sebuah Artikel Diterbitkan (`Simpan & Terbitkan`)
- **Proses di browser:** Menyusun slug, membuat ringkasan publik otomatis di luar blok `:::locked:::` (jika kosong), menghitung estimasi waktu baca, dan menjaga blok gembok tetap terenkripsi (`ENC_V1:...`).
- **Yang terdampak / ter-update:**
  - **Cloudflare Worker & Tabel `notes` D1:** Browser mengirim `POST /api/notes` dengan token `ADMIN_SECRET`. Worker memvalidasi origin (`ALLOWED_ORIGIN`), rate limit, dan slug, lalu menjalankan `INSERT ... ON CONFLICT(slug) DO UPDATE` ke tabel `notes` di database D1.
  - **Website Pengunjung:** Artikel langsung tayang seketika untuk seluruh pengunjung secara global.
  - **Sitemap Dinamis Worker:** Endpoint `GET /sitemap.xml` di Worker langsung menyertakan artikel baru tersebut secara otomatis.
  - **Repo GitHub & Cloudflare Pages:** **Sama sekali tidak tersentuh.** Tidak ada commit baru di GitHub dan tidak ada rebuild `dist/` di Cloudflare Pages.

### 3. Saat Gambar Di-paste (`Ctrl+V` / Drag-Drop / Upload) ke Editorial Pad
- **Proses di browser:** `compressImageToWebP()` langsung mencegat file gambar, mengecilkan lebar maksimal ke `1440px`, dan mengompresnya menjadi **WebP** (`< 450 KB`) dengan nama file unik `<nama>-<timestamp>.webp`.
- **Yang terdampak / ter-update:**
  - **Cloudflare Worker & Tabel `images` D1:** Browser mengirim payload JSON base64 WebP ke `POST /api/images` pada Worker (batas aman payload D1: `550 KB`). Worker menyimpannya ke tabel `images` D1 dengan ID unik `img-...`.
  - **Isi Editor & Sampul:** Tautan Markdown `![alt](<workerUrl>/api/images/img-<id>)` langsung disisipkan di posisi kursor, dan kolom **URL Gambar Sampul (`coverImage`)** otomatis terisi jika masih kosong.
  - **Pengiriman ke Pembaca & Cache:** Tidak ada commit GitHub maupun rebuild Pages. Saat artikel dibuka, browser pembaca mengambil gambar lewat `GET /api/images/<id>` dengan header cache `public, max-age=31536000, immutable`. *(Jika artikel dibatalkan setelah paste gambar, baris gambar tetap ada di tabel `images` D1).*

---

## Troubleshooting Khusus Cloudflare Stack

| Masalah | Penyebab | Solusi |
| :--- | :--- | :--- |
| **Error CORS / `403 Origin tidak diizinkan`** | `ALLOWED_ORIGIN` di Worker tidak cocok dengan domain yang dibuka di browser. | Buka **Worker → Settings → Variables and Secrets → `ALLOWED_ORIGIN`**, pastikan berisi origin persis (misal `https://domainanda.com,https://nama-proyek.pages.dev`) tanpa `/` di akhir. |
| **"Token Admin Worker ditolak oleh server Cloudflare"** | `ADMIN_SECRET` belum dibuat sebagai Secret, salah ketik, atau belum di-deploy ulang. | Periksa **Worker → Settings → Variables and Secrets**, pastikan ada Secret bernama persis `ADMIN_SECRET` dan klik Deploy jika diminta. |
| **Terkena blokir `429 Too Many Requests` saat login** | Fitur anti-brute-force Worker mengunci IP selama 15 menit setelah 5x salah token. | Tunggu sesuai hitungan detik pada pesan error, lalu login ulang dengan token `ADMIN_SECRET` yang benar. |
| **Error `DB is undefined` / `500` dari Worker** | Binding D1 `DB` belum terhubung ke Worker atau `schema.sql` belum dijalankan. | Cek **Worker → Settings → Bindings** (Variable name wajib `DB` mengarah ke `mindlog-db`) dan pastikan 4 tabel dari `schema.sql` sudah dibuat di Console D1. |
| **Gambar gagal diunggah ("melewati batas aman D1")** | Ukuran payload WebP melebihi batas aman row D1 (`550 KB`). | Kompresor bawaan mengecilkan gambar ke `< 450 KB`; untuk gambar beresolusi sangat ekstrem, perkecil dimensi atau *crop* gambar sebelum diunggah. |
