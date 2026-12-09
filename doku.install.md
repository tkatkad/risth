# Panduan Instalasi & Deploy — Mind Log

Panduan instalasi **Mind Log** disusun dengan asumsi seluruh pengguna memulai dari **Fork** (atau **Use this template**) repositori GitHub Mind Log, lalu memilih arsitektur hosting dan penyimpanan yang paling sesuai.

Agar langkah demi langkah tidak bercampur dan mudah diikuti tanpa membingungkan, panduan instalasi dipisah ke dalam **file tutorial tersendiri**:

---

## Pilih Jalur Instalasi Anda

| Skenario | Hosting & Domain | Penyimpanan Catatan & Gambar | Kelebihan Utama | File Tutorial |
| :--- | :--- | :--- | :--- | :--- |
| **1. GitHub Pages Saja** *(Murni GitHub)* | GitHub Pages (`username.github.io/mind-log`) | File Markdown & WebP di Repo GitHub (`storageMode: "github"`) | **100% gratis** di satu akun GitHub, tanpa daftar layanan luar, deploy otomatis via GitHub Actions. | **[`doku.install.github-pages.md`](./doku.install.github-pages.md)** |
| **2. Cloudflare Stack Lengkap** *(Setelah Fork GitHub)* | Cloudflare Pages + Custom Domain + Cloudflare DNS | Database Cloudflare D1 + Cloudflare Worker (`storageMode: "d1"`) | Repo bisa **Private** gratis, CDN cepat, Custom Domain & SSL otomatis, statistik pengunjung & crawler bot, siap AdSense. | **[`doku.install.cloudflare-d1.md`](./doku.install.cloudflare-d1.md)** |
| **3. Model Instalasi Lainnya** *(Variasi & Kombinasi)* | Kombinasi alternatif *(Cloudflare Pages + GitHub Storage, GitHub Pages + D1, atau Direct Upload Lokal tanpa Git)* | Sesuai kombinasi yang dipilih | Fleksibel untuk kebutuhan khusus (misal butuh repo Private tanpa D1, atau lepas total dari GitHub). | **[`doku.install.model-lain.md`](./doku.install.model-lain.md)** |

---

## Ringkasan Persiapan Awal: Fork vs Template Repository di GitHub

Semua skenario utama dimulai dengan menyalin kode aplikasi Mind Log ke akun GitHub Anda:

1. **Jika Anda menyalin dari repositori milik orang lain:**
   - Buka repositori Mind Log di GitHub, lalu klik tombol **Fork** di pojok kanan atas → **Create fork**.
2. **Jika Anda adalah pemilik repositori asli dan ingin menjaga catatan pribadi tetap terpisah:**
   - Di GitHub, Anda **tidak bisa me-*fork* repositori milik akun sendiri**, dan hasil *fork* dari repositori *Public* **tidak dapat diubah menjadi *Private***.
   - Aktifkan **Settings → Template repository** pada repositori utama (kode bersih), lalu klik tombol hijau **Use this template → Create a new repository** untuk membuat repositori kedua khusus website pribadi Anda.
   - *(Catatan: GitHub Pages pada akun gratis mewajibkan repositori berstatus **Public**, sedangkan Cloudflare Pages mendukung repositori **Private** secara gratis).*

> **Catatan Keamanan Blok Gembok (`:::locked:::`) & Kredensial:**
> - Blok tergembok dienkripsi di browser dengan **AES-GCM 256-bit + PBKDF2 210.000 iterasi** (`ENC_V1:...`). Isi blok tidak dapat dibaca siapa pun tanpa password gembok Anda, bahkan jika repositori bersifat *Public*.
> - Segera hapus/ubah catatan contoh awal yang menggunakan password demo `rahasia123`, dan gunakan password unik minimal 12+ karakter.
> - **Jangan pernah** menuliskan **GitHub PAT**, **`ADMIN_SECRET`**, atau **password gembok** di dalam file `public/config.js` sebelum di-*commit* ke GitHub.

---

## Referensi Tambahan Setelah Website Aktif

Panduan umum berikut berlaku untuk semua jalur setelah Anda berhasil masuk ke **Editor Room**:

- **Pengaturan Tampilan, Bahasa (`id-ID` / `en-US`), 13 Palet Warna, Hero, Logo CSS, & Paginasi:** buka **Editor Room → Tampilan & Config**, lalu salin hasil konfigurasi ke `public/config.js` di repositori Anda.
- **Dampak Operasional (Ubah Config, Terbit Artikel, & Paste Gambar):** tiap file tutorial di atas juga menjelaskan secara rinci file, database, cache, dan proses build apa saja yang ter-update saat Anda mengubah config, menerbitkan catatan, maupun melakukan *paste* gambar di Editorial Pad.
- **Kepatuhan & Pengajuan Google AdSense:** lengkapi email kontak, nomor WhatsApp, serta `Publisher ID` (`ca-pub-...`) di **Editor Room → AdSense & Legal**, pastikan terdapat minimal 12–15 catatan *Published* (> 300 kata publik), dan pasang domain TLD sendiri (lihat detail lengkap pada [`doku.install.cloudflare-d1.md`](./doku.install.cloudflare-d1.md)).
- **Dokumentasi Teknis & Changelog:** lihat [`doku.md`](./doku.md).
