import localMediaIndexJson from '../data/localMediaIndex.json';
import type {
  AudioTrackAsset,
  ImportedMediaCategory,
  ImportedMediaRecord,
  LocalMediaIndex,
  PdfAsset,
  ResolvedMediaSource,
  VideoAsset,
} from '../types/materials';

const DB_NAME = 'hanngu_media_store_v1';
const DB_VERSION = 1;
const STORE_NAME = 'media_files';

interface StoredEntry {
  record: ImportedMediaRecord;
  blob: Blob;
}

const memoryFallbackStore = new Map<string, StoredEntry>();
const objectUrlCache = new Map<string, string>();
const headVerificationCache = new Map<string, boolean>();

declare const __SYNCED_LOCAL_MEDIA_PATHS__: string[] | undefined;

const indexedPaths = new Set<string>([
  ...((localMediaIndexJson as LocalMediaIndex).syncedPaths ?? []).map((p) => normalizePublicPath(p)),
  ...(typeof __SYNCED_LOCAL_MEDIA_PATHS__ !== 'undefined'
    ? __SYNCED_LOCAL_MEDIA_PATHS__.map((p) => normalizePublicPath(p))
    : []),
]);

export type ResolvableMediaAsset = AudioTrackAsset | VideoAsset | PdfAsset;

function normalizePublicPath(p: string): string {
  return p.startsWith('/') ? p : `/${p}`;
}

function canUseIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!canUseIndexedDb()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
    } catch (err) {
      reject(err);
    }
  });
}

function revokeCachedUrl(key: string): void {
  const existing = objectUrlCache.get(key);
  if (existing && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    try {
      URL.revokeObjectURL(existing);
    } catch {
      // Ignore revoke failures in restricted runtimes
    }
  }
  objectUrlCache.delete(key);
}

function getOrCreateObjectUrl(key: string, blob: Blob): string {
  const existing = objectUrlCache.get(key);
  if (existing) return existing;

  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const url = URL.createObjectURL(blob);
    objectUrlCache.set(key, url);
    return url;
  }
  const fallback = `blob:memory/${encodeURIComponent(key)}`;
  objectUrlCache.set(key, fallback);
  return fallback;
}

export function revokeMediaUrls(): void {
  for (const key of Array.from(objectUrlCache.keys())) {
    revokeCachedUrl(key);
  }
}

export function clearHeadVerificationCache(): void {
  headVerificationCache.clear();
}

export function isLocalMediaIndexed(localPath?: string): boolean {
  if (!localPath) return false;
  return indexedPaths.has(normalizePublicPath(localPath));
}

export function getIndexedLocalMediaPaths(): string[] {
  return Array.from(indexedPaths);
}

export function getMediaAssetKey(asset: ResolvableMediaAsset): string {
  if ('scope' in asset) {
    return `pdf:${asset.scope}`;
  }
  if ('ctibooksVideoId' in asset) {
    return `video:${asset.ctibooksVideoId || asset.id}`;
  }
  return `audio:${asset.id}`;
}

export async function saveImportedMedia(
  key: string,
  fileOrBlob: Blob,
  meta: Omit<ImportedMediaRecord, 'key' | 'sizeBytes' | 'importedAt'> & {
    sizeBytes?: number;
    importedAt?: number;
  },
): Promise<ImportedMediaRecord> {
  const record: ImportedMediaRecord = {
    key,
    name: meta.name,
    mimeType: meta.mimeType || fileOrBlob.type || 'application/octet-stream',
    sizeBytes: meta.sizeBytes ?? fileOrBlob.size,
    lessonNumber: meta.lessonNumber,
    category: meta.category,
    importedAt: meta.importedAt ?? Date.now(),
  };

  revokeCachedUrl(key);

  if (!canUseIndexedDb()) {
    memoryFallbackStore.set(key, { record, blob: fileOrBlob });
    return record;
  }

  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ key, record, blob: fileOrBlob });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
    });
    db.close();
  } catch {
    memoryFallbackStore.set(key, { record, blob: fileOrBlob });
  }

  return record;
}

export async function getImportedMedia(key: string): Promise<StoredEntry | null> {
  if (!canUseIndexedDb()) {
    return memoryFallbackStore.get(key) ?? null;
  }

  try {
    const db = await openMediaDb();
    const entry = await new Promise<StoredEntry | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const res = req.result as { key: string; record: ImportedMediaRecord; blob: Blob } | undefined;
        resolve(res ? { record: res.record, blob: res.blob } : null);
      };
      req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
    });
    db.close();
    return entry ?? memoryFallbackStore.get(key) ?? null;
  } catch {
    return memoryFallbackStore.get(key) ?? null;
  }
}

