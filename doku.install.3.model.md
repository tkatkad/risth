# Panduan Instalasi & Deploy — Mind Log

Panduan ini disusun langkah demi langkah untuk developer maupun pengguna umum. Anda bebas memilih salah satu dari **3 arsitektur deploy** berikut sesuai kebutuhan:

1. **Jalur 1 — Murni GitHub (100% Gratis, Tanpa Cloudflare):** Hosting di GitHub Pages & penyimpanan artikel langsung di repositori GitHub.
2. **Jalur 2 — GitHub + Cloudflare (Gratis & Fleksibel):** Hosting di Cloudflare Pages, sementara penyimpanan artikel bisa memilih tetap di file GitHub atau menggunakan database Cloudflare D1.
3. **Jalur 3 — Murni Cloudflare (Full Cloudflare Stack):** Tanpa mengandalkan GitHub untuk penyimpanan maupun build otomatis; seluruh kode diunggah langsung ke Cloudflare Pages dan data disimpan di Cloudflare D1.

> **Catatan Keamanan Blok Gembok (`:::locked:::`) & Kredensial:**
> - Blok tergembok dienkripsi 100% di browser menggunakan **AES-GCM 256-bit + PBKDF2 210.000 iterasi** (`ENC_V1:...`). Isi tidak dapat dibuka siapa pun tanpa password Anda meskipun kode aplikasi bersifat publik.
> - Segera hapus/ubah catatan contoh yang memakai password demo `rahasia123`, dan gunakan password minimal 12+ karakter.
> - **Jangan pernah** menuliskan **GitHub PAT**, **`ADMIN_SECRET`**, atau **password gembok** di dalam file `public/config.js` sebelum di-*commit* ke repositori publik.

---

## Jalur 1: Murni GitHub (GitHub Pages + GitHub Storage)

Cocok jika Anda ingin **Rp 0 / gratis sepenuhnya** dalam satu ekosistem GitHub tanpa mendaftar layanan pihak ketiga. *(Catatan: Akun GitHub gratis mewajibkan repositori berstatus **Public** agar GitHub Pages dapat aktif).*

### Langkah 1.1: Menyiapkan Repositori GitHub
- **Jika menggunakan repo orang lain:** Klik **Fork** di pojok kanan atas repositori **Mind Log** → klik **Create fork**.
- **Jika Anda pemilik repo open-source sekaligus pengguna pribadi:**
  1. Pada repo utama (kode bersih tanpa catatan pribadi), buka **Settings** → centang **Template repository**.
  2. Klik tombol hijau **Use this template** → **Create a new repository** untuk membuat repo khusus catatan pribadi Anda.

### Langkah 1.2: Membuat GitHub Fine-Grained PAT
Token ini dipakai agar Anda bisa login ke **Editor Room** dan menulis/menyimpan artikel langsung ke repositori:
1. Buka **GitHub Settings** (klik foto profil pojok kanan atas) → gulir ke bawah ke **Developer settings**.
2. Pilih **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
3. Isi pengaturan berikut:
   - **Token name:** `Mind Log Admin`
   - **Expiration:** Pilih masa berlaku (misal `90 days` atau `No expiration`).
   - **Repository access:** Pilih **Only select repositories** → pilih repositori Anda.
   - **Repository permissions:** Cari **Contents** → ubah menjadi **Read and write**.
4. Klik **Generate token** dan segera salin token (`github_pat_...`) ke tempat aman.

### Langkah 1.3: Mengisi `public/config.js`
Buka file `public/config.js` di repositori Anda, klik ikon pensil (**Edit this file**), lalu pastikan bagian berikut terisi:

