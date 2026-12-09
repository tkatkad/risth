import type {
  CompressedImageResult,
  DevLogConfig,
  Note,
  VaultStats,
} from '../../types/note';
import {
  countLockedBlocks,
  parseMarkdownWithFrontmatter,
  serializeNoteToMarkdown,
} from '../markdown';
import { createInitialSeedNotes } from '../seedNotes';
import { generateRobotsTxt, generateSitemapXml } from '../seo';

const LOCAL_NOTES_KEY = 'mindlog_local_notes_v2';
const LOCAL_IMAGES_KEY = 'devlog_local_images_v1';
const LOCAL_STATS_KEY = 'devlog_local_stats_v1';

// Helper Base64 UTF-8 aman untuk GitHub Contents API
function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToUtf8(b64: string): string {
  const clean = b64.replace(/\s/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function normalizeNote(note: Note): Note {
  const lockedCount = countLockedBlocks(note.contentMd);
  return {
    ...note,
    hasLockedBlocks: lockedCount > 0,
    lockedCount,
  };
}

function detectBotFromUa(ua: string): { isBot: boolean; botName: string | null } {
  const lower = ua.toLowerCase();
  const bots: Array<[RegExp, string]> = [
    [/googlebot|adsbot-google|apis-google/, 'Googlebot'],
    [/bingbot|msnbot/, 'Bingbot'],
    [/yandexbot/, 'YandexBot'],
    [/duckduckbot/, 'DuckDuckBot'],
    [/baiduspider/, 'Baiduspider'],
    [/gptbot|chatgpt-user|oai-searchbot/, 'GPTBot'],
    [/claudebot|anthropic/, 'ClaudeBot'],
    [/ahrefsbot/, 'AhrefsBot'],
    [/semrushbot/, 'SemrushBot'],
    [/facebookexternalhit|twitterbot|whatsapp|telegrambot|slackbot/, 'SocialPreviewBot'],
    [/bot|crawl|spider|slurp/, 'CrawlerLainnya'],
  ];

  for (const [pattern, name] of bots) {
    if (pattern.test(lower)) {
      return { isBot: true, botName: name };
    }
  }
  return { isBot: false, botName: null };
}

export class StorageAdapter {
  private config: DevLogConfig;
  private githubToken?: string;
  private d1Token?: string;

  constructor(config: DevLogConfig, tokens?: { githubToken?: string; d1Token?: string }) {
    this.config = config;
    this.githubToken = tokens?.githubToken;
    this.d1Token = tokens?.d1Token;
  }

  private get isGitHubConfigured(): boolean {
    return (
      this.config.storageMode === 'github' &&
      Boolean(this.config.github.owner.trim() && this.config.github.repo.trim())
    );
  }

  private get isD1Configured(): boolean {
    return this.config.storageMode === 'd1' && Boolean(this.config.d1.workerUrl.trim());
  }

  public getActiveBackendLabel(): string {
    if (this.isD1Configured) return 'Cloudflare D1 + Worker (Mode B)';
    if (this.isGitHubConfigured) return 'GitHub Repository (Mode A)';
    return 'Penyimpanan Browser Lokal (Pratinjau)';
  }

  // ---------------------------------------------------------------------------
  // LIST NOTES
  // ---------------------------------------------------------------------------
  async listNotes(includeDrafts = false): Promise<Note[]> {
    if (this.isD1Configured) {
      try {
        return await this.listNotesFromD1(includeDrafts);
      } catch (err) {
        console.warn('Gagal mengambil catatan dari Cloudflare D1, beralih ke cache lokal:', err);
      }
    }
    if (this.isGitHubConfigured) {
      try {
        const notes = await this.listNotesFromGitHub();
        if (notes.length > 0) {
          return includeDrafts ? notes : notes.filter((n) => n.status === 'published');
        }
      } catch (err) {
        console.warn('Gagal mengambil catatan dari GitHub, beralih ke cache lokal:', err);
      }
    }
    const local = await this.listLocalNotes();
    return includeDrafts ? local : local.filter((n) => n.status === 'published');
  }

  // ---------------------------------------------------------------------------
  // GET SINGLE NOTE
  // ---------------------------------------------------------------------------
  async getNoteBySlug(slug: string, includeDrafts = false): Promise<Note | null> {
    if (this.isD1Configured) {
      try {
        const headers: Record<string, string> = {};
        if (includeDrafts && this.d1Token) {
          headers['Authorization'] = `Bearer ${this.d1Token}`;
        }
        const res = await fetch(
          `${this.config.d1.workerUrl}/api/notes/${encodeURIComponent(slug)}`,
          { headers }
        );
        if (res.status === 404) return null;
        if (!res.ok) throw new Error('Gagal memuat catatan dari Cloudflare D1.');
        const data = (await res.json()) as { note: Note };
        return normalizeNote(data.note);
      } catch (err) {
        console.warn('Gagal memuat detail catatan dari Cloudflare D1, beralih ke cache lokal:', err);
      }
    }

    const all = await this.listNotes(includeDrafts);
    return all.find((n) => n.slug === slug) ?? null;
  }

  // ---------------------------------------------------------------------------
  // SAVE (CREATE / UPDATE) NOTE
  // ---------------------------------------------------------------------------
  async saveNote(note: Note): Promise<Note> {
    const clean = normalizeNote({
      ...note,
      updatedAt: new Date().toISOString(),
    });

    if (this.isD1Configured) {
      if (!this.d1Token) {
        throw new Error('Token Admin Worker diperlukan untuk menyimpan ke Cloudflare D1.');
      }
      const res = await fetch(`${this.config.d1.workerUrl}/api/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.d1Token}`,
        },
        body: JSON.stringify(clean),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Gagal menyimpan catatan ke Cloudflare D1.');
      }
      const data = (await res.json()) as { note: Note };
      return normalizeNote(data.note);
    }

    if (this.isGitHubConfigured && this.githubToken) {
      const saved = await this.saveNoteToGitHub(clean);
      // Simpan juga salinan lokal untuk respon instan
      await this.saveLocalNote(saved);
      return saved;
    }

    return this.saveLocalNote(clean);
  }

  // ---------------------------------------------------------------------------
  // DELETE NOTE
  // ---------------------------------------------------------------------------
  async deleteNote(slug: string): Promise<void> {
    if (this.isD1Configured) {
      if (!this.d1Token) {
        throw new Error('Token Admin Worker diperlukan untuk menghapus catatan di D1.');
      }
      const res = await fetch(
        `${this.config.d1.workerUrl}/api/notes/${encodeURIComponent(slug)}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${this.d1Token}`,
          },
        }
      );
      if (!res.ok) throw new Error('Gagal menghapus catatan dari Cloudflare D1.');
      return;
    }

    if (this.isGitHubConfigured && this.githubToken) {
      await this.deleteNoteFromGitHub(slug);
    }
    await this.deleteLocalNote(slug);
  }

  // ---------------------------------------------------------------------------
  // UPLOAD IMAGE (WebP Compressed)
  // ---------------------------------------------------------------------------
  async uploadImage(img: CompressedImageResult): Promise<string> {
    if (this.isD1Configured) {
      if (!this.d1Token) {
        throw new Error('Login Admin Worker diperlukan untuk mengunggah gambar ke D1.');
      }
      const res = await fetch(`${this.config.d1.workerUrl}/api/images`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.d1Token}`,
        },
        body: JSON.stringify({
          filename: img.filename,
          mimeType: img.mimeType,
          base64Data: img.base64,
          sizeBytes: img.sizeBytes,
        }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Gagal mengunggah gambar ke Cloudflare D1.');
      }
      const data = (await res.json()) as { url: string };
      return data.url.startsWith('http') ? data.url : `${this.config.d1.workerUrl}${data.url}`;
    }

    if (this.isGitHubConfigured && this.githubToken) {
      return this.uploadImageToGitHub(img);
    }

    // Fallback lokal: simpan Data URL WebP ke localStorage (hanya untuk preview lokal)
    try {
      const raw = localStorage.getItem(LOCAL_IMAGES_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      map[img.filename] = img.dataUrl;
      localStorage.setItem(LOCAL_IMAGES_KEY, JSON.stringify(map));
    } catch {
      // Abaikan jika kuota localStorage penuh; tetap kembalikan dataUrl
    }
    return img.dataUrl;
  }

  // ---------------------------------------------------------------------------
  // PUBLISH SITEMAP, ROBOTS & ADS.TXT TO GITHUB (Mode A)
  // ---------------------------------------------------------------------------
  async syncSeoFilesToGitHub(notes: Note[]): Promise<void> {
    if (!this.isGitHubConfigured || !this.githubToken) {
      throw new Error('Konfigurasi GitHub & Token diperlukan untuk sinkronisasi file SEO ke repo.');
    }
    const baseUrl = this.config.site.baseUrl || window.location.origin;
    const sitemapXml = generateSitemapXml(notes, baseUrl);
    const robotsTxt = generateRobotsTxt(baseUrl);

    await this.putGitHubFile('public/sitemap.xml', sitemapXml, 'chore(seo): perbarui sitemap.xml otomatis');
    await this.putGitHubFile('public/robots.txt', robotsTxt, 'chore(seo): perbarui robots.txt otomatis');
  }

  async syncAdsTxtToGitHub(adsTxtContent: string): Promise<void> {
    if (!this.isGitHubConfigured || !this.githubToken) {
      throw new Error('Konfigurasi GitHub & Token diperlukan untuk commit public/ads.txt ke repo.');
    }
    await this.putGitHubFile('public/ads.txt', adsTxtContent, 'chore(adsense): perbarui public/ads.txt');
  }

  // ---------------------------------------------------------------------------
  // STATS & BOT CRAWLER TRACKING
  // ---------------------------------------------------------------------------
  async trackView(slug: string): Promise<void> {
    if (!slug) return;
    if (this.isD1Configured) {
      try {
        await fetch(`${this.config.d1.workerUrl}/api/track`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug, referer: document.referrer || '' }),
        });
      } catch {
        // Jangan ganggu pembaca jika tracking gagal
      }
      return;
    }

    // Fallback ringan di browser lokal
    try {
      const ua = navigator.userAgent || '';
      const { isBot, botName } = detectBotFromUa(ua);
      const raw = localStorage.getItem(LOCAL_STATS_KEY);
      const logs: Array<{
        slug: string;
        viewerType: 'human' | 'bot';
        botName: string | null;
        viewedAt: string;
      }> = raw ? JSON.parse(raw) : [];

      logs.unshift({
        slug,
        viewerType: isBot ? 'bot' : 'human',
        botName,
        viewedAt: new Date().toISOString(),
      });
      localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(logs.slice(0, 300)));
    } catch {
      // ignore
    }
  }

  async getStats(notes: Note[]): Promise<VaultStats> {
    if (this.isD1Configured && this.d1Token) {
      const res = await fetch(`${this.config.d1.workerUrl}/api/stats`, {
        headers: {
          Authorization: `Bearer ${this.d1Token}`,
        },
      });
      if (res.ok) {
        return (await res.json()) as VaultStats;
      }
    }

    // Fallback stats lokal (Mode A / Preview)
    const raw = localStorage.getItem(LOCAL_STATS_KEY);
    const logs: Array<{
      slug: string;
      viewerType: 'human' | 'bot';
      botName: string | null;
      viewedAt: string;
    }> = raw ? JSON.parse(raw) : [];

    const titleMap = new Map(notes.map((n) => [n.slug, n.title]));
    const crawlerMap = new Map<string, { count: number; lastSeen: string }>();
    const noteMap = new Map<string, { views: number; botViews: number; humanViews: number }>();

    let humanViews = 0;
    let botViews = 0;

    for (const log of logs) {
      if (log.viewerType === 'bot') {
        botViews++;
        const bName = log.botName || 'CrawlerLainnya';
        const prev = crawlerMap.get(bName);
        crawlerMap.set(bName, {
          count: (prev?.count || 0) + 1,
          lastSeen: prev?.lastSeen && prev.lastSeen > log.viewedAt ? prev.lastSeen : log.viewedAt,
        });
      } else {
        humanViews++;
      }

      const nStat = noteMap.get(log.slug) || { views: 0, botViews: 0, humanViews: 0 };
      nStat.views++;
      if (log.viewerType === 'bot') nStat.botViews++;
      else nStat.humanViews++;
      noteMap.set(log.slug, nStat);
    }

    return {
      source: 'local-session',
      totalViews: logs.length,
      humanViews,
      botViews,
      crawlers: Array.from(crawlerMap.entries())
        .map(([botName, v]) => ({ botName, ...v }))
        .sort((a, b) => b.count - a.count),
      topNotes: Array.from(noteMap.entries())
        .map(([slug, v]) => ({
          slug,
          title: titleMap.get(slug) || slug,
          ...v,
        }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 8),
      recentLogs: logs.slice(0, 20),
    };
  }

  // ---------------------------------------------------------------------------
  // PRIVATE: LOCAL STORAGE IMPLEMENTATION
  // ---------------------------------------------------------------------------
  private async listLocalNotes(): Promise<Note[]> {
    const raw = localStorage.getItem(LOCAL_NOTES_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Note[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .map(normalizeNote)
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        }
      } catch {
        // reset to seed if corrupted
      }
    }

    const seed = await createInitialSeedNotes();
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(seed));
    return seed;
  }

  private async saveLocalNote(note: Note): Promise<Note> {
    const existing = await this.listLocalNotes();
    const idx = existing.findIndex((n) => n.slug === note.slug || n.id === note.id);
    if (idx >= 0) {
      existing[idx] = note;
    } else {
      existing.unshift(note);
    }
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(existing));
    return note;
  }

  private async deleteLocalNote(slug: string): Promise<void> {
    const existing = await this.listLocalNotes();
    const next = existing.filter((n) => n.slug !== slug);
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(next));
  }

  // ---------------------------------------------------------------------------
  // PRIVATE: GITHUB CONTENTS API IMPLEMENTATION (MODE A)
  // ---------------------------------------------------------------------------
  private getGitHubHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
    };
    if (this.githubToken) {
      headers['Authorization'] = `Bearer ${this.githubToken}`;
    }
    return headers;
  }

  private async listNotesFromGitHub(): Promise<Note[]> {
    const { owner, repo, branch, notesPath } = this.config.github;
    const cleanPath = notesPath.replace(/^\/+|\/+$/g, '');
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/contents/${cleanPath}?ref=${encodeURIComponent(branch || 'main')}`;

    const res = await fetch(url, { headers: this.getGitHubHeaders() });
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`GitHub API Error (${res.status})`);

    const items = (await res.json()) as Array<{
      name: string;
      path: string;
      sha: string;
      type: string;
      download_url?: string;
    }>;

    const mdFiles = items.filter((item) => item.type === 'file' && item.name.endsWith('.md'));

    const loaded = await Promise.all(
      mdFiles.map(async (file) => {
        const fileRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
            repo
          )}/contents/${file.path}?ref=${encodeURIComponent(branch || 'main')}`,
          { headers: this.getGitHubHeaders() }
        );
        if (!fileRes.ok) return null;
        const json = (await fileRes.json()) as { content: string; sha: string };
        const rawText = base64ToUtf8(json.content);
        const slugFallback = file.name.replace(/\.md$/, '');
        const parsed = parseMarkdownWithFrontmatter(rawText, slugFallback);
        parsed.sha = json.sha;
        return normalizeNote(parsed);
      })
    );

    return loaded
      .filter((n): n is Note => Boolean(n))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  private async putGitHubFile(
    repoPath: string,
    rawContentOrBase64: string,
    message: string,
    isAlreadyBase64 = false
  ): Promise<string> {
    const { owner, repo, branch } = this.config.github;
    const cleanPath = repoPath.replace(/^\/+/, '');
    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/contents/${cleanPath}`;

    // Cek apakah file sudah ada untuk mendapatkan SHA terbaru
    let sha: string | undefined;
    const checkRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch || 'main')}`, {
      headers: this.getGitHubHeaders(),
    });
    if (checkRes.ok) {
      const existing = (await checkRes.json()) as { sha?: string };
      sha = existing.sha;
    }

    const res = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        ...this.getGitHubHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        content: isAlreadyBase64 ? rawContentOrBase64 : utf8ToBase64(rawContentOrBase64),
        branch: branch || 'main',
        ...(sha ? { sha } : {}),
      }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(err.message || `Gagal menulis file ${cleanPath} ke GitHub.`);
    }

    const result = (await res.json()) as { content?: { sha?: string } };
    return result.content?.sha || '';
  }

  private async saveNoteToGitHub(note: Note): Promise<Note> {
    const notesPath = this.config.github.notesPath.replace(/^\/+|\/+$/g, '');
    const filePath = `${notesPath}/${note.slug}.md`;
    const mdContent = serializeNoteToMarkdown(note);
    const newSha = await this.putGitHubFile(
      filePath,
      mdContent,
      `docs(note): simpan "${note.title}"`
    );
    return { ...note, sha: newSha };
  }

  private async deleteNoteFromGitHub(slug: string): Promise<void> {
    const { owner, repo, branch, notesPath } = this.config.github;
    const cleanPath = `${notesPath.replace(/^\/+|\/+$/g, '')}/${slug}.md`;
    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/contents/${cleanPath}`;

    const checkRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch || 'main')}`, {
      headers: this.getGitHubHeaders(),
    });
    if (!checkRes.ok) return;
    const existing = (await checkRes.json()) as { sha: string };

    const res = await fetch(apiUrl, {
      method: 'DELETE',
      headers: {
        ...this.getGitHubHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `docs(note): hapus "${slug}"`,
        sha: existing.sha,
        branch: branch || 'main',
      }),
    });

    if (!res.ok) {
      throw new Error('Gagal menghapus file catatan dari repository GitHub.');
    }
  }

  private async uploadImageToGitHub(img: CompressedImageResult): Promise<string> {
    const { owner, repo, branch, imagesPath } = this.config.github;
    const cleanDir = imagesPath.replace(/^\/+|\/+$/g, '');
    const filePath = `${cleanDir}/${img.filename}`;
    await this.putGitHubFile(
      filePath,
      img.base64,
      `chore(media): unggah gambar ${img.filename}`,
      true
    );
    return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/${encodeURIComponent(branch || 'main')}/${filePath}`;
  }

  // ---------------------------------------------------------------------------
  // PRIVATE: CLOUDFLARE D1 IMPLEMENTATION (MODE B)
  // ---------------------------------------------------------------------------
  private async listNotesFromD1(includeDrafts: boolean): Promise<Note[]> {
    const headers: Record<string, string> = {};
    if (includeDrafts && this.d1Token) {
      headers['Authorization'] = `Bearer ${this.d1Token}`;
    }
    const qs = includeDrafts ? '?includeDrafts=1' : '';
    const res = await fetch(`${this.config.d1.workerUrl}/api/notes${qs}`, { headers });
    if (!res.ok) throw new Error('Gagal mengambil catatan dari Cloudflare D1.');
    const data = (await res.json()) as { notes: Note[] };
    return (data.notes || []).map(normalizeNote);
  }
}

export async function verifyGitHubToken(token: string): Promise<{ login: string; name?: string }> {
  const res = await fetch('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.trim()}`,
    },
  });
  if (!res.ok) {
    throw new Error('GitHub Personal Access Token tidak valid atau kedaluwarsa.');
  }
  return (await res.json()) as { login: string; name?: string };
}

export async function verifyD1Secret(workerUrl: string, token: string): Promise<boolean> {
  const cleanUrl = workerUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/api/auth/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token.trim()}`,
    },
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.status === 429) {
      throw new Error(
        errBody.error || 'Terlalu banyak percobaan login gagal. Akses diblokir sementara oleh server.'
      );
    }
    throw new Error(errBody.error || 'Token Editor Room Worker ditolak oleh server Cloudflare.');
  }
  return true;
}
