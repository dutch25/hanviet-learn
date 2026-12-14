import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { HSK_MOCK_EXAMS } from '../data/hskTestData';
import { LESSONS_DATA } from '../data/lessonsData';
import { READING_PASSAGES } from '../data/readingData';
import { VOCAB_DATA } from '../data/vocabData';
import { LessonsView } from '../components/LessonsView';
import { PracticeArena } from '../components/PracticeArena';
import { QuickLookupModal } from '../components/QuickLookupModal';
import { ReadingView } from '../components/ReadingView';
import { WritingStudio } from '../components/WritingStudio';
import { useLearningProgress } from '../hooks/useLearningProgress';
import type { HskLevel, LearningProgress } from '../types/learning';
import {
  DAILY_QUEST_POOL,
  WEEKLY_QUEST_POOL,
  generateDailyQuests,
  generateWeeklyQuests,
  getLocalDateKey,
  getLocalIsoWeekKey,
  getNextDateKey,
  getNextIsoWeekKey,
} from '../utils/quests';

const STORAGE_KEY = 'hanngu_studio_progress_v1';
const STROKE_CACHE_KEY = 'hanngu_stroke_cache_v1';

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

describe('Gate 2 Empirical Probes', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
  });

  // =========================================================================
  // 1. QUEST ENGINE STRESS PROBE
  // =========================================================================
  describe('1. Quest Engine Stress Probe (365 days & 110 weeks)', () => {
    it('runs in O(1) across 365+ consecutive days including leap & year boundaries with <=1 overlap and rich category spread', () => {
      const start = performance.now();
      const daySets: string[][] = [];
      const seenTemplates = new Set<string>();
      const seenCategories = new Set<string>();
      const distinctCombos = new Set<string>();

      let key = '2026-01-01';
      for (let i = 0; i < 366; i += 1) {
        const q1 = generateDailyQuests(key);
        const q2 = generateDailyQuests(key);
        expect(q1.map((q) => q.id)).toEqual(q2.map((q) => q.id));
        expect(q1).toHaveLength(3);
        expect(new Set(q1.map((q) => q.category)).size).toBe(3);
        expect(new Set(q1.map((q) => q.id)).size).toBe(3);

        for (const q of q1) {
          seenTemplates.add(q.id);
          seenCategories.add(q.category);
        }
        const ids = q1.map((q) => q.id);
        distinctCombos.add([...ids].sort().join('|'));
        daySets.push(ids);
        key = getNextDateKey(key);
      }

      // Also probe leap year boundary 2024-02-28 -> 2024-02-29 -> 2024-03-01
      const leapDays = ['2024-02-28', '2024-02-29', '2024-03-01'].map((d) =>
        generateDailyQuests(d).map((q) => q.id),
      );
      expect(getNextDateKey('2024-02-28')).toBe('2024-02-29');
      expect(getNextDateKey('2024-02-29')).toBe('2024-03-01');
      for (let i = 1; i < leapDays.length; i += 1) {
        const prev = new Set(leapDays[i - 1]);
        const overlap = leapDays[i].filter((id) => prev.has(id)).length;
        expect(overlap).toBeLessThanOrEqual(1);
        expect([...leapDays[i]].sort()).not.toEqual([...leapDays[i - 1]].sort());
      }

      const elapsedMs = performance.now() - start;
      expect(elapsedMs).toBeLessThan(500);

      for (let i = 1; i < daySets.length; i += 1) {
        const prev = new Set(daySets[i - 1]);
        const curr = daySets[i];
        const overlap = curr.filter((id) => prev.has(id)).length;
        expect(overlap).toBeLessThanOrEqual(1);
        expect([...curr].sort()).not.toEqual([...daySets[i - 1]].sort());
      }

      const allCategories = new Set(DAILY_QUEST_POOL.map((t) => t.category));
      expect(seenCategories.size).toBe(allCategories.size);
      expect(seenTemplates.size).toBe(DAILY_QUEST_POOL.length);
      expect(distinctCombos.size).toBeGreaterThanOrEqual(40);
      console.info(
        `[PROBE-1A] Daily 366d: ${elapsedMs.toFixed(1)}ms, ${distinctCombos.size} distinct combos, ${seenTemplates.size}/${DAILY_QUEST_POOL.length} templates, ${seenCategories.size}/${allCategories.size} categories`,
      );
    });

    it('runs in O(1) across 110 consecutive weeks (2025-2027 including 2026-W53 -> 2027-W01)', () => {
      const start = performance.now();
      const weekKeys: string[] = [];
      const weekSets: string[][] = [];
      const seenTemplates = new Set<string>();
      const seenCategories = new Set<string>();
      const distinctCombos = new Set<string>();

      let weekKey = '2025-W01';
      for (let i = 0; i < 110; i += 1) {
        weekKeys.push(weekKey);
        const w1 = generateWeeklyQuests(weekKey);
        const w2 = generateWeeklyQuests(weekKey);
        expect(w1.map((q) => q.id)).toEqual(w2.map((q) => q.id));
        expect(w1).toHaveLength(3);
        expect(new Set(w1.map((q) => q.category)).size).toBe(3);
        expect(new Set(w1.map((q) => q.id)).size).toBe(3);

        for (const q of w1) {
          seenTemplates.add(q.id);
          seenCategories.add(q.category);
        }
        const ids = w1.map((q) => q.id);
        distinctCombos.add([...ids].sort().join('|'));
        weekSets.push(ids);
        weekKey = getNextIsoWeekKey(weekKey);
      }

      const elapsedMs = performance.now() - start;
      expect(elapsedMs).toBeLessThan(500);

      // Verify 2026-W53 -> 2027-W01 transition occurred inside the 110 weeks
      const w53Idx = weekKeys.indexOf('2026-W53');
      expect(w53Idx).toBeGreaterThan(0);
      expect(weekKeys[w53Idx + 1]).toBe('2027-W01');

      for (let i = 1; i < weekSets.length; i += 1) {
        const prev = new Set(weekSets[i - 1]);
        const curr = weekSets[i];
        const overlap = curr.filter((id) => prev.has(id)).length;
        expect(overlap).toBeLessThanOrEqual(1);
        expect([...curr].sort()).not.toEqual([...weekSets[i - 1]].sort());
      }

      const allCategories = new Set(WEEKLY_QUEST_POOL.map((t) => t.category));
      expect(seenCategories.size).toBe(allCategories.size);
      expect(seenTemplates.size).toBe(WEEKLY_QUEST_POOL.length);
      expect(distinctCombos.size).toBeGreaterThanOrEqual(25);
      console.info(
        `[PROBE-1B] Weekly 110w: ${elapsedMs.toFixed(1)}ms, ${distinctCombos.size} distinct combos, ${seenTemplates.size}/${WEEKLY_QUEST_POOL.length} templates, ${seenCategories.size}/${allCategories.size} categories`,
      );
    });
  });

  // =========================================================================
  // 2. STATE MIGRATION & CORRUPTION EDGE CASES
  // =========================================================================
  describe('2. State Migration & Corruption Edge Cases', () => {
    it('survives malformed JSON and partial/out-of-range fields in loadProgress and importProgressJson', () => {
      for (const badRaw of ['{not json', 'null', '[]', '123', '"hello"']) {
        localStorage.setItem(STORAGE_KEY, badRaw);
        const { result, unmount } = renderHook(() => useLearningProgress());
        expect(result.current.progress.curriculumSchemaVersion).toBe(2);
        expect(result.current.progress.xp).toBe(0);
        expect(result.current.progress.streakDays).toBe(1);
        expect(result.current.dailyQuests).toHaveLength(3);
        expect(result.current.weeklyQuests).toHaveLength(3);
        unmount();
      }

      // Partial/corrupted fields
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          xp: -999,
          streakDays: -5,
          dailyGoalXp: 0,
          dailyXp: -20,
          dailyXpDate: getLocalDateKey(),
          hskBestScores: { 'HSK 1': 140, 'HSK 2': -5, 'HSK 99': 50 },
          completedLessonIds: ['lesson-1', '', '   ', 42, 'lesson-1'],
          masteredVocabIds: ['v-nihao', 'v-nihao', null, ''],
          preferences: {
            theme: 'neon',
            readingViewMode: 'grid',
            speechRate: Number.NaN,
            showHanViet: 'truthy',
          },
          mistakes: [{ bad: true }, { id: 'vocab:x', kind: 'invalid', prompt: 'p', correctAnswer: 'c' }],
        }),
      );

      const { result } = renderHook(() => useLearningProgress());
      expect(result.current.progress.xp).toBe(0);
      expect(result.current.progress.streakDays).toBe(1);
      expect(result.current.progress.dailyGoalXp).toBe(50);
      expect(result.current.progress.dailyXp).toBe(0);
      expect(result.current.progress.hskBestScores).toEqual({ 'HSK 1': 100 });
      expect(result.current.progress.completedLessonIds).toEqual(['lesson-1']);
      expect(result.current.progress.masteredVocabIds).toEqual(['v-nihao']);
      expect(result.current.progress.preferences.theme).toBe('light');
      expect(result.current.progress.preferences.readingViewMode).toBe('list');
      expect(result.current.progress.preferences.speechRate).toBe(0.85);
      expect(result.current.progress.preferences.showHanViet).toBe(true);
      expect(result.current.progress.mistakes).toEqual([]);

      // importProgressJson rejects invalid/missing-xp JSON without mutating existing state
      act(() => {
        result.current.addXp(55);
      });
      expect(result.current.importProgressJson('{bad')).toBe(false);
      expect(result.current.importProgressJson(JSON.stringify({ streakDays: 3 }))).toBe(false);
      expect(result.current.importProgressJson(JSON.stringify({ xp: Number.NaN }))).toBe(false);
      expect(result.current.progress.xp).toBe(55);
    });

    it('migrates legacy v1 lessons, v-yi-san (preserving v-yi SRS if both exist), duplicates, and same-day vs stale dailyQuests via importProgressJson', () => {
      const todayKey = getLocalDateKey();
      const { result } = renderHook(() => useLearningProgress());

      let imported = false;
      act(() => {
        imported = result.current.importProgressJson(
          JSON.stringify({
            xp: 250,
            lastActiveDate: todayKey,
            dailyXp: 40,
            dailyXpDate: todayKey,
            completedLessonIds: ['lesson-1', 'lesson-5', 'lesson-19', 'lesson-6', 'lesson-7', 'lesson-8'],
            masteredVocabIds: ['v-yi-san', 'v-yi', 'v-nihao', 'v-nihao'],
            savedVocabIds: ['v-yi-san', 'v-yi-san'],
            srs: {
              'v-yi-san': { vocabId: 'v-yi-san', ease: 1.5, intervalDays: 1, repetitions: 1, nextReviewAt: 100 },
              'v-yi': { vocabId: 'v-yi', ease: 2.8, intervalDays: 14, repetitions: 5, nextReviewAt: 999999 },
            },
            dailyQuests: {
              date: todayKey,
              reviewsToday: 6,
              readingsToday: 2,
              practiceToday: 4,
            },
          }),
        );
      });

      expect(imported).toBe(true);
      expect(result.current.progress.curriculumSchemaVersion).toBe(2);
      expect(result.current.progress.completedLessonIds).toEqual([
        'lesson-1',
        'lesson-19',
        'lesson-18',
        'lesson-25',
        'lesson-28',
      ]);
      expect(result.current.progress.masteredVocabIds).toEqual(['v-yi', 'v-nihao']);
      expect(result.current.progress.savedVocabIds).toEqual(['v-yi']);
      // Must preserve v-yi's own SRS record rather than overwriting with v-yi-san
      expect(result.current.progress.srs['v-yi']).toMatchObject({
        vocabId: 'v-yi',
        ease: 2.8,
        intervalDays: 14,
        repetitions: 5,
      });
      expect(result.current.progress.srs['v-yi-san']).toBeUndefined();
      expect(result.current.progress.questState?.daily.counters).toMatchObject({
        srs_reviews: 6,
        readings_completed: 2,
        quiz_correct: 4,
        xp: 40,
      });

      // Stale-date legacy dailyQuests must NOT bleed into today's counters
      act(() => {
        imported = result.current.importProgressJson(
          JSON.stringify({
            xp: 100,
            lastActiveDate: todayKey,
            dailyXp: 0,
            dailyXpDate: '2020-01-01',
            dailyQuests: {
              date: '2020-01-01',
              reviewsToday: 99,
              readingsToday: 99,
              practiceToday: 99,
            },
          }),
        );
      });
      expect(imported).toBe(true);
      expect(result.current.progress.questState?.daily.counters).toEqual({});
    });

    it('rolls over midnight AND Sunday->Monday week boundary on window focus', () => {
      vi.useFakeTimers();
      // Sunday 2026-12-13 23:55 local time -> week 2026-W50
      const sundayNight = new Date(2026, 11, 13, 23, 55, 0);
      vi.setSystemTime(sundayNight);

      const { result } = renderHook(() => useLearningProgress());
      act(() => {
        result.current.recordQuestActivity('srs_reviews', 4);
        result.current.addXp(30);
      });

      expect(result.current.progress.questState?.daily.periodKey).toBe('2026-12-13');
      expect(result.current.progress.questState?.weekly.periodKey).toBe('2026-W50');
      expect(result.current.progress.dailyXp).toBe(30);

      // Cross midnight into Monday 2026-12-14 00:05 -> week 2026-W51
      const mondayMorning = new Date(2026, 11, 14, 0, 5, 0);
      vi.setSystemTime(mondayMorning);
      act(() => {
        window.dispatchEvent(new Event('focus'));
      });

      expect(result.current.progress.dailyXp).toBe(0);
      expect(result.current.progress.streakDays).toBe(2);
      expect(result.current.progress.questState?.daily.periodKey).toBe('2026-12-14');
      expect(result.current.progress.questState?.daily.counters).toEqual({});
      expect(result.current.progress.questState?.weekly.periodKey).toBe('2026-W51');
      expect(result.current.progress.questState?.weekly.counters).toEqual({});

      // Also verify document visibilitychange rollover across the next day
      const tuesdayMorning = new Date(2026, 11, 15, 8, 0, 0);
      vi.setSystemTime(tuesdayMorning);
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: 'visible',
      });
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
      expect(result.current.progress.questState?.daily.periodKey).toBe('2026-12-15');
      expect(result.current.progress.streakDays).toBe(3);
    });
  });

  // =========================================================================
  // 3. INTERACTIVE UX/UI & EDGE-CASE PROBES (RTL / JSDOM)
  // =========================================================================
  describe('3. Interactive UX/UI & Edge-Case Probes', () => {
    it('QuickLookupModal supports tone-stripped, uppercase/whitespace Pinyin, Escape close, and Lesson/Writing jumps', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const onOpenWritingChar = vi.fn();
      const onOpenLesson = vi.fn();

      const { rerender } = render(
        <QuickLookupModal
          open={true}
          onClose={onClose}
          preferences={makeProgress().preferences}
          onOpenWritingChar={onOpenWritingChar}
          onOpenLesson={onOpenLesson}
        />,
      );

      const input = screen.getByRole('searchbox', { name: /Tìm kiếm từ vựng nhanh/i });

      // Uppercase + whitespace + tone-stripped Pinyin ("  XIEXIE  ")
      await user.type(input, '  XIEXIE  ');
      expect(await screen.findByText('Cảm ơn')).toBeInTheDocument();

      // Clear and test ü -> v ("  LVYOU  ")
      await user.clear(input);
      await user.type(input, '  LVYOU  ');
      expect(await screen.findByText(/Du lịch/i)).toBeInTheDocument();

      // Jump to WritingStudio
      const writeBtns = screen.getAllByRole('button', { name: /^Viết$/i });
      await user.click(writeBtns[0]);
      expect(onOpenWritingChar).toHaveBeenCalledWith('旅');
      expect(onClose).toHaveBeenCalledTimes(1);

      // Jump to Lesson
      await user.click(screen.getAllByRole('button', { name: /Mở Bài/i })[0]);
      expect(onOpenLesson).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalledTimes(2);

      // Escape closes modal and restores body overflow
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(3);

      rerender(
        <QuickLookupModal
          open={false}
          onClose={onClose}
          preferences={makeProgress().preferences}
          onOpenWritingChar={onOpenWritingChar}
          onOpenLesson={onOpenLesson}
        />,
      );
      expect(document.body.style.overflow).toBe('');
    });

    it('PracticeArena Cloze drill yields 4 unique options & ____ blank across ALL level filters (ALL, HSK 1, HSK 2, HSK 3)', () => {
      render(
        <PracticeArena
          progress={makeProgress()}
          onReviewSrsCard={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
        />,
      );

      fireEvent.click(screen.getByTestId('practice-mode-cloze'));

      const levels: ('ALL' | HskLevel)[] = ['ALL', 'HSK 1', 'HSK 2', 'HSK 3'];
      for (const lvl of levels) {
        const label = lvl === 'ALL' ? 'Tất cả' : lvl;
        fireEvent.click(screen.getByRole('button', { name: label }));

        // Probe 10 consecutive questions per level filter
        for (let step = 0; step < 10; step += 1) {
          expect(screen.getByText(/____/)).toBeInTheDocument();
          const optionButtons = screen
            .getAllByRole('button')
            .filter((btn) => btn.getAttribute('data-testid')?.startsWith('cloze-opt-'));
          expect(optionButtons).toHaveLength(4);

          const testIds = optionButtons.map((b) => b.getAttribute('data-testid'));
          expect(new Set(testIds).size).toBe(4);
          const texts = optionButtons.map((b) => b.textContent?.trim());
          expect(new Set(texts).size).toBe(4);

          fireEvent.click(optionButtons[0]);
          fireEvent.click(screen.getByRole('button', { name: /Câu tiếp theo/i }));
        }
      }
    }, 30000);

    it('Mistake Notebook deduplicates wrongCount and enforces the 100-entry cap', () => {
      const { result } = renderHook(() => useLearningProgress());

      // Log same mistake 3 times -> 1 row with wrongCount === 3
      act(() => {
        result.current.logMistake({
          kind: 'vocab',
          key: 'v-nihao',
          hanzi: '你好',
          pinyin: 'nǐ hǎo',
          meaning: 'Xin chào',
          prompt: 'Nghe chọn nghĩa: 你好',
          correctAnswer: '你好 (nǐ hǎo) — Xin chào',
        });
        result.current.logMistake({
          kind: 'vocab',
          key: ' v-nihao ',
          hanzi: '你好',
          pinyin: 'nǐ hǎo',
          meaning: 'Xin chào',
          prompt: 'Nghe chọn nghĩa: 你好',
          correctAnswer: '你好 (nǐ hǎo) — Xin chào',
        });
        result.current.logMistake({
          kind: 'vocab',
          key: 'v-nihao',
          hanzi: '你好',
          pinyin: 'nǐ hǎo',
          meaning: 'Xin chào',
          prompt: 'Nghe chọn nghĩa: 你好',
          correctAnswer: '你好 (nǐ hǎo) — Xin chào',
        });
      });

      expect(result.current.progress.mistakes).toHaveLength(1);
      expect(result.current.progress.mistakes?.[0].wrongCount).toBe(3);

      // Log 110 unique mistakes -> capped at 100
      act(() => {
        for (let i = 0; i < 110; i += 1) {
          result.current.logMistake({
            kind: 'quiz',
            key: `q-${i}`,
            prompt: `Question ${i}`,
            correctAnswer: `Answer ${i}`,
          });
        }
      });

      expect(result.current.progress.mistakes).toHaveLength(100);
      expect(result.current.progress.mistakes?.some((m) => m.id === 'quiz:q-109')).toBe(true);

      // Render Mistake Notebook in PracticeArena
      render(
        <PracticeArena
          progress={{
            ...result.current.progress,
          }}
          onReviewSrsCard={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          preservedContext={{
            mode: 'mistakes',
            levelFilter: 'ALL',
            queueFilter: 'due',
            cardIndex: 0,
            flipped: false,
          }}
        />,
      );

      expect(screen.getByText(/Sổ tay Lỗi sai \(100\)/i)).toBeInTheDocument();
    });

    it('WritingStudio handles QuotaExceededError in hanngu_stroke_cache_v1 without touching hanngu_studio_progress_v1 and validates non-Hanzi input', async () => {
      const user = userEvent.setup();
      const progressSnapshot = JSON.stringify({ xp: 777, curriculumSchemaVersion: 2 });
      localStorage.setItem(STORAGE_KEY, progressSnapshot);
      localStorage.setItem(
        STROKE_CACHE_KEY,
        JSON.stringify({
          order: ['一'],
          entries: { '一': { strokes: ['M 0 0'], medians: [[[0, 0]]] } },
        }),
      );

      const originalSetItem = Storage.prototype.setItem;
      let quotaThrown = false;
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key: string,
        value: string,
      ) {
        if (key === STROKE_CACHE_KEY) {
          const parsed = JSON.parse(value) as { order: string[] };
          if (parsed.order.length > 1) {
            quotaThrown = true;
            throw new DOMException('QuotaExceededError', 'QuotaExceededError');
          }
        }
        return originalSetItem.call(this, key, value);
      });

      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve(
            new Response(
              JSON.stringify({
                strokes: ['M 10 10 L 90 90'],
                medians: [[[10, 10], [90, 90]]],
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            ),
          ),
        ),
      );

      render(
        <WritingStudio
          initialChar="好"
          speechRate={0.85}
          practicedHanzi={[]}
          onMarkHanziPracticed={vi.fn()}
        />,
      );

      await waitFor(() => {
        expect(quotaThrown).toBe(true);
      });

      // hanngu_studio_progress_v1 must be 100% untouched
      expect(localStorage.getItem(STORAGE_KEY)).toBe(progressSnapshot);
      // Oldest entry '一' evicted, newest '好' cached
      const cache = JSON.parse(localStorage.getItem(STROKE_CACHE_KEY)!) as {
        order: string[];
        entries: Record<string, unknown>;
      };
      expect(cache.order).toEqual(['好']);
      expect(cache.entries['一']).toBeUndefined();

      // Non-Hanzi guard (whitespace, punctuation, Latin)
      const input = screen.getByTestId('custom-hanzi-input');
      for (const badInput of ['   ', 'abc', '123!@#']) {
        await user.clear(input);
        await user.type(input, badInput);
        await user.click(screen.getByTestId('custom-hanzi-submit'));
        expect(screen.getByTestId('custom-hanzi-error')).toBeInTheDocument();
      }
    });

    it('LessonsView emits updated context even after restoreToken increments with identical context values', async () => {
      const user = userEvent.setup();
      const onContextChange = vi.fn();
      const sameCtx = {
        levelFilter: 'ALL' as const,
        selectedLessonId: 'lesson-1',
        activeLessonTab: 'vocab' as const,
        expandedVocabIds: {},
        quizAnswers: {},
        flashcardIndex: 0,
        flashcardFlipped: false,
        flashcardShuffled: false,
      };

      const { rerender } = render(
        <LessonsView
          selectedLessonId="lesson-1"
          onSelectLesson={vi.fn()}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkLessonCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          onContextChange={onContextChange}
          restoreToken={0}
          preservedContext={sameCtx}
        />,
      );

      rerender(
        <LessonsView
          selectedLessonId="lesson-1"
          onSelectLesson={vi.fn()}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkLessonCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          onContextChange={onContextChange}
          restoreToken={1}
          preservedContext={{ ...sameCtx }}
        />,
      );

      onContextChange.mockClear();
      await user.click(screen.getByRole('button', { name: /2\. Hội thoại/i }));
      expect(onContextChange).toHaveBeenCalledWith(
        expect.objectContaining({ activeLessonTab: 'dialogue' }),
      );
    });

    it('LessonsView and ReadingView resync cleanly on rapid restoreToken / popstate transitions while mounted', async () => {
      // 1. Standalone LessonsView restoreToken resync while staying mounted
      const onSelectLesson = vi.fn();
      const { rerender: rerenderLessons, unmount: unmountLessons } = render(
        <LessonsView
          selectedLessonId="lesson-1"
          onSelectLesson={onSelectLesson}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkLessonCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          restoreToken={0}
          preservedContext={{
            levelFilter: 'HSK 1',
            selectedLessonId: 'lesson-1',
            activeLessonTab: 'dialogue',
            expandedVocabIds: {},
            quizAnswers: {},
            flashcardIndex: 0,
            flashcardFlipped: false,
            flashcardShuffled: false,
          }}
        />,
      );
      expect(screen.getByText(/Bài 1 · HSK 1/i)).toBeInTheDocument();

      // Simulate rapid popstate restoring back to catalog with HSK 2 filter
      rerenderLessons(
        <LessonsView
          selectedLessonId={null}
          onSelectLesson={onSelectLesson}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkLessonCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          restoreToken={1}
          preservedContext={{
            levelFilter: 'HSK 2',
            selectedLessonId: null,
            activeLessonTab: 'vocab',
            expandedVocabIds: {},
            quizAnswers: {},
            flashcardIndex: 0,
            flashcardFlipped: false,
            flashcardShuffled: false,
          }}
        />,
      );

      await waitFor(() => {
        expect(screen.getByText(/0 \/ 12 bài/i)).toBeInTheDocument();
      });

      // Rapid second restoreToken jump back into lesson-2 grammar tab
      rerenderLessons(
        <LessonsView
          selectedLessonId="lesson-2"
          onSelectLesson={onSelectLesson}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkLessonCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          restoreToken={2}
          preservedContext={{
            levelFilter: 'HSK 1',
            selectedLessonId: 'lesson-2',
            activeLessonTab: 'grammar',
            expandedVocabIds: {},
            quizAnswers: {},
            flashcardIndex: 0,
            flashcardFlipped: false,
            flashcardShuffled: false,
          }}
        />,
      );
      expect(await screen.findByText(/Bài 2 · HSK 1/i)).toBeInTheDocument();
      unmountLessons();

      // 2. Standalone ReadingView restoreToken resync while mounted
      const onSelectPassage = vi.fn();
      const { rerender: rerenderReading, unmount: unmountReading } = render(
        <ReadingView
          selectedPassageId="read-hsk1-1"
          onSelectPassage={onSelectPassage}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkReadingCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          onUpdatePreferences={vi.fn()}
          restoreToken={0}
          preservedContext={{
            levelFilter: 'HSK 1',
            selectedPassageId: 'read-hsk1-1',
            flashcardIdx: 0,
            pinyinOverride: null,
            showTranslation: true,
            showGrammarNotes: true,
            selectedToken: null,
            quizAnswers: {},
          }}
        />,
      );
      expect(screen.getAllByText(/Xin chào, tôi là sinh viên Việt Nam/i).length).toBeGreaterThan(0);

      // Rapid restoreToken -> back to catalog with HSK 3 filter
      rerenderReading(
        <ReadingView
          selectedPassageId={null}
          onSelectPassage={onSelectPassage}
          progress={makeProgress()}
          onToggleMasteredVocab={vi.fn()}
          onMarkReadingCompleted={vi.fn()}
          onAddXp={vi.fn()}
          onOpenWritingChar={vi.fn()}
          onUpdatePreferences={vi.fn()}
          restoreToken={1}
          preservedContext={{
            levelFilter: 'HSK 3',
            selectedPassageId: null,
            flashcardIdx: 0,
            pinyinOverride: null,
            showTranslation: true,
            showGrammarNotes: true,
            selectedToken: null,
            quizAnswers: {},
          }}
        />,
      );

      await waitFor(() => {
        expect(screen.getByTestId('reading-card-read-hsk3-1')).toBeInTheDocument();
        expect(screen.queryByTestId('reading-card-read-hsk1-1')).not.toBeInTheDocument();
      });
      unmountReading();

      // 3. Full App rapid popstate transitions across sequential #/lesson/{N}
      vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
      const user = userEvent.setup();
      render(<App />);
      expect(
        await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
      ).toBeInTheDocument();
      expect(screen.getByText(/Bài 1 \/ 15/i)).toBeInTheDocument();

      await user.click(screen.getByTestId('next-lesson-btn'));
      expect(
      await screen.findByRole('heading', { level: 1, name: '我叫李文' }),
    ).toBeInTheDocument();

      await user.click(screen.getByTestId('lesson-step-5'));
      expect(
      await screen.findByRole('heading', { level: 1, name: '我今天休息' }),
    ).toBeInTheDocument();

      // Dispatch rapid popstate events across Lesson 2 -> Lesson 1 and hash fallback #/lesson/15
      act(() => {
        window.dispatchEvent(
          new PopStateEvent('popstate', {
            state: { lessonNumber: 2, pushedByApp: true },
          }),
        );
        window.dispatchEvent(
          new PopStateEvent('popstate', {
            state: { lessonNumber: 1, pushedByApp: false },
          }),
        );
      });
      expect(
        await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
      ).toBeInTheDocument();
      expect(screen.getByTestId('lesson-step-1')).toHaveAttribute('aria-current', 'step');

      act(() => {
        window.location.hash = '#/lesson/15';
        window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
      });
      expect(
      await screen.findByRole('heading', { level: 1, name: '大兴机场见！' }),
    ).toBeInTheDocument();
      expect(screen.getByText(/Bài 15 \/ 15/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 4. CURRICULUM CROSS-CHECK (ALL 623+ WORDS, 37 LESSONS, 9 READINGS, 3 EXAMS)
  // =========================================================================
  describe('4. Curriculum Cross-Check', () => {
    it('validates tones.length vs Hanzi length, example.hanzi.includes(item.hanzi), and QuizQuestion bounds across all data', () => {
      expect(VOCAB_DATA.length).toBeGreaterThanOrEqual(623);

      const toneMismatches: string[] = [];
      const exampleMismatches: string[] = [];

      for (const item of VOCAB_DATA) {
        const hanziOnly = Array.from(item.hanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
        if (item.tones.length !== hanziOnly.length) {
          toneMismatches.push(
            `${item.id} (${item.hanzi}): tones=${JSON.stringify(item.tones)} vs hanziLen=${hanziOnly.length}`,
          );
        }
        if (!item.example.hanzi.includes(item.hanzi)) {
          exampleMismatches.push(
            `${item.id} (${item.hanzi}) not in example "${item.example.hanzi}"`,
          );
        }
      }

      expect(toneMismatches, `Tone length mismatches:\n${toneMismatches.join('\n')}`).toEqual([]);
      expect(exampleMismatches, `Example containment mismatches:\n${exampleMismatches.join('\n')}`).toEqual([]);
      console.info(`[PROBE-4] Audited ${VOCAB_DATA.length} VocabItems, ${LESSONS_DATA.length} lessons, ${READING_PASSAGES.length} readings, ${HSK_MOCK_EXAMS.length} mock exams`);

      // All 37 lessons, 9 readings, 3 mock exams
      expect(LESSONS_DATA).toHaveLength(37);
      for (const lesson of LESSONS_DATA) {
        for (const q of lesson.quiz) {
          expect(q.options.length, `${lesson.id}/${q.id}`).toBeGreaterThanOrEqual(2);
          expect(q.correctIndex, `${lesson.id}/${q.id}`).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex, `${lesson.id}/${q.id}`).toBeLessThan(q.options.length);
        }
      }

      expect(READING_PASSAGES).toHaveLength(9);
      for (const passage of READING_PASSAGES) {
        for (const q of passage.quiz) {
          expect(q.options.length, `${passage.id}/${q.id}`).toBeGreaterThanOrEqual(2);
          expect(q.correctIndex, `${passage.id}/${q.id}`).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex, `${passage.id}/${q.id}`).toBeLessThan(q.options.length);
        }
      }

      expect(HSK_MOCK_EXAMS).toHaveLength(3);
      for (const exam of HSK_MOCK_EXAMS) {
        for (const q of exam.questions) {
          expect(q.options.length, `${exam.level}/${q.id}`).toBeGreaterThanOrEqual(2);
          expect(q.correctIndex, `${exam.level}/${q.id}`).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex, `${exam.level}/${q.id}`).toBeLessThan(q.options.length);
        }
      }
    });
  });
});