```javascript
window.DEVLOG_CONFIG = {
  storageMode: "github",
  site: {
    title: "Mind Log",
    description: "Catatan teknis dan dokumentasi pribadi.",
    author: "Nama Anda",
    baseUrl: "", // Kosongkan agar mendeteksi URL otomatis
    language: "id-ID",
    palette: "professional",
    paletteMode: "light",
    logoStyle: "auto",
    logoSlogan: "",
    showHeroKicker: true,
    heroKicker: "",
    notesPerPage: 5,
    footerCopyright: "Pak Proyek",
    footerWhatsapp: "+628986886061",
  },
  github: {
    owner: "USERNAME_GITHUB_ANDA",
    repo: "NAMA_REPO_ANDA",
    branch: "main",
    notesPath: "content/notes",
    imagesPath: "content/images",
  },
  d1: {
    workerUrl: "",
  },
  admin: {
    passwordHash: "",
  },
};
```













Berikut draf penyusunan ulang dokumentasi `doku.install.md` yang sudah dipisahkan secara jelas ke dalam **3 jalur arsitektur** (Murni GitHub, GitHub + Cloudflare, dan Murni Cloudflare), dilengkapi bagian referensi umum (Kustomisasi, AdSense, & Troubleshooting) di akhir agar tidak ada pengulangan teks.

---

```markdown
# Panduan Instalasi & Deploy — Mind Log

Panduan ini disusun langkah demi langkah untuk developer maupun pengguna umum. Anda bebas memilih salah satu dari **3 arsitektur deploy** berikut sesuai kebutuhan:

1. **Jalur 1 — Murni GitHub (100% Gratis, Tanpa Cloudflare):** Hosting di GitHub Pages & penyimpanan artikel langsung di repositori GitHub.
2. **Jalur 2 — GitHub + Cloudflare (Gratis & Fleksibel):** Hosting di Cloudflare Pages, sementara penyimpanan artikel bisa memilih tetap di file GitHub atau menggunakan database Cloudflare D1.
3. **Jalur 3 — Murni Cloudflare (Full Cloudflare Stack):** Tanpa mengandalkan GitHub untuk penyimpanan maupun build otomatis; seluruh kode diunggah langsung ke Cloudflare Pages dan data disimpan di Cloudflare D1.

> **Catatan Keamanan Blok Gembok (`:::locked:::`) & Kredensial:**
> - Blok tergembok dienkripsi 100% di browser menggunakan **AES-GCM 256-bit + PBKDF2 210.000 iterasi** (`ENC_V1:...`). Isi tidak dapat dibuka siapa pun tanpa password Anda meskipun kode aplikasi bersifat publik.
> - Segera hapus/ubah catatan contoh yang memakai password demo `rahasia123`, dan gunakan password minimal 12+ karakter.
> - **Jangan pernah** menuliskan **GitHub PAT**, **`ADMIN_SECRET`**, atau **password gembok** di dalam file `public/config.js` sebelum di-*commit* ke repositori publik.

---

## Jalur 1: Murni GitHub (GitHub Pages + GitHub Storage)

Cocok jika Anda ingin **Rp 0 / gratis sepenuhnya** dalam satu ekosistem GitHub tanpa mendaftar layanan pihak ketiga. *(Catatan: Akun GitHub gratis mewajibkan repositori berstatus **Public** agar GitHub Pages dapat aktif).*

### Langkah 1.1: Menyiapkan Repositori GitHub
- **Jika menggunakan repo orang lain:** Klik **Fork** di pojok kanan atas repositori **Mind Log** → klik **Create fork**.
- **Jika Anda pemilik repo open-source sekaligus pengguna pribadi:**
  1. Pada repo utama (kode bersih tanpa catatan pribadi), buka **Settings** → centang **Template repository**.
  2. Klik tombol hijau **Use this template** → **Create a new repository** untuk membuat repo khusus catatan pribadi Anda.

### Langkah 1.2: Membuat GitHub Fine-Grained PAT
Token ini dipakai agar Anda bisa login ke **Editor Room** dan menulis/menyimpan artikel langsung ke repositori:
1. Buka **GitHub Settings** (klik foto profil pojok kanan atas) → gulir ke bawah ke **Developer settings**.
2. Pilih **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
3. Isi pengaturan berikut:
   - **Token name:** `Mind Log Admin`
   - **Expiration:** Pilih masa berlaku (misal `90 days` atau `No expiration`).
   - **Repository access:** Pilih **Only select repositories** → pilih repositori Anda.
   - **Repository permissions:** Cari **Contents** → ubah menjadi **Read and write**.
4. Klik **Generate token** dan segera salin token (`github_pat_...`) ke tempat aman.

### Langkah 1.3: Mengisi `public/config.js`
Buka file `public/config.js` di repositori Anda, klik ikon pensil (**Edit this file**), lalu pastikan bagian berikut terisi:

```javascript
window.DEVLOG_CONFIG = {
  storageMode: "github",
  site: {
    title: "Mind Log",
    description: "Catatan teknis dan dokumentasi pribadi.",
    author: "Nama Anda",
    baseUrl: "", // Kosongkan agar mendeteksi URL otomatis
    language: "id-ID",
    palette: "professional",
    paletteMode: "light",
    logoStyle: "auto",
    logoSlogan: "",
    showHeroKicker: true,
    heroKicker: "",
    notesPerPage: 5,
    footerCopyright: "Pak Proyek",
    footerWhatsapp: "+628986886061",
  },
  github: {
    owner: "USERNAME_GITHUB_ANDA",
    repo: "NAMA_REPO_ANDA",
    branch: "main",
    notesPath: "content/notes",
    imagesPath: "content/images",
  },
  d1: {
    workerUrl: "",
  },
  admin: {
    passwordHash: "",
  },
};

