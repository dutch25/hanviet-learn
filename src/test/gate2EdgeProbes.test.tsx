import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  getLessonMaterials,
  HSK1_PDF_ASSETS,
  HSK1_VIDEO_ASSETS,
} from '../data/hsk1MaterialsManifest';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import { HSK1_VOCAB } from '../data/hsk1Vocab';
import {
  clearHeadVerificationCache,
  clearImportedMedia,
  importMediaFiles,
  inferImportTarget,
  resolveMediaSource,
  revokeMediaUrls,
} from '../utils/mediaStore';

const mockCapacitor = vi.hoisted(() => ({
  isNativePlatform: vi.fn(() => false),
  httpGet: vi.fn(),
  download: vi.fn(),
  setBundle: vi.fn(),
  notifyAppReady: vi.fn(),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: mockCapacitor.isNativePlatform,
  },
  CapacitorHttp: {
    get: mockCapacitor.httpGet,
  },
}));

vi.mock('@capgo/capacitor-updater', () => ({
  CapacitorUpdater: {
    download: mockCapacitor.download,
    set: mockCapacitor.setBundle,
    notifyAppReady: mockCapacitor.notifyAppReady,
  },
}));

function buildStoredZipFile(entries: Array<{ name: string; content: string }>, zipName = 'bundle.zip'): File {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const cdParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);

    const lh = new Uint8Array(30 + nameBytes.length);
    const lhView = new DataView(lh.buffer);
    lhView.setUint32(0, 0x04034b50, true);
    lhView.setUint16(4, 20, true);
    lhView.setUint16(8, 0, true); // stored
    lhView.setUint32(18, dataBytes.length, true);
    lhView.setUint32(22, dataBytes.length, true);
    lhView.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cdView = new DataView(cd.buffer);
    cdView.setUint32(0, 0x02014b50, true);
    cdView.setUint16(4, 20, true);
    cdView.setUint16(6, 20, true);
    cdView.setUint16(10, 0, true);
    cdView.setUint32(20, dataBytes.length, true);
    cdView.setUint32(24, dataBytes.length, true);
    cdView.setUint16(28, nameBytes.length, true);
    cdView.setUint32(42, offset, true);
    cd.set(nameBytes, 46);

    localParts.push(lh, dataBytes);
    cdParts.push(cd);
    offset += lh.length + dataBytes.length;
  }

  const cdSize = cdParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  eocdView.setUint32(0, 0x06054b50, true);
  eocdView.setUint16(8, entries.length, true);
  eocdView.setUint16(10, entries.length, true);
  eocdView.setUint32(12, cdSize, true);
  eocdView.setUint32(16, offset, true);

  const blobParts: BlobPart[] = [...localParts, ...cdParts, eocd].map(
    (u8) => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer,
  );
  return new File(blobParts, zipName, { type: 'application/zip' });
}

