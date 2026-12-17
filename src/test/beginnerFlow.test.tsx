import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { BeginnerGuidedStage } from '../components/BeginnerGuidedStage';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import { HSK1_VOCAB } from '../data/hsk1Vocab';
import { VOCAB_BY_ID } from '../data/vocabData';
import type { LearningProgress, VocabItem } from '../types/learning';
import { buildChunkRecallOptions, chunkLessonVocab } from '../utils/lessonChunks';
import { clearHeadVerificationCache, clearImportedMedia } from '../utils/mediaStore';
import { getLocalDateKey, getLocalIsoWeekKey } from '../utils/quests';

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

function makeProgress(overrides?: Partial<LearningProgress>): LearningProgress {
  const today = getLocalDateKey();
  const weekKey = getLocalIsoWeekKey();
  return {
    curriculumSchemaVersion: 2,
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    dailyGoalXp: 50,
    dailyXp: 0,
    dailyXpDate: today,
    totalReviews: 0,
    completedLessonIds: [],
    completedReadingIds: [],
    masteredVocabIds: [],
    savedVocabIds: [],
    hskBestScores: {},
    questState: {
      daily: { periodKey: today, counters: {}, claimedIds: [], rewardedVocabIds: [] },
      weekly: { periodKey: weekKey, counters: {}, claimedIds: [], rewardedVocabIds: [] },
    },
    mistakes: [],
    practicedHanzi: [],
    srs: {},
    preferences: {
      showPinyin: true,
      toneColors: true,
      speechRate: 0.85,
      showHanViet: true,
      theme: 'light',
      readingViewMode: 'list',
    },
    ...overrides,
  };
}

describe('Beginner Chunking Engine (lessonChunks.ts)', () => {
  it('partitions all 15 New HSK 1 lessons into balanced 4–5 word chunks totaling 330 unique vocab items', () => {
    expect(chunkLessonVocab([])).toEqual([]);

    const smallPool = HSK1_VOCAB.slice(0, 3);
    const smallChunks = chunkLessonVocab(smallPool);
    expect(smallChunks).toHaveLength(1);
    expect(smallChunks[0].items.map((v) => v.id)).toEqual(smallPool.map((v) => v.id));

    const seenIds = new Set<string>();
    for (const lesson of HSK1_LESSONS) {
      const lessonVocab = lesson.vocabIds
        .map((id) => VOCAB_BY_ID[id])
        .filter((v): v is VocabItem => Boolean(v));
      const chunks = chunkLessonVocab(lessonVocab);

      expect(chunks.length).toBeGreaterThanOrEqual(3);
      const flattenedIds: string[] = [];
      let expectedStart = 1;

      for (let i = 0; i < chunks.length; i += 1) {
        const c = chunks[i];
        expect(c.index).toBe(i);
        expect(c.label).toBe(`Nhóm ${i + 1}`);
        expect(c.items.length).toBeGreaterThanOrEqual(4);
        expect(c.items.length).toBeLessThanOrEqual(5);
        expect(c.startNumber).toBe(expectedStart);
        expect(c.endNumber).toBe(expectedStart + c.items.length - 1);
        expectedStart = c.endNumber + 1;

        for (const item of c.items) {
          flattenedIds.push(item.id);
          seenIds.add(item.id);
        }
      }

      expect(flattenedIds).toEqual(lesson.vocabIds);
    }

    expect(seenIds.size).toBe(330);

    // Check key balanced chunk distributions from SPEC.md
    const l1Vocab = HSK1_LESSONS[0].vocabIds.map((id) => VOCAB_BY_ID[id]);
    expect(chunkLessonVocab(l1Vocab).map((c) => c.items.length)).toEqual([5, 4, 4]);

    const l7Vocab = HSK1_LESSONS[6].vocabIds.map((id) => VOCAB_BY_ID[id]);
    expect(chunkLessonVocab(l7Vocab).map((c) => c.items.length)).toEqual([5, 5, 5, 4, 4, 4]);

    const l14Vocab = HSK1_LESSONS[13].vocabIds.map((id) => VOCAB_BY_ID[id]);
    expect(chunkLessonVocab(l14Vocab).map((c) => c.items.length)).toEqual([5, 5, 5, 5, 4, 4]);
  });

  it('builds deterministic, meaning-deduplicated 4-choice recall options for every HSK 1 word', () => {
    for (const lesson of HSK1_LESSONS) {
      const lessonVocab = lesson.vocabIds
        .map((id) => VOCAB_BY_ID[id])
        .filter((v): v is VocabItem => Boolean(v));

      for (const target of lessonVocab) {
        const firstRun = buildChunkRecallOptions(target, lessonVocab, HSK1_VOCAB, 4);
        const secondRun = buildChunkRecallOptions(target, lessonVocab, HSK1_VOCAB, 4);

        expect(firstRun.map((v) => v.id)).toEqual(secondRun.map((v) => v.id));
        expect(firstRun).toHaveLength(4);
        expect(firstRun.filter((v) => v.id === target.id)).toHaveLength(1);
        expect(new Set(firstRun.map((v) => v.id)).size).toBe(4);
        expect(new Set(firstRun.map((v) => v.meaning.trim().toLowerCase())).size).toBe(4);
      }
    }
  });
});

