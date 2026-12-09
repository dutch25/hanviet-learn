import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useLearningProgress } from '../hooks/useLearningProgress';
import {
  generateDailyQuests,
  generateWeeklyQuests,
  getLocalDateKey,
  getLocalIsoWeekKey,
  getNextDateKey,
  getNextIsoWeekKey,
  getPreviousIsoWeekKey,
} from '../utils/quests';

const STORAGE_KEY = 'hanngu_studio_progress_v1';

describe('R2 Randomized Daily & Weekly Quest Engine', () => {
  it('generates 3 deterministic distinct-category daily quests per dateKey', () => {
    const first = generateDailyQuests('2026-12-09');
    const second = generateDailyQuests('2026-12-09');

    expect(first).toHaveLength(3);
    expect(first.map((q) => q.id)).toEqual(second.map((q) => q.id));
    expect(new Set(first.map((q) => q.category)).size).toBe(3);
    expect(new Set(first.map((q) => q.id)).size).toBe(3);
  });

  it('never repeats or overlaps >1 quest across 14 consecutive days', () => {
    const daySets: string[][] = [];
    let key = '2026-12-01';
    for (let i = 0; i < 14; i += 1) {
      const quests = generateDailyQuests(key);
      expect(quests).toHaveLength(3);
      expect(new Set(quests.map((q) => q.category)).size).toBe(3);
      daySets.push(quests.map((q) => q.id));
      key = getNextDateKey(key);
    }

    for (let i = 1; i < daySets.length; i += 1) {
      const prev = new Set(daySets[i - 1]);
      const curr = daySets[i];
      const overlap = curr.filter((id) => prev.has(id)).length;
      expect(overlap).toBeLessThanOrEqual(1);
      expect([...curr].sort()).not.toEqual([...daySets[i - 1]].sort());
    }

    const distinctSignatures = new Set(daySets.map((set) => [...set].sort().join('|')));
    expect(distinctSignatures.size).toBeGreaterThanOrEqual(6);
  });

  it('handles 53-week ISO year boundaries and never repeats across 8 consecutive weeks', () => {
    expect(getPreviousIsoWeekKey('2027-W01')).toBe('2026-W53');

    const weekSets: string[][] = [];
    let weekKey = '2026-W47';
    for (let i = 0; i < 8; i += 1) {
      const quests = generateWeeklyQuests(weekKey);
      expect(quests).toHaveLength(3);
      expect(new Set(quests.map((q) => q.category)).size).toBe(3);
      weekSets.push(quests.map((q) => q.id));
      weekKey = getNextIsoWeekKey(weekKey);
    }
    expect(weekKey).toBe('2027-W02');

    for (let i = 1; i < weekSets.length; i += 1) {
      const prev = new Set(weekSets[i - 1]);
      const curr = weekSets[i];
      const overlap = curr.filter((id) => prev.has(id)).length;
      expect(overlap).toBeLessThanOrEqual(1);
      expect([...curr].sort()).not.toEqual([...weekSets[i - 1]].sort());
    }
  });
});