export async function listImportedMedia(): Promise<ImportedMediaRecord[]> {
  if (!canUseIndexedDb()) {
    return Array.from(memoryFallbackStore.values())
      .map((e) => e.record)
      .sort((a, b) => b.importedAt - a.importedAt);
  }

  try {
    const db = await openMediaDb();
    const rows = await new Promise<ImportedMediaRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const results = (req.result as Array<{ record: ImportedMediaRecord }>) ?? [];
        resolve(results.map((r) => r.record));
      };
      req.onerror = () => reject(req.error ?? new Error('IndexedDB list failed'));
    });
    db.close();
    return rows.sort((a, b) => b.importedAt - a.importedAt);
  } catch {
    return Array.from(memoryFallbackStore.values())
      .map((e) => e.record)
      .sort((a, b) => b.importedAt - a.importedAt);
  }
}

export async function deleteImportedMedia(key: string): Promise<void> {
  revokeCachedUrl(key);
  memoryFallbackStore.delete(key);

  if (!canUseIndexedDb()) return;

  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
    });
    db.close();
  } catch {
    // Already removed from memory fallback
  }
}

export async function clearImportedMedia(): Promise<void> {
  revokeMediaUrls();
  memoryFallbackStore.clear();

  if (!canUseIndexedDb()) return;

  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB clear failed'));
    });
    db.close();
  } catch {
    // Already cleared in memory fallback
  }
}

const KNOWN_VIDEO_BY_LESSON: Record<number, string> = {
  1: '83fa02c6-1999-439e-a4b6-c124a1d527fa',
  2: '81c0bcb0-2ee0-4530-8ec9-ce2cbf37bef1',
  4: '98c2880f-0417-4c4f-8934-3aff1c6534a2',
  5: '17e58bdc-1ddb-4e77-a752-43d6fe4188be',
  7: '4f21f583-282a-4013-bc2a-252ff814f743',
  10: '4c7f27bf-7b2d-4eed-9f36-ccbf9cc5633b',
  13: '4e2cf893-bc49-4cb1-87f2-d7d197699ab8',
  15: '64df9dce-b993-4e7d-83ce-a82a096d8792',
};

function inferCategoryFromName(name: string, mimeType: string): ImportedMediaCategory {
  const lower = name.toLowerCase();
  if (lower.endsWith('.pdf') || mimeType === 'application/pdf') return 'pdf';
  if (lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov') || mimeType.startsWith('video/')) {
    return 'video';
  }
  if (lower.endsWith('.pptx')) return 'pptx';
  if (lower.includes('flashcard') || lower.endsWith('.html') || lower.endsWith('.json') || lower.endsWith('.csv')) {
    return 'flashcards';
  }
  return 'audio';
}

function inferLessonNumberFromName(name: string, defaultLessonNumber?: number): number | undefined {
  const sanitized = name.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b/g, ' ');
  const m =
    sanitized.match(/lesson[-_\s]*0?(\d{1,2})/i) ||
    sanitized.match(/bai[-_\s]*0?(\d{1,2})/i) ||
    sanitized.match(/第\s*0?(\d{1,2})\s*课/) ||
    sanitized.match(/(?:^|[^\d])(\d{1,2})-\d{1,2}\.mp3/i) ||
    sanitized.match(/HSK__1__(\d{1,2})_/i);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 15) return n;
  }
  return defaultLessonNumber;
}