describe('Zero-Friction Beginner Guided Flow (R2, R3, R4)', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.location.hash = '';
    clearHeadVerificationCache();
    await clearImportedMedia();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.includes('/media/hsk1/')) {
          return {
            ok: true,
            headers: new Headers({ 'content-type': 'audio/mpeg' }),
          } as Response;
        }
        throw new Error('offline in test');
      }),
    );
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    clearHeadVerificationCache();
    await clearImportedMedia();
  });

  it('renders uncluttered Lesson 1 Watch-Listen-Understand stage with tone SVG chips, Vietnamese bridge, 1-tap advance, and resets expandedResource on lesson switch', async () => {
    const user = userEvent.setup();
    const speakSpy = vi.spyOn(window.speechSynthesis, 'speak');

    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    // Guided stage & spotlight card present immediately with zero onboarding modal
    expect(screen.getByTestId('beginner-guide-strip')).toBeInTheDocument();
    const spotlight = screen.getByTestId('spotlight-word-card');
    expect(spotlight).toBeInTheDocument();
    expect(spotlight).toHaveTextContent('你好');
    expect(spotlight).toHaveTextContent('nǐ hǎo');
    expect(spotlight).toHaveTextContent('ní hảo');
    expect(spotlight).toHaveTextContent('Xin chào');
    expect(spotlight).toHaveTextContent(/Hán-Việt:\s*NHĨ HẢO/i);
    expect(spotlight.querySelectorAll('svg[aria-hidden="true"]').length).toBeGreaterThanOrEqual(2);
    expect(spotlight).toHaveTextContent(/Thanh 3/i);

    // Heavy secondary panels are collapsed by default on landing
    expect(screen.queryByTestId('slide-deck-viewer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lesson-media-panel')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lesson-vocab-list')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lesson-note-input')).not.toBeInTheDocument();

    // 1-tap normal + slow 0.65x audio buttons
    speakSpy.mockClear();
    await user.click(screen.getByTestId('spotlight-speak-btn'));
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0].text).toBe('你好');

    await user.click(screen.getByTestId('spotlight-speak-slow-btn'));
    expect(speakSpy).toHaveBeenCalledTimes(2);
    expect(speakSpy.mock.calls[1][0].rate).toBeCloseTo(0.65, 2);

    // Nghe & Sang từ tiếp -> advances to word 2 (你) and speaks without auto-mutating masteredVocabIds
    speakSpy.mockClear();
    await user.click(screen.getByTestId('spotlight-next-word-btn'));
    expect(spotlight).toHaveTextContent('你');
    expect(spotlight).toHaveTextContent('Bạn, anh, chị');
    expect(speakSpy).toHaveBeenCalledTimes(1);
    expect(speakSpy.mock.calls[0][0].text).toBe('你');

    const savedAfterStep = JSON.parse(localStorage.getItem('hanngu_studio_progress_v1') || '{}') as {
      masteredVocabIds?: string[];
    };
    expect(savedAfterStep.masteredVocabIds ?? []).toEqual([]);

    // Expand SlideDeckViewer on Lesson 1, then switch to Lesson 2 -> expandedResource resets to null
    await user.click(screen.getByTestId('resource-tab-slides'));
    expect(screen.getByTestId('slide-deck-viewer')).toBeInTheDocument();

    await user.click(screen.getByTestId('lesson-step-2'));
    expect(await screen.findByRole('heading', { level: 1, name: '我叫李文' })).toBeInTheDocument();
    expect(screen.queryByTestId('slide-deck-viewer')).not.toBeInTheDocument();

    // Erhua handling on Lesson 8 (哪儿 -> trailing 5 labeled Âm uốn lưỡi (-r))
    await user.click(screen.getByTestId('lesson-step-8'));
    expect(await screen.findByRole('heading', { level: 1, name: '我爸爸也在医院工作' })).toBeInTheDocument();
    for (let c = 0; c < 6; c += 1) {
      const pill = screen.queryByTestId(`lesson-chunk-pill-${c}`);
      if (!pill) break;
      await user.click(pill);
      const narBtn = screen.queryByTestId('chunk-word-btn-v-nar');
      if (narBtn) {
        await user.click(narBtn);
        break;
      }
    }
    expect(screen.getByTestId('spotlight-word-card')).toHaveTextContent('哪儿');
    expect(screen.getByTestId('spotlight-word-card')).toHaveTextContent(/Âm uốn lưỡi \(-r\)/i);

    // Erhua handling on Lesson 12 (一点儿 -> trailing 5 labeled Âm uốn lưỡi (-r))
    await user.click(screen.getByTestId('lesson-step-12'));
    expect(await screen.findByRole('heading', { level: 1, name: '昨天下雪了' })).toBeInTheDocument();
    for (let c = 0; c < 6; c += 1) {
      const pill = screen.queryByTestId(`lesson-chunk-pill-${c}`);
      if (!pill) break;
      await user.click(pill);
      const yidianrBtn = screen.queryByTestId('chunk-word-btn-v-yidianr');
      if (yidianrBtn) {
        await user.click(yidianrBtn);
        break;
      }
    }
    expect(screen.getByTestId('spotlight-word-card')).toHaveTextContent('一点儿');
    expect(screen.getByTestId('spotlight-word-card')).toHaveTextContent(/Âm uốn lưỡi \(-r\)/i);
  });

  it('exposes all 15 New HSK 1 lessons and all 330 unique vocabulary items through BeginnerGuidedStage chunks', async () => {
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    const reachableVocabIds = new Set<string>();

    for (const lesson of HSK1_LESSONS) {
      fireEvent.click(screen.getByTestId(`lesson-step-${lesson.number}`));
      expect(
        await screen.findByRole('heading', { level: 1, name: lesson.chineseTitle }),
      ).toBeInTheDocument();

      const chunkPills = screen
        .getAllByRole('button')
        .filter((btn) => btn.getAttribute('data-testid')?.startsWith('lesson-chunk-pill-'));
      expect(chunkPills.length).toBeGreaterThanOrEqual(3);

      for (const pill of chunkPills) {
        fireEvent.click(pill);
        const strip = screen.getByTestId('active-chunk-strip');
        const wordBtns = within(strip)
          .getAllByRole('button')
          .filter((btn) => btn.getAttribute('data-testid')?.startsWith('chunk-word-btn-'));
        expect(wordBtns.length).toBeGreaterThanOrEqual(4);
        expect(wordBtns.length).toBeLessThanOrEqual(5);

        for (const wb of wordBtns) {
          const id = wb.getAttribute('data-testid')!.replace('chunk-word-btn-', '');
          reachableVocabIds.add(id);
        }
      }
    }

    expect(reachableVocabIds.size).toBe(330);
  }, 30000);

  it('supports in-place Hanzi tap lookup (InlineWordCard with Vietnamese bridge & Writing jump) in both Spotlight example and Dialogue mode', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    // 1. Tap Hanzi token inside Spotlight example sentence
    const spotlight = screen.getByTestId('spotlight-word-card');
    const exampleToken = spotlight.querySelector('span[role="button"][title^="Bấm để tra"]') as HTMLElement | null;
    expect(exampleToken).not.toBeNull();
    await user.click(exampleToken!);

    const inlineCard = await screen.findByTestId('inline-word-lookup');
    expect(inlineCard).toHaveTextContent(/Âm đọc gần đúng:/i);
    const writeBtn = within(inlineCard).getByRole('button', { name: /Tập viết/i });
    await user.click(writeBtn);

    const writingModal = await screen.findByTestId('secondary-tool-modal');
    expect(
      await within(writingModal).findByText(/Tập viết Chữ Hán trên ô Mễ Tự Cách/i),
    ).toBeInTheDocument();
    await user.click(within(writingModal).getByTestId('close-tool-modal-btn'));
    await waitFor(() => {
      expect(screen.queryByTestId('secondary-tool-modal')).not.toBeInTheDocument();
    });

    // 2. Switch to Dialogue tab and tap Hanzi token in dialogue line
    await user.click(screen.getByTestId('guided-mode-dialogue'));
    const dialogueToken = document.querySelector(
      '[data-testid="beginner-guided-stage"] span[role="button"][title^="Bấm để tra"], span[role="button"][title^="Bấm để tra"]',
    ) as HTMLElement | null;
    expect(dialogueToken).not.toBeNull();
    await user.click(dialogueToken!);

    const dialogueInlineCard = await screen.findByTestId('inline-word-lookup');
    expect(dialogueInlineCard).toHaveTextContent(/Âm đọc gần đúng:/i);
    await user.click(within(dialogueInlineCard).getByRole('button', { name: /Đóng tra từ/i }));
    await waitFor(() => {
      expect(screen.queryByTestId('inline-word-lookup')).not.toBeInTheDocument();
    });
  });

  it('shows non-blocking role="status" TTS fallback notice when speechSynthesis is unavailable without blocking word step or quiz', async () => {
    const user = userEvent.setup();
    const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
    Reflect.deleteProperty(window, 'speechSynthesis');

    try {
      render(<App />);
      expect(
        await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
      ).toBeInTheDocument();

      await user.click(screen.getByTestId('spotlight-speak-btn'));

      const statusBanner = await screen.findByRole('status');
      expect(statusBanner).toHaveTextContent(/Thiết bị chưa bật giọng đọc zh-CN/i);

      // Must NOT block stepping to next word or launching chunk recall quiz
      await user.click(screen.getByTestId('spotlight-next-word-btn'));
      expect(screen.getByTestId('spotlight-word-card')).toHaveTextContent('你');

      await user.click(screen.getByTestId('start-chunk-quiz-btn'));
      expect(screen.getByTestId('chunk-recall-quiz')).toBeInTheDocument();
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(window, 'speechSynthesis', originalDescriptor);
      }
    }
  });

  it('does not schedule dialogue auto-play timer chain or leave Dừng đọc hội thoại active when speechSynthesis is unavailable', () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
    Reflect.deleteProperty(window, 'speechSynthesis');
    vi.useFakeTimers();
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout');

    try {
      const lesson1 = HSK1_LESSONS[0];
      const lesson1Vocab = lesson1.vocabIds.map((id) => VOCAB_BY_ID[id]);

      render(
        <BeginnerGuidedStage
          lesson={lesson1}
          vocabItems={lesson1Vocab}
          preferences={makeProgress().preferences}
          masteredVocabIds={[]}
          onToggleMasteredVocab={vi.fn()}
          onOpenWritingChar={vi.fn()}
          onAddXp={vi.fn()}
          hasNextLesson={true}
        />,
      );

      fireEvent.click(screen.getByTestId('guided-mode-dialogue'));
      setTimeoutSpy.mockClear();

      fireEvent.click(screen.getByRole('button', { name: /Nghe toàn bài khóa/i }));

      const statusBanner = screen.getByRole('status');
      expect(statusBanner).toHaveTextContent(/Thiết bị chưa bật giọng đọc zh-CN/i);
      expect(screen.queryByRole('button', { name: /Dừng đọc hội thoại/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Nghe toàn bài khóa/i })).toBeInTheDocument();

      // Must NOT schedule the 350ms dialogue step timer chain
      const dialogueStepTimers = setTimeoutSpy.mock.calls.filter(([, delay]) => delay === 350);
      expect(dialogueStepTimers).toHaveLength(0);

      act(() => {
        vi.advanceTimersByTime(2500);
      });

      expect(setTimeoutSpy.mock.calls.filter(([, delay]) => delay === 350)).toHaveLength(0);
      expect(screen.queryByRole('button', { name: /Dừng đọc hội thoại/i })).not.toBeInTheDocument();
    } finally {
      setTimeoutSpy.mockRestore();
      vi.useRealTimers();
      if (originalDescriptor) {
        Object.defineProperty(window, 'speechSynthesis', originalDescriptor);
      }
    }
  });

  it('runs Chunk Recall micro-quiz with retry-on-wrong, mistake logging, XP anti-farming, and clean Lesson 15 completion', async () => {
    const user = userEvent.setup();
    const onAddXp = vi.fn();
    const onTrackActivity = vi.fn();
    const onLogMistake = vi.fn();
    const onCompleteLessonAndNext = vi.fn();

    const lesson1 = HSK1_LESSONS[0];
    const lesson1Vocab = lesson1.vocabIds.map((id) => VOCAB_BY_ID[id]);

    const { unmount } = render(
      <BeginnerGuidedStage
        lesson={lesson1}
        vocabItems={lesson1Vocab}
        preferences={makeProgress().preferences}
        masteredVocabIds={[]}
        onToggleMasteredVocab={vi.fn()}
        onOpenWritingChar={vi.fn()}
        onAddXp={onAddXp}
        onTrackActivity={onTrackActivity}
        onLogMistake={onLogMistake}
        onCompleteLessonAndNext={onCompleteLessonAndNext}
        hasNextLesson={true}
      />,
    );

    // Step through Chunk 1 (5 words) to reach spotlight-finish-chunk-btn
    for (let i = 0; i < 4; i += 1) {
      await user.click(screen.getByTestId('spotlight-next-word-btn'));
    }
    await user.click(screen.getByTestId('spotlight-finish-chunk-btn'));

    const quizBox = screen.getByTestId('chunk-recall-quiz');
    expect(quizBox).toBeInTheDocument();

    // First question is v-nihao ('Xin chào'): pick a wrong option first -> logs mistake & stays retryable
    const optionBtns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`chunk-quiz-opt-${idx}`));
    const wrongBtn = optionBtns.find((btn) => !btn.textContent?.includes('Xin chào'))!;
    const correctBtn = optionBtns.find((btn) => btn.textContent?.includes('Xin chào'))!;

    await user.click(wrongBtn);
    expect(onLogMistake).toHaveBeenCalledTimes(1);
    expect(quizBox).toHaveTextContent(/Chưa đúng/i);
    expect(correctBtn).not.toBeDisabled();

    // Now pick correct answer -> awards +10 XP once
    await user.click(correctBtn);
    expect(onAddXp).toHaveBeenCalledWith(10);
    expect(onTrackActivity).toHaveBeenCalledWith('quiz_correct', 1);

    // Complete remaining 4 words in Chunk 1
    const chunk1Items = chunkLessonVocab(lesson1Vocab)[0].items;
    for (let q = 1; q < chunk1Items.length; q += 1) {
      await user.click(screen.getByRole('button', { name: /Câu tiếp theo/i }));
      const targetItem = chunk1Items[q];
      const opts = [0, 1, 2, 3].map((idx) => screen.getByTestId(`chunk-quiz-opt-${idx}`));
      const match = opts.find((btn) => btn.textContent?.includes(targetItem.meaning))!;
      await user.click(match);
    }

    // Retry chunk quiz ("Làm lại") and answer first question correctly again -> anti-farming prevents duplicate XP
    const xpCallsAfterFirstPass = onAddXp.mock.calls.length;
    await user.click(screen.getByRole('button', { name: /Làm lại/i }));
    const retryOpts = [0, 1, 2, 3].map((idx) => screen.getByTestId(`chunk-quiz-opt-${idx}`));
    const retryCorrect = retryOpts.find((btn) => btn.textContent?.includes(chunk1Items[0].meaning))!;
    await user.click(retryCorrect);
    expect(onAddXp).toHaveBeenCalledTimes(xpCallsAfterFirstPass);

    unmount();

    // Lesson 15 (!hasNextLesson): final chunk completion shows "Hoàn thành Bài 15 ✓" without broken next-lesson navigation
    const lesson15 = HSK1_LESSONS[14];
    const lesson15Vocab = lesson15.vocabIds.map((id) => VOCAB_BY_ID[id]);
    const l15Chunks = chunkLessonVocab(lesson15Vocab);
    const lastChunkIdx = l15Chunks.length - 1;
    const lastChunkItems = l15Chunks[lastChunkIdx].items;

    render(
      <BeginnerGuidedStage
        lesson={lesson15}
        vocabItems={lesson15Vocab}
        preferences={makeProgress().preferences}
        masteredVocabIds={[]}
        onToggleMasteredVocab={vi.fn()}
        onOpenWritingChar={vi.fn()}
        onAddXp={vi.fn()}
        onTrackActivity={vi.fn()}
        onLogMistake={vi.fn()}
        onCompleteLessonAndNext={onCompleteLessonAndNext}
        hasNextLesson={false}
      />,
    );

    await user.click(screen.getByTestId(`lesson-chunk-pill-${lastChunkIdx}`));
    await user.click(screen.getByTestId('start-chunk-quiz-btn'));

    for (let q = 0; q < lastChunkItems.length; q += 1) {
      if (q > 0) {
        await user.click(screen.getByRole('button', { name: /Câu tiếp theo/i }));
      }
      const targetItem = lastChunkItems[q];
      const opts = [0, 1, 2, 3].map((idx) => screen.getByTestId(`chunk-quiz-opt-${idx}`));
      const match = opts.find((btn) => btn.textContent?.includes(targetItem.meaning))!;
      await user.click(match);
    }

    const finishLesson15Btn = screen.getByRole('button', { name: /Hoàn thành Bài 15/i });
    expect(finishLesson15Btn).toHaveTextContent(/Hoàn thành Bài 15 ✓/i);
    await user.click(finishLesson15Btn);
    expect(onCompleteLessonAndNext).toHaveBeenCalledTimes(1);
  });

  it('preserves all 6 secondary tools in Tools Drawer, QuickLookupModal (Ctrl+K), and all 5 on-demand resource tabs while keeping #/lesson/2 intact', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    await user.click(screen.getByTestId('lesson-step-2'));
    expect(await screen.findByRole('heading', { level: 1, name: '我叫李文' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/2');

    // All 5 on-demand secondary resource tabs
    await user.click(screen.getByTestId('resource-tab-vocab'));
    expect(screen.getByTestId('lesson-vocab-list')).toBeInTheDocument();

    await user.click(screen.getByTestId('resource-tab-media'));
    expect(await screen.findByTestId('lesson-media-panel')).toBeInTheDocument();

    await user.click(screen.getByTestId('resource-tab-grammar'));
    expect(screen.getByTestId('lesson-note-input')).toBeInTheDocument();

    await user.click(screen.getByTestId('resource-tab-slides'));
    expect(screen.getByTestId('slide-deck-viewer')).toBeInTheDocument();

    await user.click(screen.getByTestId('resource-tab-workbook'));
    expect(screen.getAllByText(/Ghép câu thực hành/i).length).toBeGreaterThan(0);

    // Collapse active tab
    await user.click(screen.getByTestId('resource-tab-workbook'));
    expect(screen.queryAllByText(/Ghép câu thực hành/i)).toHaveLength(0);

    // QuickLookupModal via Ctrl+K
    await user.keyboard('{Control>}k{/Control}');
    const lookupDialog = await screen.findByRole('dialog', {
      name: /Tra cứu nhanh từ vựng HSK 1–3/i,
    });
    await user.click(within(lookupDialog).getByRole('button', { name: 'Đóng tra cứu nhanh' }));
    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: /Tra cứu nhanh từ vựng HSK 1–3/i }),
      ).not.toBeInTheDocument();
    });

    // All 6 secondary tools in Tools Drawer
    const toolCases: Array<{ testId: string; expectedText: RegExp }> = [
      { testId: 'tool-btn-grammar', expectedText: /Giải thích Từ loại & Thành phần câu Tiếng Trung/i },
      { testId: 'tool-btn-writing', expectedText: /Tập viết Chữ Hán trên ô Mễ Tự Cách/i },
      { testId: 'tool-btn-dictionary', expectedText: /Từ điển/i },
      { testId: 'tool-btn-pinyin', expectedText: /Thanh 1|Pinyin/i },
      { testId: 'tool-btn-practice', expectedText: /Ôn tập|SRS/i },
      { testId: 'tool-btn-hsktest', expectedText: /Bắt đầu thi thử/i },
    ];

    for (const tc of toolCases) {
      await user.click(screen.getByTestId('tools-drawer-btn'));
      const drawer = await screen.findByRole('dialog', { name: /Tiện ích học tập/i });
      await user.click(within(drawer).getByTestId(tc.testId));

      const modal = await screen.findByTestId('secondary-tool-modal');
      expect(modal).toHaveTextContent(tc.expectedText);

      await user.click(within(modal).getByTestId('close-tool-modal-btn'));
      await waitFor(() => {
        expect(screen.queryByTestId('secondary-tool-modal')).not.toBeInTheDocument();
      });
      expect(window.location.hash).toBe('#/lesson/2');
    }
  }, 30000);
});