```

### Langkah 1.4: Mengaktifkan GitHub Pages

1. Buka tab **Settings** pada repositori Anda → pilih menu **Pages** di sebelah kiri.
2. Pada bagian **Build and deployment** → **Source**, ubah menjadi **GitHub Actions**.
3. Workflow otomatis di `.github/workflows/deploy.yml` akan berjalan setiap kali Anda melakukan *commit* ke `main`.
4. Tunggu 1–2 menit hingga alamat situs Anda muncul di bagian atas halaman **Pages** (contoh: `https://username.github.io/mind-log/`).

---

## Jalur 2: GitHub + Cloudflare (Hybrid)

Cocok jika Anda menyimpan kode di GitHub, namun menginginkan **performa CDN Cloudflare Pages**, **repositori Private gratis**, **Custom Domain**, atau opsi **database Cloudflare D1**.

### Tahap 2.1: Siapkan Kode di GitHub

1. Lakukan **Fork** atau **Use this template** seperti pada **Langkah 1.1**.
2. Keunggulan jalur ini: Anda bebas menyetel repositori catatan pribadi menjadi **Private** tanpa biaya tambahan.

### Tahap 2.2: Hubungkan ke Cloudflare Pages

1. Login ke [Cloudflare Dashboard](https://dash.cloudflare.com/) → masuk ke menu **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
2. Pilih akun dan repositori GitHub Anda.
3. Masukkan pengaturan build:
* **Framework preset:** `Vite`
* **Build command:** `npm run build`
* **Build output directory:** `dist`


4. Klik **Save and Deploy**. Situs Anda akan aktif di `https://nama-proyek.pages.dev`.

### Tahap 2.3: Pilih Mode Penyimpanan Data

#### Opsi 2A — Penyimpanan File di GitHub (`storageMode: "github"`)

* Buat **GitHub Fine-Grained PAT** (ikuti **Langkah 1.2**).
* Pastikan `storageMode: "github"` serta `github.owner` dan `github.repo` sudah diisi pada `public/config.js` di GitHub. Setiap perubahan otomatis ter-deploy ulang oleh Cloudflare Pages.

#### Opsi 2B — Penyimpanan Database Cloudflare D1 + Worker (`storageMode: "d1"`)

Pilih opsi ini jika Anda tidak ingin riwayat *commit* GitHub penuh oleh artikel/gambar, serta ingin mendapatkan **statistik crawler bot & pengunjung** dan `/sitemap.xml` dinamis:

1. **Buat Database D1:** Di Cloudflare Dashboard, buka **Storage & Databases** → **D1 SQL Database** → **Create** (beri nama `mindlog-db`). Masuk ke tab **Console**, tempel isi file `schema.sql` dari repo, lalu klik **Execute** (pastikan muncul tabel `notes`, `images`, `page_views`, dan `auth_rate_limits`).
2. **Deploy Worker:** Buka **Workers & Pages** → **Create Worker** (beri nama `mindlog-api`) → **Deploy** → **Edit code**. Tempel seluruh isi file `worker.js` dari repo, lalu klik **Deploy**.
3. **Atur Binding & Secret Worker:**
* Masuk ke **Settings** Worker → **Bindings** → **Add** → **D1 database**: isi Variable name `DB` dan pilih `mindlog-db`.
* Masuk ke **Variables and Secrets** → **Add**:
* Tambahkan Secret **`ADMIN_SECRET`** (minimal 32 karakter acak untuk password login Editor Room).
* *(Disarankan)* Tambahkan Variable **`ALLOWED_ORIGIN`** berisi URL frontend Anda (misal `https://nama-proyek.pages.dev`) untuk perlindungan CORS dan rate-limit.




4. **Update `public/config.js` di GitHub:**
```javascript
storageMode: "d1",
d1: {
  workerUrl: "[https://mindlog-api.namaanda.workers.dev](https://mindlog-api.namaanda.workers.dev)",
},

```



### Tahap 2.4: Pasang Custom Domain (Opsional)

1. Pastikan domain Anda sudah terdaftar di menu **Websites** Cloudflare.
2. Buka proyek **Cloudflare Pages** Anda → tab **Custom domains** → **Set up a custom domain**.
3. Masukkan domain/subdomain Anda (misal `notes.domainanda.com`). Cloudflare otomatis mengatur DNS CNAME dan SSL HTTPS gratis.

---

## Jalur 3: Murni Cloudflare (Direct Upload + D1 Database)

Cocok jika Anda ingin **100% lepas dari GitHub** untuk operasional harian—kode di-build di komputer lokal lalu diunggah langsung (*Direct Upload*) ke Cloudflare Pages, sementara seluruh artikel dan gambar tersimpan di Cloudflare D1.

### Langkah 3.1: Siapkan Backend D1 & Worker

Ikuti langkah pembuatan D1 dan Worker pada **Opsi 2B** di atas:

1. Buat database D1 `mindlog-db` dan jalankan `schema.sql`.
2. Buat Worker `mindlog-api`, tempel kode `worker.js`, hubungkan binding `DB`, serta setel Secret `ADMIN_SECRET` dan Variable `ALLOWED_ORIGIN`.
3. Catat URL Worker Anda (`https://mindlog-api.namaanda.workers.dev`).

### Langkah 3.2: Konfigurasi & Build di Komputer Lokal

1. Unduh arsip kode sumber **Mind Log** (ZIP) dan ekstrak di komputer Anda (pastikan **Node.js** sudah terpasang).
2. Buka file `public/config.js` dengan teks editor, lalu ubah ke mode D1 (bagian `github` boleh dibiarkan kosong):
```javascript
window.DEVLOG_CONFIG = {
  storageMode: "d1",
  site: {
    title: "Mind Log",
    description: "Catatan teknis dan dokumentasi pribadi.",
    author: "Nama Anda",
    baseUrl: "",
    language: "id-ID",
    palette: "professional",
    paletteMode: "light",
    logoStyle: "auto",
    logoSlogan: "",
    showHeroKicker: true,
    heroKicker: "",
    notesPerPage: 5,
    footerCopyright: "Pak Proyek",
    footerWhatsapp: "+628986886061",
  },
  github: {
    owner: "",
    repo: "",
    branch: "main",
    notesPath: "content/notes",
    imagesPath: "content/images",
  },
  d1: {
    workerUrl: "[https://mindlog-api.namaanda.workers.dev](https://mindlog-api.namaanda.workers.dev)",
  },
  admin: {
    passwordHash: "",
  },
};

```


3. Buka terminal di folder proyek, lalu jalankan perintah berikut untuk menghasilkan folder siap tayang `dist`:
```bash
npm install
npm run build

```



### Langkah 3.3: Direct Upload ke Cloudflare Pages

1. Login ke [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → tab **Pages** → pilih **Upload assets** (atau **Direct Upload**).
2. Beri nama proyek (misal `mind-log`), lalu tarik dan lepas (*drag & drop*) folder **`dist`** hasil build tadi.
3. Klik **Deploy site**. Situs Anda langsung aktif tanpa perlu menautkan akun GitHub sama sekali. *(Jika ingin memasang domain kustom, ikuti **Tahap 2.4**).*

---

## Pengaturan Tampilan, Bahasa & Keamanan (Semua Jalur)

### 1. Bahasa, Nama Situs, Palet Warna, & Paginasi

1. Login ke **Editor Room** → buka tab **Tampilan & Config**. Gunakan menu shortcut di bagian atas atau bawah halaman untuk melompat cepat ke bagian konfigurasi mana pun.
2. **Bahasa Website:** Pilih **Bahasa Indonesia (Default)** (`id-ID`) atau **English (Global)** (`en-US`). Otomatis mengatur `<html lang>`, `hreflang`, `og:locale`, JSON-LD (`inLanguage`), antarmuka pembaca, banner cookie, serta 5 halaman legal AdSense.
3. **Palet Warna Adaptif:** Tersedia 13 tema (6 karakter umum: *Profesional, Geeky, Macho, Editorial Plum, Modern, Youthful* serta 7 edisi sampul album *Iron Maiden*). Di setiap kartu palet tersedia tombol **BG Putih** dan **BG Gelap**.
4. **Hero, Logo & Footer:** Atur **Judul Situs** (`site.title`), **Deskripsi Situs** (`site.description`), **Baris Info Hero** (`showHeroKicker` & `heroKicker`), **Gaya Logo CSS** (`logoStyle`), **Slogan Logo**, **Catatan per Halaman** (`3`, `5`, `8`, `10`, atau `15`), **Footer Copyright**, dan **Nomor WhatsApp** (`footerWhatsapp`).
5. **Simpan Permanen:** Klik **Simpan Pengaturan**, lalu salin cuplikan `public/config.js` di bagian bawah halaman:
* **Jalur 1 & 2:** Tempelkan ke `public/config.js` di repositori GitHub Anda.
* **Jalur 3:** Tempelkan ke `public/config.js` lokal, jalankan `npm run build`, lalu unggah ulang folder `dist` ke Cloudflare Pages.



### 2. Password Editor Room & Blok Gembok

* **Passphrase Lokal (`config.js`):** Dihash dengan **PBKDF2 210.000 iterasi** (min. 8 karakter) dan dilengkapi *lockout* progresif setelah 3x gagal. Ubah melalui **Tampilan & Config** → **Ubah Password Editor Room Lokal**, lalu perbarui `public/config.js`.
* **Mode D1 (`ADMIN_SECRET`):** Ubah nilai Secret `ADMIN_SECRET` di **Cloudflare Worker → Settings → Variables and Secrets**.
* **Password Blok Gembok (`:::locked:::`):** Ditentukan per blok saat menekan tombol **"Kunci Bagian (Gembok)"** di Editor. Karena enkripsi berjalan murni di browser, **tidak ada fitur Lupa Password**—untuk mengganti password, buka blok dengan password lama, salin isinya, lalu buat blok gembok baru.

---

## Persiapan & Pengajuan Google AdSense

1. **Gunakan Domain Kustom:** Pastikan situs sudah menggunakan domain TLD sendiri (`.com`, `.id`, `.dev`, dll.).
2. **Lengkapi Identitas Legal:** Buka **Editor Room** → tab **AdSense & Legal**. Ganti **Email Kontak Resmi** dengan email aktif Anda (dan sesuaikan nomor WhatsApp bila perlu), lalu klik **Simpan Pengaturan AdSense** serta perbarui `public/config.js`.
3. **Terbitkan Artikel Memadai:** Pastikan minimal terdapat **12–15 catatan berstatus Published** dengan konten publik orisinal (lebih dari 300 kata di luar blok gembok). Pantau indikator kesiapan di bagian atas tab **AdSense & Legal**.
4. **Pasang Publisher ID (`ca-pub-...`) & `ads.txt`:** Masukkan ID penayang Anda di tab **AdSense & Legal**, centang injeksi skrip verifikasi, lalu unduh atau *commit* file `ads.txt` agar dapat diakses di `https://domainanda.com/ads.txt`. *(Pada mode D1, Anda juga bisa mengisi variabel `ADSENSE_PUBLISHER_ID` di Cloudflare Worker).*
5. **Kirim Sitemap:** Daftarkan `https://domainanda.com/sitemap.xml` ke Google Search Console sebelum mengajukan review di [Google AdSense](https://adsense.google.com).

---

## Troubleshooting Error Umum

* **"GitHub Personal Access Token tidak valid"**
* **Penyebab:** Token salah ketik, kedaluwarsa, atau izin *Contents: Read and Write* belum diaktifkan.
* **Solusi:** Buat ulang Fine-Grained PAT dan pastikan repositori target serta izin `Contents: Read and Write` sudah dipilih.


* **Halaman `404` saat refresh URL catatan di GitHub Pages (Jalur 1)**
* **Penyebab:** GitHub Pages hanya melayani berkas statis secara bawaan.
* **Solusi:** Pastikan `public/404.html` ikut ter-build ke `dist/404.html` dan jangan menghapus skrip redirect di `index.html`.


* **"Token Admin Worker ditolak oleh server Cloudflare"**
* **Penyebab:** Variabel `ADMIN_SECRET` di Worker belum diatur atau tidak cocok dengan yang diketik saat login.
* **Solusi:** Periksa kembali **Worker → Settings → Variables and Secrets** dan pastikan nama variabelnya persis `ADMIN_SECRET`.


* **Error CORS saat mengakses Mode D1**
* **Penyebab:** Format `workerUrl` di `config.js` keliru atau `ALLOWED_ORIGIN` tidak cocok dengan domain frontend.
* **Solusi:** Pastikan URL Worker diawali `https://` tanpa garis miring `/` di akhir, dan nilai `ALLOWED_ORIGIN` sama persis dengan domain situs (atau `*` saat pengujian).


* **Gambar gagal disimpan ke D1 ("melewati batas aman")**
* **Penyebab:** Ukuran berkas gambar asli terlalu besar atau berdimensi ekstrem.
* **Solusi:** Kompresor WebP otomatis mengecilkan gambar hingga di bawah 450 KB; potong (*crop*) gambar terlebih dahulu jika ukurannya masih melebihi batas.


* **"Password salah atau data telah dimodifikasi" saat membuka gembok**
* **Penyebab:** Password tidak cocok dengan password saat blok dikunci (huruf besar/kecil berpengaruh).
* **Solusi:** Periksa kembali tombol Caps Lock dan pastikan tidak ada spasi berlebih di awal atau akhir password.



```

<FollowUp label="Mau saya bantu buatkan juga tabel ringkasan perbandingan antara ketiga jalur deploy di bagian paling atas?" query="Buatkan ringkasan perbandingan singkat antara Jalur 1 (Murni GitHub), Jalur 2 (GitHub + Cloudflare), dan Jalur 3 (Murni Cloudflare) untuk diletakkan di bagian pembuka panduan."/>

```