export function inferImportTarget(
  fileName: string,
  mimeType: string,
  defaultLessonNumber?: number,
): { key: string; category: ImportedMediaCategory; lessonNumber?: number } {
  const lower = fileName.toLowerCase();
  const baseName = fileName.split(/[\\/]/).pop() || fileName;
  const category = inferCategoryFromName(baseName, mimeType);
  const lessonNumber = inferLessonNumberFromName(fileName, defaultLessonNumber);

  if (category === 'pdf') {
    if (lower.includes('52e2ac6e') || lower.includes('客观题') || lower.includes('sgk') || lower.includes('textbook')) {
      return { key: 'pdf:textbook-answers', category };
    }
    if (lower.includes('c1d5b9c0') || lower.includes('听力') || lower.includes('script')) {
      return { key: 'pdf:workbook-scripts', category };
    }
    if (lower.includes('d408eb6f') || lower.includes('习题答案') || lower.includes('vbt') || lower.includes('workbook')) {
      return { key: 'pdf:workbook-answers', category };
    }
    return { key: `pdf:custom:${baseName}`, category };
  }

  if (category === 'video') {
    const uuidMatch = baseName.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
    if (uuidMatch) {
      return { key: `video:${uuidMatch[1].toLowerCase()}`, category, lessonNumber };
    }
    if (lessonNumber && KNOWN_VIDEO_BY_LESSON[lessonNumber]) {
      return { key: `video:${KNOWN_VIDEO_BY_LESSON[lessonNumber]}`, category, lessonNumber };
    }
    return { key: `video:custom:${baseName}`, category, lessonNumber };
  }

  if (category === 'audio') {
    const sanitizedBase = baseName.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b/g, ' ');
    const trackMatch = sanitizedBase.match(/(?:^|[^0-9])(\d{1,2})-(\d{1,2})(?=[^0-9]|$)/);
    if (trackMatch) {
      const lNum = Number(trackMatch[1]);
      const tNum = Number(trackMatch[2]);
      if (lNum >= 1 && lNum <= 15 && tNum >= 1 && tNum <= 15) {
        return {
          key: `audio:sgk-${lNum}-${tNum}`,
          category,
          lessonNumber: lNum,
        };
      }
    }
    const pptxMediaMatch = baseName.match(/^(media\d+)\.mp3$/i);
    if (pptxMediaMatch && lessonNumber) {
      return {
        key: `audio:pptx-${lessonNumber}-${pptxMediaMatch[1].toLowerCase()}`,
        category,
        lessonNumber,
      };
    }
    if (lessonNumber) {
      if (baseName.includes('听读练') || lower.includes('tingdulian')) {
        return { key: `audio:vbt-${lessonNumber}-tingdulian`, category, lessonNumber };
      }
      if (baseName.includes('语音') || lower.includes('yuyin')) {
        return { key: `audio:vbt-${lessonNumber}-yuyin`, category, lessonNumber };
      }
      if (baseName.includes('模拟测练') || lower.includes('monicelian')) {
        return { key: `audio:vbt-${lessonNumber}-monicelian`, category, lessonNumber };
      }
    }
    if (baseName.includes('模拟测试') || lower.includes('mock-test')) {
      return { key: 'audio:vbt-15-mock-test', category, lessonNumber: 15 };
    }
    return { key: `audio:custom:${lessonNumber ?? 'all'}:${baseName}`, category, lessonNumber };
  }

  if (category === 'pptx') {
    return { key: `pptx:${lessonNumber ?? 'custom'}:${baseName}`, category, lessonNumber };
  }

  return { key: `flashcards:${lessonNumber ?? 'custom'}:${baseName}`, category, lessonNumber };
}

async function extractZipEntries(zipBlob: Blob): Promise<Array<{ name: string; blob: Blob }>> {
  const buffer = await zipBlob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  // Locate End of Central Directory (0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('Invalid ZIP archive');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);
  const results: Array<{ name: string; blob: Blob }> = [];
  const decoder = new TextDecoder('utf-8');

  for (let idx = 0; idx < totalEntries; idx += 1) {
    if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const compressionMethod = view.getUint16(cdOffset + 10, true);
    const compressedSize = view.getUint32(cdOffset + 20, true);
    const fileNameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);
    const nameBytes = bytes.subarray(cdOffset + 46, cdOffset + 46 + fileNameLen);
    const entryName = decoder.decode(nameBytes);
    cdOffset += 46 + fileNameLen + extraLen + commentLen;

    if (entryName.endsWith('/') || compressedSize === 0) continue;
    if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;

    const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressedSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      results.push({ name: entryName, blob: new Blob([compressedSlice]) });
    } else if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
      try {
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([compressedSlice]).stream().pipeThrough(ds);
        const decompressedBlob = await new Response(stream).blob();
        results.push({ name: entryName, blob: decompressedBlob });
      } catch {
        // Skip entries that fail decompression
      }
    }
  }

  return results;
}

export async function importMediaFiles(
  files: FileList | File[],
  options: { defaultLessonNumber?: number; explicitKey?: string } = {},
): Promise<ImportedMediaRecord[]> {
  const fileArray = Array.from(files);
  const imported: ImportedMediaRecord[] = [];

  for (const file of fileArray) {
    const relativeOrName = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    if (file.name.toLowerCase().endsWith('.zip') && !options.explicitKey) {
      try {
        const entries = await extractZipEntries(file);
        for (const entry of entries) {
          const target = inferImportTarget(entry.name, '', options.defaultLessonNumber);
          const rec = await saveImportedMedia(target.key, entry.blob, {
            name: entry.name.split('/').pop() || entry.name,
            mimeType: entry.blob.type || 'application/octet-stream',
            category: target.category,
            lessonNumber: target.lessonNumber,
          });
          imported.push(rec);
        }
        continue;
      } catch {
        // Fall through to save as-is if ZIP parsing fails
      }
    }

    const target = options.explicitKey
      ? {
          key: options.explicitKey,
          category: inferCategoryFromName(file.name, file.type),
          lessonNumber: inferLessonNumberFromName(relativeOrName, options.defaultLessonNumber),
        }
      : inferImportTarget(relativeOrName, file.type, options.defaultLessonNumber);

    const rec = await saveImportedMedia(target.key, file, {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      category: target.category,
      lessonNumber: target.lessonNumber,
    });
    imported.push(rec);
  }

  return imported;
}