describe('Gate 2 Boundary, Edge-Case & Persistence Probes', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.location.hash = '';
    clearHeadVerificationCache();
    revokeMediaUrls();
    await clearImportedMedia();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        headers: new Headers({ 'content-type': 'audio/mpeg' }),
      })),
    );
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    clearHeadVerificationCache();
    revokeMediaUrls();
    await clearImportedMedia();
  });

  it('guards against 200 text/html SPA fallback in resolveMediaSource', async () => {
    const spaHtmlFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
    }));
    vi.stubGlobal('fetch', spaHtmlFetch);

    const lesson1 = getLessonMaterials(1)!;
    // Workbook Drive track is indexed in localMediaIndex.json, so HEAD is called;
    // 200 text/html must be rejected and fall back to remote-embed.
    const wbResolved = await resolveMediaSource(lesson1.workbookAudio[0]);
    expect(spaHtmlFetch).toHaveBeenCalled();
    expect(wbResolved.availability).toBe('remote-embed');
    expect(wbResolved.embedUrl).toBe(lesson1.workbookAudio[0].drivePreviewUrl);

    // PPTX audio track is indexed, so 200 text/html must fall back to tts-fallback.
    const pptxResolved = await resolveMediaSource(lesson1.pptxAudio[0]);
    expect(pptxResolved.availability).toBe('tts-fallback');
  });

  it('infers import targets accurately for edge-case filenames and dates', () => {
    expect(inferImportTarget('10-2.mp3', 'audio/mpeg')).toEqual({
      key: 'audio:sgk-10-2',
      category: 'audio',
      lessonNumber: 10,
    });

    expect(
      inferImportTarget(
        'HSK__1__15_.pptx',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      ),
    ).toEqual({
      key: 'pptx:15:HSK__1__15_.pptx',
      category: 'pptx',
      lessonNumber: 15,
    });

    expect(
      inferImportTarget('52e2ac6e-573b-43d7-9a32-85020aca896a.pdf', 'application/pdf'),
    ).toEqual({
      key: 'pdf:textbook-answers',
      category: 'pdf',
    });

    expect(
      inferImportTarget('c1d5b9c0-a940-4647-b39b-8a22d3ce4e17.pdf', 'application/pdf'),
    ).toEqual({
      key: 'pdf:workbook-scripts',
      category: 'pdf',
    });

    expect(
      inferImportTarget('d408eb6f-53ad-4605-aa64-d08f79ff3758.pdf', 'application/pdf'),
    ).toEqual({
      key: 'pdf:workbook-answers',
      category: 'pdf',
    });

    // Edge case: date prefix like 2026-05-17_听读练.mp3 must NOT match "26-05" as SGK track 26-05!
    const datedWorkbook = inferImportTarget('lesson-1/2026-05-17_听读练.mp3', 'audio/mpeg', 1);
    expect(datedWorkbook).toEqual({
      key: 'audio:vbt-1-tingdulian',
      category: 'audio',
      lessonNumber: 1,
    });
  });

  it('handles corrupt/non-ZIP .zip uploads safely and extracts valid STORED .zip bundles', async () => {
    // 1. Non-ZIP text disguised as .zip -> must not throw
    const nonZip = new File(['<html>not a zip</html>'], 'corrupt-text.zip', {
      type: 'application/zip',
    });
    const nonZipRecords = await importMediaFiles([nonZip], { defaultLessonNumber: 2 });
    expect(nonZipRecords).toHaveLength(1);
    expect(nonZipRecords[0].name).toBe('corrupt-text.zip');

    // 2. Corrupt ZIP with EOCD signature pointing out-of-bounds -> must not throw
    const fakeEocd = new Uint8Array(30);
    const view = new DataView(fakeEocd.buffer);
    view.setUint32(8, 0x06054b50, true);
    view.setUint16(18, 3, true); // 3 entries claimed
    view.setUint32(24, 999999, true); // invalid cdOffset
    const corruptHeaderZip = new File([fakeEocd], 'corrupt-header.zip', {
      type: 'application/zip',
    });
    const corruptHeaderRecords = await importMediaFiles([corruptHeaderZip], {
      defaultLessonNumber: 2,
    });
    expect(Array.isArray(corruptHeaderRecords)).toBe(true);

    // 3. Valid STORED ZIP bundle containing PDF + MP3
    const validZip = buildStoredZipFile([
      { name: 'folder/52e2ac6e-573b-43d7-9a32-85020aca896a.pdf', content: '%PDF-1.4 zip-ok' },
      { name: 'folder/10-2.mp3', content: 'ID3-mock-mp3' },
    ]);
    const extracted = await importMediaFiles([validZip], { defaultLessonNumber: 1 });
    expect(extracted.map((r) => r.key)).toEqual(
      expect.arrayContaining(['pdf:textbook-answers', 'audio:sgk-10-2']),
    );
    expect((await resolveMediaSource(HSK1_PDF_ASSETS[0])).availability).toBe('imported');
    expect((await resolveMediaSource(HSK1_VIDEO_ASSETS[0])).availability).toBe('auth-required');
  });

  it.each(['#/lesson/99', '#/lesson/0', '#/unknown'])(
    'recovers cleanly from invalid initial hash route %s to Lesson 1',
    async (badHash) => {
      window.location.hash = badHash;
      render(<App />);

      expect(
        await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
      ).toBeInTheDocument();
      expect(window.location.hash).toBe('#/lesson/1');

      // Simulate popstate back to invalid hash while mounted -> still renders safely
      window.location.hash = badHash;
      fireEvent(window, new PopStateEvent('popstate', { state: null }));
      expect(
        await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
      ).toBeInTheDocument();
    },
  );

  it('persists personal lessonNotes in localStorage across simulated page reload (unmount + remount)', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    await user.click(screen.getByTestId('resource-tab-grammar'));
    const noteInput = screen.getByTestId('lesson-note-input');
    await user.type(noteInput, 'Ghi chú ôn thi Bài 1');
    await user.click(screen.getByTestId('save-lesson-note-btn'));
    expect(await screen.findByText(/Đã lưu ✓/i)).toBeInTheDocument();

    await waitFor(() => {
      const raw = localStorage.getItem('hanngu_studio_progress_v1');
      expect(raw).toBeTruthy();
      const parsed = JSON.parse(raw!) as { lessonNotes?: Record<string, string> };
      expect(parsed.lessonNotes?.['lesson-1']).toBe('Ghi chú ôn thi Bài 1');
    });

    // Unmount and remount App to simulate full browser reload
    unmount();
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('resource-tab-grammar'));
    expect(screen.getByTestId('lesson-note-input')).toHaveValue('Ghi chú ôn thi Bài 1');
  });

  it('confirms zero missing or duplicate vocabIds across all 15 lessons and 330 HSK1 words', () => {
    const allIds = HSK1_LESSONS.flatMap((l) => l.vocabIds);
    expect(allIds).toHaveLength(330);
    expect(new Set(allIds).size).toBe(330);
    const hsk1Set = new Set(HSK1_VOCAB.map((v) => v.id));
    for (const id of allIds) {
      expect(hsk1Set.has(id)).toBe(true);
    }
  });
});