describe('useLearningProgress — Quests, Rollover, Anti-farming & Schema Migration', () => {
  it('tracks quest progress across recordQuestActivity, markLessonCompleted, reviewSrsCard, and recordHskScore', () => {
    const { result } = renderHook(() => useLearningProgress());

    act(() => {
      result.current.recordQuestActivity('pinyin_drills', 2);
      result.current.markLessonCompleted('lesson-1');
      result.current.reviewSrsCard('v-nihao', 'good');
      result.current.recordHskScore('HSK 1', 80);
    });

    const dailyCounters = result.current.progress.questState?.daily.counters;
    const weeklyCounters = result.current.progress.questState?.weekly.counters;

    expect(dailyCounters?.pinyin_drills).toBe(2);
    expect(dailyCounters?.lessons_completed).toBe(1);
    expect(dailyCounters?.srs_reviews).toBe(1);
    expect(dailyCounters?.mock_tests).toBe(1);
    expect(weeklyCounters?.mock_tests).toBe(1);

    // 50 (lesson) + 8 (srs good) + 40 (HSK >=60%) = 98 XP
    expect(result.current.progress.dailyXp).toBe(98);
    expect(result.current.progress.xp).toBe(98);
    expect(dailyCounters?.xp).toBe(98);
    expect(weeklyCounters?.xp).toBe(98);
  });

  it('prevents vocab_mastered anti-farming when toggling off/on in the same period', () => {
    const { result } = renderHook(() => useLearningProgress());

    act(() => {
      result.current.toggleMasteredVocab('v-nihao');
    });
    expect(result.current.progress.xp).toBe(10);
    expect(result.current.progress.questState?.daily.counters.vocab_mastered).toBe(1);

    // Toggle off and back on in the same day -> must NOT grant duplicate XP or quest count
    act(() => {
      result.current.toggleMasteredVocab('v-nihao');
    });
    act(() => {
      result.current.toggleMasteredVocab('v-nihao');
    });

    expect(result.current.progress.masteredVocabIds).toContain('v-nihao');
    expect(result.current.progress.xp).toBe(10);
    expect(result.current.progress.questState?.daily.counters.vocab_mastered).toBe(1);
    expect(result.current.progress.questState?.weekly.counters.vocab_mastered).toBe(1);
  });

  it('claims completed quest rewards idempotently', () => {
    const { result } = renderHook(() => useLearningProgress());
    const targetQuest = result.current.dailyQuests[0];

    // Cannot claim before reaching target
    act(() => {
      result.current.claimQuestReward('daily', targetQuest.id);
    });
    expect(result.current.progress.questState?.daily.claimedIds).not.toContain(targetQuest.id);

    // Fulfill target
    act(() => {
      result.current.recordQuestActivity(targetQuest.metric, targetQuest.target);
    });
    const xpBeforeClaim = result.current.progress.xp;

    act(() => {
      result.current.claimQuestReward('daily', targetQuest.id);
    });
    expect(result.current.progress.xp).toBe(xpBeforeClaim + targetQuest.rewardXp);
    expect(result.current.progress.questState?.daily.claimedIds).toContain(targetQuest.id);

    // Second claim must be a no-op
    act(() => {
      result.current.claimQuestReward('daily', targetQuest.id);
    });
    expect(result.current.progress.xp).toBe(xpBeforeClaim + targetQuest.rewardXp);
  });

  it('rolls over dailyXp and quest periods on new date/week and focus resume', () => {
    const todayKey = getLocalDateKey();
    const weekKey = getLocalIsoWeekKey();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        curriculumSchemaVersion: 2,
        xp: 200,
        streakDays: 3,
        lastActiveDate: '2026-01-01',
        dailyGoalXp: 50,
        dailyXp: 45,
        dailyXpDate: '2026-01-01',
        totalReviews: 10,
        completedLessonIds: [],
        completedReadingIds: [],
        masteredVocabIds: [],
        savedVocabIds: [],
        hskBestScores: {},
        questState: {
          daily: {
            periodKey: '2026-01-01',
            counters: { xp: 45, srs_reviews: 5 },
            claimedIds: ['dq-xp-50'],
          },
          weekly: {
            periodKey: '2026-W01',
            counters: { xp: 100 },
            claimedIds: [],
          },
        },
        mistakes: [],
        practicedHanzi: [],
        srs: {},
      }),
    );

    const { result } = renderHook(() => useLearningProgress());

    expect(result.current.progress.dailyXp).toBe(0);
    expect(result.current.progress.dailyXpDate).toBe(todayKey);
    expect(result.current.progress.questState?.daily.periodKey).toBe(todayKey);
    expect(result.current.progress.questState?.daily.counters).toEqual({});
    expect(result.current.progress.questState?.weekly.periodKey).toBe(weekKey);
    expect(result.current.progress.questState?.weekly.counters).toEqual({});

    // Simulate midnight passing while app is mounted and window regains focus
    vi.useFakeTimers();
    const futureDate = new Date(Date.now() + 2 * 86_400_000);
    vi.setSystemTime(futureDate);
    act(() => {
      result.current.addXp(25);
    });
    expect(result.current.progress.dailyXp).toBe(25);

    const nextDay = new Date(futureDate.getTime() + 86_400_000);
    vi.setSystemTime(nextDay);
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });

    expect(result.current.progress.dailyXp).toBe(0);
    expect(result.current.progress.questState?.daily.periodKey).toBe(getLocalDateKey(nextDay));
    vi.useRealTimers();
  });

  it('migrates curriculumSchemaVersion 1 lessons, v-yi-san, and legacy dailyQuests cleanly', () => {
    const todayKey = getLocalDateKey();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        xp: 120,
        streakDays: 2,
        lastActiveDate: todayKey,
        dailyGoalXp: 50,
        dailyXp: 30,
        dailyXpDate: todayKey,
        totalReviews: 5,
        completedLessonIds: ['lesson-1', 'lesson-5', 'lesson-6', 'lesson-7', 'lesson-8'],
        completedReadingIds: [],
        masteredVocabIds: ['v-nihao', 'v-yi-san'],
        savedVocabIds: ['v-yi-san'],
        hskBestScores: {},
        dailyQuests: {
          date: todayKey,
          reviewsToday: 4,
          readingsToday: 1,
          practiceToday: 3,
        },
        practicedHanzi: [],
        srs: {
          'v-yi-san': {
            vocabId: 'v-yi-san',
            ease: 2.5,
            intervalDays: 3,
            repetitions: 2,
            nextReviewAt: 123456,
          },
        },
      }),
    );

    const { result } = renderHook(() => useLearningProgress());

    expect(result.current.progress.curriculumSchemaVersion).toBe(2);
    expect(result.current.progress.completedLessonIds).toEqual([
      'lesson-1',
      'lesson-19',
      'lesson-18',
      'lesson-25',
      'lesson-28',
    ]);
    expect(result.current.progress.masteredVocabIds).toEqual(['v-nihao', 'v-yi']);
    expect(result.current.progress.savedVocabIds).toEqual(['v-yi']);
    expect(result.current.progress.srs['v-yi']).toMatchObject({
      vocabId: 'v-yi',
      intervalDays: 3,
      repetitions: 2,
    });
    expect(result.current.progress.srs['v-yi-san']).toBeUndefined();

    const counters = result.current.progress.questState?.daily.counters;
    expect(counters?.srs_reviews).toBe(4);
    expect(counters?.readings_completed).toBe(1);
    expect(counters?.quiz_correct).toBe(3);
    expect(counters?.xp).toBe(30);
  });
});