async function verifyLocalPathExists(localPath: string): Promise<boolean> {
  const normalized = normalizePublicPath(localPath);
  if (!indexedPaths.has(normalized)) {
    return false;
  }

  const cached = headVerificationCache.get(normalized);
  if (cached !== undefined) return cached;

  if (typeof fetch !== 'function') {
    headVerificationCache.set(normalized, true);
    return true;
  }

  try {
    const origin =
      typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
        ? window.location.origin
        : '';
    if (!origin) {
      return false;
    }
    const res = await fetch(`${origin}${normalized}`, { method: 'HEAD' });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isSpaHtmlFallback = contentType.includes('text/html');
    const valid = res.ok && !isSpaHtmlFallback;
    headVerificationCache.set(normalized, valid);
    return valid;
  } catch {
    return false;
  }
}

function getCandidateImportKeys(asset: ResolvableMediaAsset): string[] {
  const keys = [getMediaAssetKey(asset)];
  if ('source' in asset) {
    if (asset.source === 'workbook-vbt') {
      if (asset.label === '听读练') keys.push(`audio:vbt-${asset.lessonNumber}-tingdulian`);
      else if (asset.label === '语音') keys.push(`audio:vbt-${asset.lessonNumber}-yuyin`);
      else if (asset.label === '模拟测练') keys.push(`audio:vbt-${asset.lessonNumber}-monicelian`);
      else if (asset.label === '模拟测试') keys.push('audio:vbt-15-mock-test');
    } else if (asset.source === 'textbook-sgk') {
      keys.push(`audio:sgk-${asset.label}`);
    } else if (asset.source === 'pptx-embedded') {
      const m = asset.localPath.match(/(media\d+)\.mp3$/i);
      if (m) keys.push(`audio:pptx-${asset.lessonNumber}-${m[1].toLowerCase()}`);
    }
  }
  return Array.from(new Set(keys));
}

export async function resolveMediaSource(asset: ResolvableMediaAsset): Promise<ResolvedMediaSource> {
  // 1. Check user-imported media in IndexedDB (or in-memory Map fallback)
  for (const key of getCandidateImportKeys(asset)) {
    const imported = await getImportedMedia(key);
    if (imported) {
      const objectUrl = getOrCreateObjectUrl(key, imported.blob);
      return {
        availability: 'imported',
        url: objectUrl,
        statusLabel: `Đã nhập cục bộ (${imported.record.name})`,
        record: imported.record,
      };
    }
  }

  // 2. Check same-origin local file (guarded by localMediaIndex.json + HEAD non-HTML check)
  const localCandidates: string[] = [asset.localPath];
  if ('pptxAudioPath' in asset && asset.pptxAudioPath) {
    localCandidates.push(asset.pptxAudioPath);
  }

  for (const candidate of localCandidates) {
    if (candidate && (await verifyLocalPathExists(candidate))) {
      return {
        availability: 'local',
        url: normalizePublicPath(candidate),
        statusLabel: 'Sẵn sàng phát ngoại tuyến (cục bộ)',
      };
    }
  }

  // 3. Public Google Drive iframe embed fallback (no cross-origin <audio> CORP failure)
  if ('drivePreviewUrl' in asset && asset.drivePreviewUrl) {
    return {
      availability: 'remote-embed',
      embedUrl: asset.drivePreviewUrl,
      statusLabel: 'Phát trực tuyến qua Google Drive',
    };
  }

  // 4. Web Speech TTS fallback for audio tracks with Chinese text
  if ('fallbackText' in asset && asset.fallbackText) {
    return {
      availability: 'tts-fallback',
      fallbackText: asset.fallbackText,
      statusLabel: 'Chưa có file MP3 gốc — đang phát giọng đọc AI tích hợp',
    };
  }

  // 5. Protected CTIBooks item awaiting local import or CLI sync
  return {
    availability: 'auth-required',
    statusLabel: 'Cần tệp cục bộ hoặc phiên đăng nhập CTIBooks',
  };
}
