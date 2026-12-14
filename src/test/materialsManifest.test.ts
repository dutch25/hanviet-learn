import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import driveSbtManifest from '../data/driveSbtManifest.json';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import {
  getLessonMaterials,
  HSK1_FLASHCARD_SETS,
  HSK1_MATERIALS_MANIFEST,
  HSK1_PDF_ASSETS,
  HSK1_TOTAL_STATS,
  HSK1_VIDEO_ASSETS,
} from '../data/hsk1MaterialsManifest';
import { HSK1_VOCAB } from '../data/hsk1Vocab';
import type { AudioTrackAsset } from '../types/materials';
import {
  clearHeadVerificationCache,
  clearImportedMedia,
  deleteImportedMedia,
  getIndexedLocalMediaPaths,
  importMediaFiles,
  isLocalMediaIndexed,
  listImportedMedia,
  resolveMediaSource,
  revokeMediaUrls,
  saveImportedMedia,
} from '../utils/mediaStore';

const EXPECTED_HSK1_TITLES = [
  'AI小语，你好！',
  '我叫李文',
  '我是中国人',
  '我有两个孩子',
  '我今天休息',
  '你的手机号是多少？',
  '我晚上六点半下班',
  '我爸爸也在医院工作',
  '我明天上午在学校学习',
  '这儿的苹果真便宜！',
  '我读大学呢',
  '昨天下雪了',
  '请给我一杯茶。',
  '我看了一个电影',
  '大兴机场见！',
];

