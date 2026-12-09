# Tutorial 3: Model Instalasi Lainnya (Alternatif & Kombinasi)

Selain 2 jalur utama—[**GitHub Pages Saja**](./doku.install.github-pages.md) dan [**Cloudflare Stack Lengkap (Pages + Worker + D1 + Custom Domain)**](./doku.install.cloudflare-d1.md)—arsitektur **Mind Log** juga mendukung **3 model instalasi lain** berikut jika Anda memiliki kebutuhan spesifik.

---

## Ringkasan 3 Model Alternatif

| Model | Frontend Hosting | Database / Penyimpanan | Cocok Untuk Siapa? |
| :--- | :--- | :--- | :--- |
| **Model A: Fork GitHub + Cloudflare Pages + GitHub Storage** | Cloudflare Pages + Custom Domain | Repo GitHub (`.md` & WebP, `storageMode: "github"`) | Ingin repo **Private** gratis + CDN Cloudflare + Custom Domain untuk AdSense, **tanpa** repot setup Worker & database D1. |
| **Model B: GitHub Pages + Cloudflare Worker & D1** | GitHub Pages (`username.github.io/mind-log`) | Cloudflare D1 + Worker (`storageMode: "d1"`) | Ingin tetap memakai alamat gratis `github.io` (tanpa Cloudflare Pages), tetapi butuh database D1, *draft* privat, dan statistik crawler bot. |
| **Model C: Murni Cloudflare Direct Upload (Tanpa GitHub)** | Cloudflare Pages (Direct Upload `dist/`) | Cloudflare D1 + Worker (`storageMode: "d1"`) | Ingin lepas total dari akun GitHub setelah mengunduh kode sumber (build manual di komputer lokal). |

---

## Model A: Fork GitHub + Cloudflare Pages + Custom Domain, Tetap Pakai GitHub Storage (Tanpa D1/Worker)

Pada model ini, kode dan artikel tetap berada di repositori GitHub (`storageMode: "github"`), tetapi website di-hosting di **Cloudflare Pages** agar Anda bisa memakai **repositori Private gratis**, **CDN Cloudflare**, dan **Custom Domain TLD**.

### Langkah Instalasi Model A:
1. **Siapkan Repo GitHub:**
   - Lakukan **Fork** (atau **Use this template** jika Anda pemilik repo asli dan ingin menyetel repo baru menjadi **Private**).
2. **Buat GitHub Fine-Grained PAT:**
   - Buka GitHub **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
   - Pilih **Only select repositories** → pilih repo Anda → beri izin **Contents: Read and write** → salin token `github_pat_...`.
3. **Edit `public/config.js` di Repo GitHub:**
   - Setel `storageMode: "github"`, isi `github.owner` dan `github.repo`, lalu biarkan `d1.workerUrl: ""`.
