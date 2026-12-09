import type { Note } from '../types/note';
import { encryptSecretText } from './crypto';
import { buildLockedBlockMarkup, calculateReadingTime, countLockedBlocks, extractPublicExcerpt } from './markdown';

export async function createInitialSeedNotes(): Promise<Note[]> {
  const demoSecretEnv = await encryptSecretText(
    `# Kredensial Staging (Demo Terenkripsi)
CLOUDFLARE_D1_DB_ID="a8f3b2c1-mindlog-4902"
GITHUB_DEPLOY_BRANCH="main"
WEBHOOK_SIGNING_SECRET="whsec_demo_9918273645_aman"

Catatan: Ini didekripsi langsung di memori browser Anda menggunakan Web Crypto AES-GCM 256-bit.`,
    'rahasia123'
  );

  const demoSecretArch = await encryptSecretText(
    `Checklist Audit Internal Sebelum Rilis Produksi:
1. Pastikan Fine-Grained PAT hanya diberi akses Contents: Read and Write pada 1 repo Mind Log.
2. Rotasi ADMIN_SECRET di Cloudflare Worker setiap 90 hari.
3. Simpan master password gembok di Password Manager (jangan sama dengan password login admin).`,
    'rahasia123'
  );

  const note1Body = `## Mengapa Arsitektur Zero-Database?

Banyak developer menunda menulis dokumentasi atau catatan teknis karena malas mengurus server, koneksi database, dan biaya *hosting* bulanan. **Mind Log** memecahkan masalah itu lewat dua jalur penyimpanan yang bisa dipilih lewat satu file \`config.js\`:

1. **Mode A — GitHub Repo Only:** Setiap catatan disimpan sebagai file Markdown dengan *YAML frontmatter* langsung ke repository GitHub Anda melalui GitHub Contents API. Cocok untuk **GitHub Pages** maupun **Cloudflare Pages**.
2. **Mode B — Cloudflare D1 + Worker:** Jika membutuhkan statistik kunjungan Googlebot/Bingbot secara *real-time* dan penyimpanan gambar WebP terpusat, Anda tinggal mengaktifkan \`worker.js\` dan \`schema.sql\`.

### Contoh Struktur Frontmatter

\`\`\`yaml
---
title: "Arsitektur Zero-Database Mind Log"
slug: "arsitektur-zero-database-mind-log"
tags: ["arsitektur", "github-pages", "cloudflare"]
status: "published"
---
\`\`\`

### Bagian Sensitif dengan Partial Encryption

Di bawah ini adalah contoh blok yang dikunci sebagian (*partial encryption*). Teks di atas tetap terindeks Googlebot, sementara blok di bawah hanya terbuka jika Anda memasukkan password demo: \`rahasia123\`.

${buildLockedBlockMarkup('demo-env', 'Environment Staging & Webhook Secret (Demo)', demoSecretEnv)}

Setelah dibuka, Anda dapat menyalin isinya dengan satu klik atau menguncinya kembali tanpa memuat ulang halaman.`;

  const note2Body = `## Bagaimana Cara Kerja Tombol Gembok?

Berbeda dengan enkripsi *full-page* yang membuat halaman tidak bisa dibaca mesin pencari, **Mind Log** memisahkan segmen publik dan segmen sensitif menggunakan penanda \`:::locked{...} ... :::\`.

### Spesifikasi Kriptografi

- **Key Derivation:** \`PBKDF2\` dengan hash \`SHA-256\`, **210.000 iterasi**, dan *random salt* 16 byte per blok.
- **Algoritma Enkripsi:** \`AES-GCM\` 256-bit dengan *Initialization Vector (IV)* acak 12 byte.
- **Zero Server Exposure:** Password dan hasil dekripsi hanya hidup sementara di memori JavaScript browser—tidak pernah dikirim ke GitHub, Cloudflare Worker, ataupun \`localStorage\`.

| Komponen | Nilai | Fungsi |
| :--- | :--- | :--- |
| Salt | 16 Byte Acak | Mencegah serangan *rainbow table* |
| IV | 12 Byte Acak | Menjamin ciphertext selalu unik |
| Tag Autentikasi | GCM 128-bit | Mendeteksi manipulasi data & password salah |

Coba buka blok checklist internal di bawah ini menggunakan password \`rahasia123\`:

${buildLockedBlockMarkup('demo-audit', 'Checklist Audit Keamanan Internal', demoSecretArch)}`;

  const note3Body = `## Agar Catatan Teknis Cepat Terindeks Google

Setiap kali Anda membuka catatan berstatus \`Published\`, mesin Auto-SEO di Mind Log melakukan langkah berikut secara otomatis:

- Memperbarui \`<title>\` dan \`<meta name="description">\` **hanya dari paragraf publik** (blok \`:::locked:::\` dibuang sebelum ringkasan dibuat).
- Menyuntikkan \`<script type="application/ld+json">\` berformat \`TechArticle\` agar Google Search memahami penulis, tanggal terbit, dan topik catatan.
- Menjaga tag \`<meta name="robots">\` bernilai \`index, follow\` untuk catatan publik dan \`noindex, nofollow\` untuk catatan \`Draft\` maupun halaman Editor Room.

### Menghasilkan Sitemap Terbaru

Buka menu **SEO & Sitemap** di bilah navigasi bawah atau di Editor Room untuk mengunduh \`sitemap.xml\` terbaru, atau menerbitkannya langsung ke repository GitHub Anda pada Mode A. Jika Anda memakai Mode B (Cloudflare D1), endpoint \`/sitemap.xml\` di Worker sudah otomatis dinamis!`;

  const note4Body = `## Menulis Lebih Cepat dari Chat WhatsApp & AI

Sering kali ide arsitektur muncul di grup WhatsApp atau saat berdiskusi dengan Gemini, ChatGPT, dan Grok. Menyalin teks mentah langsung ke editor Markdown biasanya berantakan karena format \`*tebal*\` di WhatsApp berbeda dengan \`**tebal**\` di Markdown.

### Apa yang Dilakukan Smart Paste?

- **Paste dari WhatsApp:** Menghapus *timestamp* chat forward seperti \`[14:20, 08/12/2026] Budi:\`, mengonversi \`*bold*\` menjadi \`**bold**\`, \`_italic_\` menjadi \`*italic*\`, \`~coret~\` menjadi \`~~coret~~\`, serta merapikan *bullet* \`•\` menjadi daftar \`-\`.
- **Paste dari AI (LLM):** Membersihkan karakter tak terlihat (\`zero-width space\`), menghapus label tombol \`Copy code\` yang ikut tersalin, menormalkan tabel Markdown, dan menutup blok kode \`\`\` yang terpotong.
- **Paste Gambar Langsung (\`Ctrl+V\`):** Tempel tangkapan layar dari clipboard langsung ke editor; gambar otomatis dikecilkan dan dikonversi ke **WebP** agar hemat ruang.`;

  const note5Body = `## Menyesuaikan Karakter Visual Mind Log

Setiap penulis memiliki selera estetika berbeda—mulai dari nuansa terminal klasik hingga tampilan studio modern. Di menu **Editor Room → Tampilan & Config**, Anda dapat mengganti nama situs dari **Mind Log** menjadi merek pribadi Anda sekaligus memilih dari **6 palet warna kurasi**:

- **Profesional (Cobalt & Slate):** Fokus dokumentasi teknik dan catatan kerja.
- **Geeky (Terminal Emerald):** Terinspirasi layar terminal Unix dan editor kode.
- **Macho (Carbon & Rust):** Industrial tegas dengan kontras arang dan tembaga.
- **Editorial Plum (Feminist):** Hangat, elegan, dan modern dengan aksen *rosewood-plum*.
- **Modern (Obsidian Indigo):** Minimalis arsitektural kontemporer.
- **Youthful (Sunlit Teal):** Segar dan energik untuk mahasiswa, kreator, serta *indie maker*.`;

  const note6Body = `## Mengatur Kompresi Gambar WebP & Batas D1

Saat menempel tangkapan layar langsung dengan \`Ctrl+V\` di Editor Mind Log, browser secara otomatis menjalankan HTML5 Canvas untuk mengecilkan resolusi maksimal lebar \`1440px\` dan mengonversi format ke \`image/webp\`.

### Mengapa Target < 450 KB?

1. **Mode A (GitHub Repo):** Menjaga ukuran repositori Git tetap ramping agar proses *clone* dan *build* di GitHub Actions / Cloudflare Pages tetap hitungan detik.
2. **Mode B (Cloudflare D1):** Menghindari batas ukuran baris SQLite D1 sehingga gambar Base64 tetap cepat disajikan via \`/api/images/:id\` dengan *header cache* \`max-age=31536000\`.`;

  const baseTime = new Date('2026-12-08T08:00:00.000Z').getTime();

  const rawList: Array<{
    slug: string;
    title: string;
    contentMd: string;
    tags: string[];
    offsetHours: number;
  }> = [
    {
      slug: 'arsitektur-zero-database-mind-log',
      title: 'Arsitektur Zero-Database: GitHub Repo vs Cloudflare D1',
      contentMd: note1Body,
      tags: ['arsitektur', 'github-pages', 'cloudflare-d1'],
      offsetHours: 0,
    },
    {
      slug: 'panduan-enkripsi-parsial-aes-gcm',
      title: 'Cara Kerja Partial Client-Side Encryption (PBKDF2 + AES-GCM)',
      contentMd: note2Body,
      tags: ['kriptografi', 'web-crypto', 'keamanan'],
      offsetHours: -18,
    },
    {
      slug: 'optimasi-seo-dan-jsonld-catatan-teknis',
      title: 'Auto-SEO, TechArticle JSON-LD, dan Sitemap untuk Googlebot',
      contentMd: note3Body,
      tags: ['seo', 'json-ld', 'googlebot'],
      offsetHours: -42,
    },
    {
      slug: 'workflow-smart-paste-whatsapp-dan-ai',
      title: 'Workflow Editorial: Smart Paste dari WhatsApp & LLM ke Markdown',
      contentMd: note4Body,
      tags: ['produktifitas', 'markdown', 'smart-paste'],
      offsetHours: -72,
    },
    {
      slug: 'kustomisasi-palet-warna-dan-identitas-mind-log',
      title: 'Kustomisasi Nama Situs & 6 Palet Warna dari Editor Room',
      contentMd: note5Body,
      tags: ['desain', 'tema', 'kustomisasi'],
      offsetHours: -96,
    },
    {
      slug: 'kompresi-gambar-webp-otomatis-di-browser',
      title: 'Optimasi Media: Kompresi Gambar WebP Otomatis di Sisi Klien',
      contentMd: note6Body,
      tags: ['media', 'webp', 'performa'],
      offsetHours: -120,
    },
  ];

  return rawList.map((item) => {
    const iso = new Date(baseTime + item.offsetHours * 3600 * 1000).toISOString();
    const lockedCount = countLockedBlocks(item.contentMd);
    return {
      id: item.slug,
      slug: item.slug,
      title: item.title,
      summary: extractPublicExcerpt(item.contentMd, 158),
      contentMd: item.contentMd,
      tags: item.tags,
      status: 'published',
      hasLockedBlocks: lockedCount > 0,
      lockedCount,
      author: 'Developer Owner',
      readingTimeMin: calculateReadingTime(item.contentMd),
      createdAt: iso,
      updatedAt: iso,
    };
  });
}
