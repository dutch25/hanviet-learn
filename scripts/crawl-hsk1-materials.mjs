#!/usr/bin/env node
/**
 * Crawl & sync New HSK 1 materials:
 *  - Mode A (default / --download): Crawls public Google Drive SBT folder
 *    (1jPzbQ9ojNTeTNQoy1CImvFBUIbt8liGA), writes src/data/driveSbtManifest.json,
 *    and with --download fetches all 34 MP3s into public/media/hsk1/workbook/lesson-{1..15}/.
 *  - Mode B (--cookie / --email + --password / env CTIBOOKS_COOKIE):
 *    Authenticates via Node CLI to giaotrinhnewhsk.vn / api.giaotrinhnewhsk.vn
 *    to download the 3 PDFs, 8 videos, and 15 flashcard sets into
 *    public/media/hsk1/ctibooks/ (without logging secrets).
 *  - Always refreshes src/data/localMediaIndex.json from files present in public/media/hsk1/.
 */

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DRIVE_FOLDER_ID = '1jPzbQ9ojNTeTNQoy1CImvFBUIbt8liGA';
const DRIVE_FOLDER_URL = `https://drive.google.com/drive/folders/${DRIVE_FOLDER_ID}`;
const DRIVE_MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'data', 'driveSbtManifest.json');
const LOCAL_MEDIA_INDEX_PATH = path.join(ROOT_DIR, 'src', 'data', 'localMediaIndex.json');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PUBLIC_MEDIA_DIR = path.join(PUBLIC_DIR, 'media', 'hsk1');
const WORKBOOK_OUT_DIR = path.join(PUBLIC_MEDIA_DIR, 'workbook');
const CTIBOOKS_OUT_DIR = path.join(PUBLIC_MEDIA_DIR, 'ctibooks');

const CTIBOOKS_WEB_ORIGIN = 'https://giaotrinhnewhsk.vn';
const CTIBOOKS_API_ORIGIN = 'https://api.giaotrinhnewhsk.vn';
const SGK_BOOK_ID = 'eff4bcdc-3ec9-4485-b6cc-05beab882960';
const VBT_BOOK_ID = '07980bb7-7317-4665-89f0-6f771265193c';