describe('HSK 1 Materials Manifest & MediaStore', () => {
  beforeEach(async () => {
    clearHeadVerificationCache();
    await clearImportedMedia();
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    clearHeadVerificationCache();
    revokeMediaUrls();
    await clearImportedMedia();
  });

  it('has exact 15 lessons in sequential order matching HSK1_LESSONS', () => {
    expect(HSK1_MATERIALS_MANIFEST).toHaveLength(15);
    expect(HSK1_MATERIALS_MANIFEST.map((m) => m.lessonId)).toEqual(
      Array.from({ length: 15 }, (_, i) => `lesson-${i + 1}`),
    );
    expect(HSK1_MATERIALS_MANIFEST.map((m) => m.lessonNumber)).toEqual(
      Array.from({ length: 15 }, (_, i) => i + 1),
    );
    expect(HSK1_MATERIALS_MANIFEST.map((m) => m.chineseTitle)).toEqual(EXPECTED_HSK1_TITLES);

    for (let i = 0; i < 15; i += 1) {
      const lesson = HSK1_LESSONS[i];
      const mat = getLessonMaterials(i + 1);
      expect(mat).toBeDefined();
      expect(mat?.lessonId).toBe(lesson.id);
      expect(mat?.chineseTitle).toBe(lesson.chineseTitle);
      expect(mat?.vietnameseTitle).toBe(lesson.title);
      expect(mat?.slides.length).toBeGreaterThan(0);
      expect(mat?.textbookAudio.length).toBeGreaterThan(0);
      expect(mat?.workbookAudio.length).toBeGreaterThan(0);
      expect(mat?.pptxAudio.length).toBeGreaterThan(0);
      expect(mat?.pdfs).toHaveLength(3);
    }
    expect(getLessonMaterials(0)).toBeUndefined();
    expect(getLessonMaterials(16)).toBeUndefined();
  });

  it('maps exact 330 vocabulary words matching HSK1_LESSONS and HSK1_VOCAB', () => {
    const vocabIdsInHsk1 = new Set(HSK1_VOCAB.map((v) => v.id));
    const seenVocabIds = new Set<string>();

    expect(HSK1_MATERIALS_MANIFEST.reduce((sum, m) => sum + m.vocabCount, 0)).toBe(330);

    for (let i = 0; i < 15; i += 1) {
      const lesson = HSK1_LESSONS[i];
      const mat = HSK1_MATERIALS_MANIFEST[i];
      const fc = HSK1_FLASHCARD_SETS[i];

      expect(mat.vocabCount).toBe(lesson.vocabIds.length);
      expect(fc.lessonNumber).toBe(lesson.number);
      expect(fc.vocabCount).toBe(lesson.vocabIds.length);
      expect(mat.flashcardSetId).toBe(fc.id);

      for (const vid of lesson.vocabIds) {
        expect(vocabIdsInHsk1.has(vid), `Missing vocab ${vid} in HSK1_VOCAB`).toBe(true);
        seenVocabIds.add(vid);
      }
    }

    expect(seenVocabIds.size).toBe(330);
  });

  it('matches exact HSK1_TOTAL_STATS counts across SGK, Drive VBT, PPTX, Videos, Slides, PDFs, and Flashcards', () => {
    expect(HSK1_TOTAL_STATS).toEqual({
      lessonCount: 15,
      vocabCount: 330,
      sgkAudioCount: 93,
      workbookAudioCount: 34,
      pptxAudioCount: 128,
      videoCount: 8,
      slideDeckCount: 15,
      slideCount: 857,
      pdfCount: 3,
      flashcardSetCount: 15,
    });

    expect(driveSbtManifest.totalFiles).toBe(34);
    expect(driveSbtManifest.tracks).toHaveLength(34);
    expect(HSK1_VIDEO_ASSETS).toHaveLength(8);
    expect(HSK1_PDF_ASSETS).toHaveLength(3);
    expect(HSK1_FLASHCARD_SETS).toHaveLength(15);
  });

  it('resolves local indexed audio, remote Drive embed, TTS fallback, and auth-required media with zero-404 guard in JSDOM', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      headers: new Headers({ 'content-type': 'audio/mpeg' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    // 1. Indexed local audio resolves to 'local' via same-origin /media/hsk1/...
    const indexedPaths = getIndexedLocalMediaPaths();
    expect(indexedPaths.length).toBeGreaterThan(0);

    const lesson1 = getLessonMaterials(1)!;
    const wbTrack = lesson1.workbookAudio[0];
    expect(isLocalMediaIndexed(wbTrack.localPath)).toBe(true);

    const resolvedLocal = await resolveMediaSource(wbTrack);
    expect(resolvedLocal.availability).toBe('local');
    expect(resolvedLocal.url).toMatch(/^\/media\/hsk1\//);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 2. Unindexed audio with drivePreviewUrl resolves to 'remote-embed' WITHOUT calling fetch (zero-404 guard)
    fetchMock.mockClear();
    const unindexedDriveTrack: AudioTrackAsset = {
      ...wbTrack,
      id: 'missing-local-drive-track',
      localPath: '/media/hsk1/workbook/lesson-1/does-not-exist.mp3',
    };
    const resolvedDrive = await resolveMediaSource(unindexedDriveTrack);
    expect(resolvedDrive.availability).toBe('remote-embed');
    expect(resolvedDrive.embedUrl).toBe(wbTrack.drivePreviewUrl);
    expect(fetchMock).not.toHaveBeenCalled();

    // 3. Unindexed SGK audio without local pptxAudioPath resolves to 'tts-fallback'
    const unindexedSgkTrack: AudioTrackAsset = {
      id: 'sgk-missing-test',
      lessonNumber: 1,
      source: 'textbook-sgk',
      label: '1-1',
      title: 'SGK 1-1',
      localPath: '/media/hsk1/ctibooks/audio/1-1-missing.mp3',
      fallbackText: 'AI小语，你好！',
    };
    const resolvedTts = await resolveMediaSource(unindexedSgkTrack);
    expect(resolvedTts.availability).toBe('tts-fallback');
    expect(resolvedTts.fallbackText).toBe('AI小语，你好！');
    expect(fetchMock).not.toHaveBeenCalled();

    // 4. Missing CTIBooks PDF and Video resolve to 'auth-required' without issuing 404 fetch
    const resolvedPdf = await resolveMediaSource(HSK1_PDF_ASSETS[0]);
    expect(resolvedPdf.availability).toBe('auth-required');

    const resolvedVideo = await resolveMediaSource(HSK1_VIDEO_ASSETS[0]);
    expect(resolvedVideo.availability).toBe('auth-required');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('supports JSDOM in-memory importMediaFiles, saveImportedMedia, listImportedMedia, deleteImportedMedia, and clearImportedMedia overriding resolution to imported', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: false,
      headers: new Headers({ 'content-type': 'text/html' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    // Initially PDF, Video, and unindexed SGK track are unavailable locally
    const targetPdf = HSK1_PDF_ASSETS[2]; // workbook-answers
    const targetVideo = HSK1_VIDEO_ASSETS[0]; // lesson 1 video
    const targetSgkTrack = getLessonMaterials(1)!.textbookAudio[0]; // 1-1

    expect((await resolveMediaSource(targetPdf)).availability).toBe('auth-required');
    expect((await resolveMediaSource(targetVideo)).availability).toBe('auth-required');

    // Import PDF, MP4, and MP3 via importMediaFiles()
    const pdfFile = new File(['%PDF-1.4 mock'], '__HSK__1__________习题答案.pdf', {
      type: 'application/pdf',
    });
    const mp4File = new File(['mp4-bytes'], `${targetVideo.ctibooksVideoId}.mp4`, {
      type: 'video/mp4',
    });
    const mp3File = new File(['mp3-bytes'], '1-1.mp3', {
      type: 'audio/mpeg',
    });

    const imported = await importMediaFiles([pdfFile, mp4File, mp3File], {
      defaultLessonNumber: 1,
    });
    expect(imported).toHaveLength(3);

    const listed = await listImportedMedia();
    expect(listed.map((r) => r.key)).toEqual(
      expect.arrayContaining([
        'pdf:workbook-answers',
        `video:${targetVideo.ctibooksVideoId}`,
        'audio:sgk-1-1',
      ]),
    );

    // Imported records override resolution to 'imported'
    const resolvedPdf = await resolveMediaSource(targetPdf);
    expect(resolvedPdf.availability).toBe('imported');
    expect(resolvedPdf.url).toBeTruthy();

    const resolvedVideo = await resolveMediaSource(targetVideo);
    expect(resolvedVideo.availability).toBe('imported');
    expect(resolvedVideo.url).toBeTruthy();

    const resolvedAudio = await resolveMediaSource(targetSgkTrack);
    expect(resolvedAudio.availability).toBe('imported');
    expect(resolvedAudio.url).toBeTruthy();

    // Direct saveImportedMedia + deleteImportedMedia
    await saveImportedMedia('pdf:textbook-answers', new Blob(['pdf'], { type: 'application/pdf' }), {
      name: 'sgk-answers.pdf',
      mimeType: 'application/pdf',
      category: 'pdf',
    });
    expect((await resolveMediaSource(HSK1_PDF_ASSETS[0])).availability).toBe('imported');

    await deleteImportedMedia('pdf:textbook-answers');
    expect((await resolveMediaSource(HSK1_PDF_ASSETS[0])).availability).toBe('auth-required');

    // clearImportedMedia clears all in-memory records
    await clearImportedMedia();
    expect(await listImportedMedia()).toHaveLength(0);
    expect((await resolveMediaSource(targetPdf)).availability).toBe('auth-required');
    expect((await resolveMediaSource(targetVideo)).availability).toBe('auth-required');
  });
});