4. **Hubungkan ke Cloudflare Pages:**
   - Login ke [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git**.
   - Pilih repo Anda dan masukkan build setting:
     - **Framework preset:** `Vite`
     - **Build command:** `npm run build`
     - **Build output directory:** `dist`
5. *(Opsional)* **Pasang Custom Domain:**
   - Buka proyek Pages → tab **Custom domains → Set up a custom domain** untuk mengarahkan domain di Cloudflare DNS secara otomatis.
6. **Login Editor Room:**
   - Buka website Anda → klik **Editor Room** → login menggunakan tab **GitHub PAT**.

> **Catatan:** Pada model ini, statistik kunjungan memakai penyimpanan sesi lokal browser (tidak mencatat trafik crawler bot lintas pengunjung seperti halnya database D1).

---

## Model B: Frontend di GitHub Pages + Database di Cloudflare D1 & Worker

Pada model ini, Anda tidak perlu membuat proyek Cloudflare Pages maupun membeli domain kustom; tampilan statis tetap di-hosting di **GitHub Pages**, sementara datanya disimpan di **Cloudflare D1**.

### Langkah Instalasi Model B:
1. **Siapkan Repo GitHub (Public):**
   - Fork repo Mind Log (pastikan berstatus **Public** agar GitHub Pages aktif).
2. **Buat Database D1 & Deploy Worker:**
   - Ikuti **Langkah 3 & Langkah 4** pada [`doku.install.cloudflare-d1.md`](./doku.install.cloudflare-d1.md) (buat `mindlog-db`, jalankan `schema.sql`, deploy `worker.js`, pasang binding `DB` dan Secret `ADMIN_SECRET`).
   - **Bagian Paling Penting (`ALLOWED_ORIGIN`):** Isi variabel `ALLOWED_ORIGIN` pada Worker dengan alamat **origin GitHub Pages Anda** (hanya skema + domain, **tanpa** nama repo dan tanpa `/` di akhir), contoh:
     `https://USERNAME_ANDA.github.io`
3. **Edit `public/config.js` di Repo GitHub:**
   - Setel `storageMode: "d1"` dan isi `d1.workerUrl: "https://mindlog-api.NAMA_AKUN.workers.dev"`.
4. **Aktifkan GitHub Pages:**
   - Buka **Settings → Pages → Source: GitHub Actions** dan biarkan `.github/workflows/deploy.yml` membangun situs Anda.
5. **Login Editor Room:**
   - Buka `https://USERNAME_ANDA.github.io/NAMA_REPO/` → klik **Editor Room** → masukkan **`ADMIN_SECRET`** Worker Anda.

> **Penting:** Browser mengirimkan header `Origin` hanya berupa `https://USERNAME_ANDA.github.io` (tanpa `/NAMA_REPO`). Jika Anda memasukkan subpath repo ke `ALLOWED_ORIGIN`, Worker akan menolak request API dengan error `403 Origin tidak diizinkan`.

---

## Model C: Murni Cloudflare Tanpa GitHub (Build Lokal + Direct Upload + D1)

Model ini cocok jika Anda tidak ingin menautkan akun GitHub ke Cloudflare Pages (misalnya untuk deployment internal atau setelah mengunduh arsip kode sumber ZIP).

### Langkah Instalasi Model C:
1. **Siapkan Prasyarat Lokal:** Pastikan **Node.js 20/22+** dan **npm** sudah terpasang di komputer Anda.
2. **Siapkan D1 & Worker di Cloudflare:**
   - Ikuti **Langkah 3 & Langkah 4** pada [`doku.install.cloudflare-d1.md`](./doku.install.cloudflare-d1.md).
   - Isi `ALLOWED_ORIGIN` dengan alamat `https://NAMA_PROYEK.pages.dev` (dan custom domain Anda jika ada, dipisahkan koma).
3. **Konfigurasi `public/config.js` di Komputer Lokal:**
   - Unduh ZIP / clone repositori ke komputer Anda, lalu edit `public/config.js`:
     - `storageMode: "d1"`
     - `d1.workerUrl: "https://mindlog-api.NAMA_AKUN.workers.dev"`
     - Bagian `github` boleh dibiarkan kosong.
4. **Build Folder `dist` Secara Lokal:**
   Buka terminal di folder proyek dan jalankan:
   ```bash
   npm install
   npm run build
   ```
5. **Direct Upload ke Cloudflare Pages:**
   - Buka [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Use direct upload** (*Upload assets*).
   - Beri nama proyek (misal `mind-log`).
   - Tarik dan lepas (*drag & drop*) folder **`dist`** hasil build tadi → klik **Deploy site**.
   - *(Opsional)* Tambahkan **Custom domain** di tab **Custom domains** bila domain Anda dikelola di Cloudflare DNS.
6. **Jika Mengubah `public/config.js` di Kemudian Hari:**
   - Edit `public/config.js` di komputer Anda, jalankan ulang `npm run build`, lalu unggah ulang folder `dist` ke proyek Cloudflare Pages yang sama. *(Catatan baru, edit artikel, dan upload gambar tidak perlu build ulang karena semuanya langsung tersimpan di D1).*

---

## Apa yang Terjadi & Terdampak pada Masing-Masing Model Alternatif?

> **Catatan Umum Editor Room:** Pada ketiga model di bawah, mengubah pengaturan langsung di **Editor Room → Tampilan & Config / AdSense & Legal** hanya menyimpan override sementara di `localStorage` browser Anda. Untuk menerapkannya ke semua pengunjung, salin cuplikan `public/config.js` sesuai mekanisme model masing-masing.

| Aktivitas | Model A (CF Pages + GitHub Storage) | Model B (GitHub Pages + D1 & Worker) | Model C (Direct Upload + D1 & Worker) |
| :--- | :--- | :--- | :--- |
| **Saat `public/config.js` diubah** | Commit ke GitHub memicu **Cloudflare Pages** build ulang `dist/` (±1–2 menit). | Commit ke GitHub memicu **GitHub Actions** build & deploy ulang GitHub Pages (±1–2 menit); D1 tetap utuh. | Edit `public/config.js` di lokal **tidak otomatis tayang**—wajib jalankan `npm run build` lokal lalu upload ulang folder `dist/` ke Cloudflare Pages. |
| **Saat artikel diterbitkan (`Simpan & Terbitkan`)** | Menulis `content/notes/<slug>.md` ke repo GitHub (**1 commit baru**) → langsung terbaca dari GitHub API dan ikut memicu build ulang CF Pages. *(Untuk memperbarui `public/sitemap.xml`, klik Sinkronkan SEO ke GitHub atau atur build command `node scripts/generate-seo.mjs && npm run build`).* | Mengirim `POST /api/notes` ke Worker → tersimpan di tabel `notes` D1, langsung tayang, & `/sitemap.xml` Worker ikut update. **Tidak ada commit GitHub maupun rebuild GitHub Pages.** | Mengirim `POST /api/notes` ke Worker → tersimpan di tabel `notes` D1, langsung tayang, & `/sitemap.xml` Worker ikut update. **Tidak perlu rebuild atau upload ulang `dist/`.** |
| **Saat gambar di-paste (`Ctrl+V` / Upload)** | Dikompres di browser ke **WebP** (`≤1440px`, `<450 KB`) → diunggah ke `content/images/<nama>.webp` di repo GitHub (**1 commit baru**, memicu rebuild CF Pages). Menyisipkan URL `raw.githubusercontent.com/...` ke editor & mengisi `coverImage` jika masih kosong. | Dikompres di browser ke **WebP** (`≤1440px`, `<450 KB`) → diunggah via `POST /api/images` ke tabel `images` D1. Menyisipkan URL `<workerUrl>/api/images/img-...` & mengisi `coverImage` jika kosong. **Tanpa commit GitHub / rebuild Pages.** | Sama seperti Model B: dikompres ke **WebP** di browser lalu disimpan ke tabel `images` D1 lewat Worker (`POST /api/images`) dan disajikan lewat `GET /api/images/<id>` dengan cache `1 tahun (immutable)`. **Tanpa rebuild / upload ulang `dist/`.** |