function parseArgs(argv) {
  const opts = {
    download: false,
    cookie: process.env.CTIBOOKS_COOKIE || '',
    email: process.env.CTIBOOKS_EMAIL || '',
    password: process.env.CTIBOOKS_PASSWORD || '',
    skipDrive: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--download') opts.download = true;
    else if (arg === '--no-download') opts.download = false;
    else if (arg === '--skip-drive') opts.skipDrive = true;
    else if (arg === '--cookie' && argv[i + 1]) opts.cookie = argv[++i];
    else if (arg.startsWith('--cookie=')) opts.cookie = arg.slice('--cookie='.length);
    else if (arg === '--email' && argv[i + 1]) opts.email = argv[++i];
    else if (arg.startsWith('--email=')) opts.email = arg.slice('--email='.length);
    else if (arg === '--password' && argv[i + 1]) opts.password = argv[++i];
    else if (arg.startsWith('--password=')) opts.password = arg.slice('--password='.length);
  }
  return opts;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchText(url) {
  if (process.platform === 'win32') {
    try {
      const { stdout } = await execFileAsync(
        'curl.exe',
        ['-sS', '-L', '--max-time', '30', url],
        { maxBuffer: 10 * 1024 * 1024, encoding: 'utf8' },
      );
      if (stdout && stdout.length > 0) return stdout;
    } catch {
      // Fall back to Node fetch
    }
  }
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return await res.text();
}

async function downloadFileVerified(url, destPath, { headers = {}, expectedKind = 'audio' } = {}) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      if (process.platform === 'win32') {
        const headerArgs = [];
        for (const [k, v] of Object.entries(headers)) {
          headerArgs.push('-H', `${k}: ${v}`);
        }
        const { stdout } = await execFileAsync(
          'curl.exe',
          [
            '-sS',
            '-L',
            '--max-time',
            '120',
            ...headerArgs,
            '-w',
            '\n%{http_code}\t%{content_type}\t%{size_download}',
            '-o',
            destPath,
            url,
          ],
          { encoding: 'utf8' },
        );
        const lines = stdout.trim().split('\n');
        const metaLine = lines[lines.length - 1] || '';
        const [codeStr, contentType = ''] = metaLine.split('\t');
        const statusCode = Number(codeStr);
        if (statusCode < 200 || statusCode >= 300) {
          throw new Error(`HTTP ${statusCode}`);
        }
        if (contentType.toLowerCase().includes('text/html') && expectedKind !== 'html') {
          throw new Error(`Unexpected HTML response (${contentType})`);
        }
      } else {
        const res = await fetch(url, { headers, redirect: 'follow' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html') && expectedKind !== 'html') {
          throw new Error(`Unexpected HTML response (${ct})`);
        }
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(destPath, buf);
      }

      const stat = fs.statSync(destPath);
      if (stat.size < 256) {
        throw new Error(`Downloaded file too small (${stat.size} bytes)`);
      }
      if (expectedKind !== 'html') {
        const fd = fs.openSync(destPath, 'r');
        const headBuf = Buffer.alloc(64);
        fs.readSync(fd, headBuf, 0, 64, 0);
        fs.closeSync(fd);
        const head = headBuf.toString('utf8').trimStart().toLowerCase();
        if (head.startsWith('<!doctype') || head.startsWith('<html')) {
          throw new Error('Downloaded payload is HTML instead of media binary');
        }
      }
      return stat.size;
    } catch (err) {
      if (fs.existsSync(destPath)) {
        try {
          fs.unlinkSync(destPath);
        } catch {
          // ignore cleanup error
        }
      }
      if (attempt === maxAttempts) throw err;
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  return 0;
}

function parseEmbeddedFolderHtml(html) {
  const entries = [];
  const entryRegex = /<div class="flip-entry" id="entry-([^"]+)"[\s\S]*?<a href="([^"]+)"[\s\S]*?<div class="flip-entry-title">([\s\S]*?)<\/div>/g;
  let match;
  while ((match = entryRegex.exec(html)) !== null) {
    const id = match[1].trim();
    const href = decodeHtmlEntities(match[2].trim());
    const title = decodeHtmlEntities(match[3].replace(/<[^>]+>/g, '').trim());
    const isFolder = href.includes('/drive/folders/');
    entries.push({ id, href, title, isFolder });
  }
  return entries;
}

function inferLessonNumber(folderStack, fileName) {
  for (let i = folderStack.length - 1; i >= 0; i -= 1) {
    const m = folderStack[i].match(/第\s*0?(\d{1,2})\s*课/);
    if (m) return Number(m[1]);
  }
  if (fileName.includes('模拟测试')) return 15;
  return 15;
}

function classifyWorkbookTrack(lessonNumber, originalName) {
  const lower = originalName.toLowerCase();
  if (originalName.includes('模拟测试')) {
    return {
      isMockTest: true,
      label: '模拟测试',
      title: 'Đề thi thử HSK 1 — Phần nghe hiểu (VBT)',
      fileBase: 'mock-test',
    };
  }
  if (originalName.includes('模拟测练')) {
    return {
      isMockTest: false,
      label: '模拟测练',
      title: `Bài ${lessonNumber} — Luyện đề mô phỏng (VBT)`,
      fileBase: 'monicelian',
    };
  }
  if (originalName.includes('听读练') || lower.includes('bài tập') || lower.includes('bai tap')) {
    return {
      isMockTest: false,
      label: '听读练',
      title: `Bài ${lessonNumber} — Nghe đọc luyện tập (VBT)`,
      fileBase: 'tingdulian',
    };
  }
  if (originalName.includes('语音') || lower.includes('luyện nghe') || lower.includes('luyen nghe')) {
    return {
      isMockTest: false,
      label: '语音',
      title: `Bài ${lessonNumber} — Luyện ngữ âm (VBT)`,
      fileBase: 'yuyin',
    };
  }
  return {
    isMockTest: false,
    label: 'Audio VBT',
    title: `Bài ${lessonNumber} — ${originalName}`,
    fileBase: 'track',
  };
}

async function crawlGoogleDriveSbt() {
  const collected = [];
  const visitedFolders = new Set();

  async function walk(folderId, folderStack) {
    if (visitedFolders.has(folderId)) return;
    visitedFolders.add(folderId);
    const url = `https://drive.google.com/embeddedfolderview?id=${folderId}#list`;
    const html = await fetchText(url);
    const entries = parseEmbeddedFolderHtml(html);

    for (const entry of entries) {
      if (entry.isFolder) {
        await walk(entry.id, [...folderStack, entry.title]);
      } else if (entry.title.toLowerCase().endsWith('.mp3')) {
        const lessonNumber = inferLessonNumber(folderStack, entry.title);
        const meta = classifyWorkbookTrack(lessonNumber, entry.title);
        collected.push({
          driveFileId: entry.id,
          lessonNumber,
          isMockTest: meta.isMockTest,
          folderName: folderStack[folderStack.length - 1] || 'Root',
          originalName: entry.title,
          label: meta.label,
          title: meta.title,
          fileBase: meta.fileBase,
        });
      }
    }
  }

  await walk(DRIVE_FOLDER_ID, []);

  // Sort deterministically by lessonNumber, non-mock before mock, label order
  const labelOrder = { '语音': 1, '听读练': 2, '模拟测练': 3, '模拟测试': 4 };
  collected.sort((a, b) => {
    if (a.lessonNumber !== b.lessonNumber) return a.lessonNumber - b.lessonNumber;
    if (Boolean(a.isMockTest) !== Boolean(b.isMockTest)) return a.isMockTest ? 1 : -1;
    const la = labelOrder[a.label] ?? 9;
    const lb = labelOrder[b.label] ?? 9;
    if (la !== lb) return la - lb;
    return a.originalName.localeCompare(b.originalName);
  });

  // Assign unique local paths and stable IDs
  const usedPaths = new Set();
  const tracks = collected.map((item) => {
    let candidate = `/media/hsk1/workbook/lesson-${item.lessonNumber}/${item.fileBase}.mp3`;
    if (usedPaths.has(candidate)) {
      candidate = `/media/hsk1/workbook/lesson-${item.lessonNumber}/${item.fileBase}-${item.driveFileId.slice(0, 6)}.mp3`;
    }
    usedPaths.add(candidate);

    return {
      id: `vbt-drive-${item.lessonNumber}-${item.fileBase}-${item.driveFileId.slice(0, 6)}`,
      driveFileId: item.driveFileId,
      lessonNumber: item.lessonNumber,
      ...(item.isMockTest ? { isMockTest: true } : {}),
      folderName: item.folderName,
      originalName: item.originalName,
      label: item.label,
      title: item.title,
      localPath: candidate,
      drivePreviewUrl: `https://drive.google.com/file/d/${item.driveFileId}/preview`,
      driveDownloadUrl: `https://drive.usercontent.google.com/download?id=${item.driveFileId}&export=download&confirm=t`,
    };
  });

  return tracks;
}

async function downloadDriveTracks(tracks) {
  let downloaded = 0;
  let skipped = 0;
  const concurrency = 4;
  let cursor = 0;

  async function worker() {
    while (cursor < tracks.length) {
      const idx = cursor++;
      const track = tracks[idx];
      const outPath = path.join(PUBLIC_DIR, track.localPath.replace(/^\//, ''));
      if (fs.existsSync(outPath) && fs.statSync(outPath).size > 4096) {
        track.sizeBytes = fs.statSync(outPath).size;
        skipped += 1;
        continue;
      }
      const bytes = await downloadFileVerified(track.driveDownloadUrl, outPath, {
        expectedKind: 'audio',
      });
      track.sizeBytes = bytes;
      downloaded += 1;
      console.log(`  [${idx + 1}/${tracks.length}] Downloaded ${track.localPath} (${(bytes / 1024).toFixed(1)} KB)`);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`Drive SBT download summary: ${downloaded} downloaded, ${skipped} already present.`);
}

async function resolveCtibooksCookie(opts) {
  if (opts.cookie) return opts.cookie.trim();
  if (!opts.email || !opts.password) return '';

  const res = await fetch(`${CTIBOOKS_WEB_ORIGIN}/api/auth/sign-in/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: opts.email, password: opts.password }),
  });
  if (!res.ok) {
    throw new Error(`CTIBooks login failed with HTTP ${res.status}`);
  }
  const setCookie = res.headers.getSetCookie?.() || [];
  if (setCookie.length === 0) {
    const single = res.headers.get('set-cookie');
    if (single) return single.split(';')[0];
  }
  return setCookie.map((c) => c.split(';')[0]).join('; ');
}

async function syncCtibooksProtected(cookieHeader) {
  const headers = {
    Cookie: cookieHeader,
    Accept: 'application/json',
    Origin: CTIBOOKS_WEB_ORIGIN,
    Referer: `${CTIBOOKS_WEB_ORIGIN}/`,
  };

  async function fetchJson(endpoint) {
    const res = await fetch(`${CTIBOOKS_API_ORIGIN}${endpoint}`, { headers });
    if (!res.ok) {
      throw new Error(`CTIBooks API ${endpoint} returned HTTP ${res.status}`);
    }
    return await res.json();
  }

  console.log('Querying CTIBooks API with provided session...');
  const [sgkBook, vbtBook] = await Promise.all([
    fetchJson(`/books/${SGK_BOOK_ID}`),
    fetchJson(`/books/${VBT_BOOK_ID}`),
  ]);

  const hlsCatalog = [];
  const collectHls = (bookId, tracks = []) => {
    for (const t of tracks) {
      hlsCatalog.push({
        bookId,
        id: t.id,
        label: t.label,
        durationSec: t.durationSec,
        playlistKey: t.playlistKey,
        aesKeyB64: Boolean(t.aesKeyB64),
        segmentCount: t.segmentCount,
      });
    }
  };
  collectHls(SGK_BOOK_ID, sgkBook.audio || sgkBook.audios || []);
  collectHls(VBT_BOOK_ID, vbtBook.audio || vbtBook.audios || []);

  fs.mkdirSync(CTIBOOKS_OUT_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(CTIBOOKS_OUT_DIR, 'hls-tracks-info.json'),
    JSON.stringify(
      {
        note: 'CTIBooks streams SGK/VBT audio via AES-128 HLS with PNG-obfuscated TS segments; PPTX-extracted 128 MP3s serve as clean local textbook fallback.',
        trackCount: hlsCatalog.length,
        tracks: hlsCatalog,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );

  // Download PDFs
  const pdfAssets = [
    ...(sgkBook.assets || []).filter((a) => a.type === 'PDF'),
    ...(vbtBook.assets || []).filter((a) => a.type === 'PDF'),
  ];
  for (const asset of pdfAssets) {
    const outPath = path.join(CTIBOOKS_OUT_DIR, 'pdfs', `${asset.id}.pdf`);
    const url = asset.downloadUrl || asset.url || `${CTIBOOKS_API_ORIGIN}/assets/${asset.id}/download`;
    try {
      const size = await downloadFileVerified(url, outPath, { headers: { Cookie: cookieHeader }, expectedKind: 'pdf' });
      console.log(`  Downloaded PDF ${asset.id}.pdf (${(size / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.warn(`  Could not download PDF ${asset.id}: ${err.message}`);
    }
  }

  // Download Videos
  const videos = sgkBook.videos || [];
  for (const video of videos) {
    const outPath = path.join(CTIBOOKS_OUT_DIR, 'videos', `${video.id}.mp4`);
    const url = video.videoUrl || video.url || `${CTIBOOKS_API_ORIGIN}/videos/${video.id}/stream`;
    try {
      const size = await downloadFileVerified(url, outPath, { headers: { Cookie: cookieHeader }, expectedKind: 'video' });
      console.log(`  Downloaded Video ${video.id}.mp4 (${(size / (1024 * 1024)).toFixed(2)} MB)`);
    } catch (err) {
      console.warn(`  Video ${video.id} (${video.label || video.title}) skipped: ${err.message}`);
    }
  }

  // Download Flashcards
  const flashcards = sgkBook.flashcards || [];
  for (const fc of flashcards) {
    const outPath = path.join(CTIBOOKS_OUT_DIR, 'flashcards', `${fc.id}.html`);
    const url = fc.url || `${CTIBOOKS_API_ORIGIN}/flashcards/${fc.id}`;
    try {
      const size = await downloadFileVerified(url, outPath, { headers: { Cookie: cookieHeader }, expectedKind: 'html' });
      console.log(`  Downloaded Flashcard ${fc.id}.html (${(size / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.warn(`  Flashcard ${fc.id} skipped: ${err.message}`);
    }
  }
}

export function rebuildLocalMediaIndex() {
  // Only index tracked slide WebP illustrations in committed localMediaIndex.json.
  // Gitignored runtime binaries (pptx-audio/, workbook/, ctibooks/) are scanned at Vite/Vitest config time.
  const syncedPaths = [];
  const slidesDir = path.join(PUBLIC_MEDIA_DIR, 'slides');
  function walkDisk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDisk(full);
      } else {
        const rel = '/' + path.relative(PUBLIC_DIR, full).split(path.sep).join('/');
        syncedPaths.push(rel);
      }
    }
  }
  walkDisk(slidesDir);
  syncedPaths.sort();
  fs.mkdirSync(path.dirname(LOCAL_MEDIA_INDEX_PATH), { recursive: true });
  fs.writeFileSync(
    LOCAL_MEDIA_INDEX_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        syncedPaths,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
  return syncedPaths;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!opts.skipDrive) {
    console.log(`Crawling Google Drive SBT HSK 1 folder (${DRIVE_FOLDER_ID})...`);
    const tracks = await crawlGoogleDriveSbt();
    console.log(`Discovered ${tracks.length} workbook MP3 tracks across Lessons 1–15.`);

    if (opts.download) {
      console.log(`Downloading ${tracks.length} MP3s to ${WORKBOOK_OUT_DIR}...`);
      await downloadDriveTracks(tracks);
    }

    const manifest = {
      generatedAt: new Date().toISOString(),
      folderId: DRIVE_FOLDER_ID,
      folderUrl: DRIVE_FOLDER_URL,
      totalFiles: tracks.length,
      tracks,
    };
    fs.mkdirSync(path.dirname(DRIVE_MANIFEST_PATH), { recursive: true });
    fs.writeFileSync(DRIVE_MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    console.log(`Wrote ${DRIVE_MANIFEST_PATH}`);
  }

  if (opts.cookie || (opts.email && opts.password)) {
    const cookieHeader = await resolveCtibooksCookie(opts);
    if (cookieHeader) {
      await syncCtibooksProtected(cookieHeader);
    }
  }

  const syncedPaths = rebuildLocalMediaIndex();
  console.log(`Updated ${LOCAL_MEDIA_INDEX_PATH} (${syncedPaths.length} local media files indexed).`);
}

main().catch((err) => {
  console.error('crawl-hsk1-materials failed:', err.message);
  process.exitCode = 1;
});
