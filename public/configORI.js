/**
 * ============================================================================
 * Mind Log — File Konfigurasi Pusat (config.js)
 * ============================================================================
 * File ini mengontrol seluruh perilaku penyimpanan, identitas situs, palet warna,
 * paginasi beranda, pengaturan SEO, dan kelengkapan pengajuan Google AdSense.
 *
 * Pilihan `site.palette`:
 *   Karakter Umum:
 *   - "professional"      : Cobalt & Slate (Bersih, korporat, dokumentasi teknis)
 *   - "geeky"             : Terminal Emerald & Graphite (Nuansa terminal developer)
 *   - "macho"             : Charcoal & Burnt Rust (Tegas, industrial, kontras tinggi)
 *   - "feminist"          : Editorial Plum & Rosewood (Elegan, hangat, berkarakter)
 *   - "modern"            : Obsidian & Electric Indigo (Minimalis arsitektural)
 *   - "youthful"          : Sunlit Teal & Citrus (Segar, energik, ramah kreator muda)
 *   Edisi Sampul Album Iron Maiden:
 *   - "somewhere-in-time" : Somewhere in Time (1986)
 *   - "seventh-son"       : Seventh Son of a Seventh Son (1988)
 *   - "powerslave"        : Powerslave (1984)
 *   - "live-after-death"  : Live After Death (1985)
 *   - "the-trooper"       : The Trooper (1983)
 *   - "final-frontier"    : The Final Frontier (2010)
 *   - "dance-of-death"    : Dance of Death (2003)
 * ============================================================================
 */
window.DEVLOG_CONFIG = {
  // Pilih "github" (Mode A: Zero Database) atau "d1" (Mode B: Cloudflare D1 + Worker)
  storageMode: "d1",

  // Identitas Situs, Tema Palet, Paginasi & Pengaturan Auto-SEO
  site: {
    title: "Mind Log",
    description:
      "Catatan developer & ruang pikir terstruktur dengan partial client-side encryption (AES-GCM), penyimpanan ganda, dan Auto-SEO.",
    author: "Developer Owner",
    // Kosongkan ("") agar otomatis mendeteksi domain aktif (mis. https://username.github.io)
    baseUrl: "",
    // Bahasa situs: "id-ID" (Bahasa Indonesia - Default) atau "en-US" (English)
    language: "id-ID",
    palette: "professional",
    // Dasar latar bawaan palet: "light" (Dasar Putih/Terang) atau "dark" (Dasar Gelap)
    paletteMode: "light",
    // Gaya logo CSS header: "auto" | "modern-tech" | "terminal-badge" | "saas-gradient" | "editorial-minimalist"
    logoStyle: "auto",
    // Slogan/tagline opsional di bawah teks logo utama (kosongkan jika tidak dipakai)
    logoSlogan: "",
    // Tampilkan baris info kecil di atas judul utama beranda (true = tampil, false = sembunyikan)
    showHeroKicker: true,
    // Teks kustom baris info di atas judul beranda (kosongkan "" untuk teks otomatis)
    heroKicker: "",
    notesPerPage: 5,
    // Teks copyright footer (tahun otomatis selalu mengikuti tahun berjalan)
    footerCopyright: "Pak Proyek",
    // Nomor WhatsApp untuk tautan wa.me di footer (kosongkan jika tidak dipakai)
    footerWhatsapp: "+628986886061",
  },

  // Pengaturan Mode A — GitHub Repo Only (Zero Database)
  github: {
    owner: "",
    repo: "",
    branch: "main",
    notesPath: "content/notes",
    imagesPath: "content/images",
  },

  // Pengaturan Mode B — Opsional Cloudflare D1 + Worker
  d1: {
    workerUrl: "https://roy-wikan-web-id.mbaktutuk.workers.dev/",
  },

  // Pengaturan Keamanan Admin
  admin: {
    passwordHash: "",
  },

  // Pengaturan Kepatuhan & Pengajuan Google AdSense (dapat diedit via Editor Room)
  adsense: {
    // Contoh: "ca-pub-1234567890123456" (kosongkan jika belum terdaftar)
    publisherId: "",
    // Set true jika ingin menyuntikkan script verifikasi Auto Ads & meta google-adsense-account
    enableVerificationScript: false,
    // Menampilkan pemberitahuan cookie privasi yang ramah GDPR/AdSense
    enableCookieNotice: true,
    // Kosongkan ("") agar terisi otomatis dari domain atau edit sesuai email aktif Anda
    contactEmail: "",
    // Kosongkan ("") agar otomatis memakai site.footerWhatsapp (+628986886061)
    contactPhone: "",
    location: "Indonesia",
    legalEntityName: "",
    aboutBio:
      "Mind Log adalah publikasi catatan teknis, dokumentasi rekayasa perangkat lunak, serta arsip pengetahuan terbuka yang ditulis untuk membantu developer dan pembelajar teknologi memahami implementasi sistem secara praktis.",
    contactNote:
      "Kami terbuka untuk masukan teknis, koreksi artikel, pertanyaan hak cipta, maupun kerja sama publikasi melalui email resmi di bawah ini.",
    customPrivacyExtra: "",
    lastUpdated: "2026-12-08",
  },
};
