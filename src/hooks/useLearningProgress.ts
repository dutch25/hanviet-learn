import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  HskLevel,
  LearningProgress,
  MistakeEntry,
  MistakeInput,
  MistakeKind,
  QuestMetric,
  QuestPeriodState,
  QuestProgressItem,
  QuestScope,
  QuestState,
  SrsCardState,
  UserPreferences,
} from '../types/learning';
import {
  buildQuestProgressItems,
  generateDailyQuests,
  generateWeeklyQuests,
  getDateSerial,
  getLocalDateKey,
  getLocalIsoWeekKey,
} from '../utils/quests';

const STORAGE_KEY = 'hanngu_studio_progress_v1';
const CURRICULUM_SCHEMA_VERSION = 2;
const MAX_MISTAKES = 100;

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

const LEGACY_LESSON_REMAP: Record<string, string> = {
  'lesson-5': 'lesson-19',
  'lesson-6': 'lesson-18',
  'lesson-7': 'lesson-25',
  'lesson-8': 'lesson-28',
};

const LEGACY_VOCAB_REMAP: Record<string, string> = {
  'v-yi-san': 'v-yi',
};

const VALID_QUEST_METRICS = new Set<QuestMetric>([
  'xp',
  'srs_reviews',
  'vocab_mastered',
  'lessons_completed',
  'readings_completed',
  'hanzi_practiced',
  'pinyin_drills',
  'quiz_correct',
  'mock_tests',
  'dict_lookups',
]);

const VALID_HSK_LEVELS: HskLevel[] = ['HSK 1', 'HSK 2', 'HSK 3'];
const VALID_MISTAKE_KINDS = new Set<MistakeKind>(['vocab', 'quiz', 'pinyin']);

export function computeSrsTransition(
  existing: SrsCardState | undefined,
  rating: SrsRating,
  vocabId: string,
  nowMs: number = Date.now()
): SrsCardState {
  const base: SrsCardState = existing ?? {
    vocabId,
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: nowMs,
  };

  let ease = base.ease;
  let repetitions = base.repetitions;
  let intervalDays = base.intervalDays;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0;
    ease = Math.max(1.3, ease - 0.2);
  } else if (rating === 'hard') {
    repetitions = Math.max(1, repetitions + 1);
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2 || 1));
    ease = Math.max(1.3, ease - 0.15);
  } else if (rating === 'good') {
    repetitions += 1;
    intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(intervalDays * ease);
  } else {
    repetitions += 1;
    intervalDays = repetitions === 1 ? 4 : Math.round((intervalDays || 2) * ease * 1.3);
    ease = Math.min(3.0, ease + 0.15);
  }

  const nextReviewAt =
    rating === 'again'
      ? nowMs + 5 * 60 * 1000 // 5 minutes
      : nowMs + intervalDays * 24 * 60 * 60 * 1000;

  return {
    vocabId,
    ease,
    intervalDays,
    repetitions,
    nextReviewAt,
    lastRating: rating,
  };
}

function formatSrsInterval(rating: SrsRating, intervalDays: number): string {
  if (rating === 'again' || intervalDays <= 0) {
    return '5 phút';
  }
  return `${intervalDays} ngày`;
}

export function getSrsIntervalPreviews(existing?: SrsCardState): Record<SrsRating, string> {
  const id = existing?.vocabId ?? '__preview__';
  const ratings: SrsRating[] = ['again', 'hard', 'good', 'easy'];
  const previews = {} as Record<SrsRating, string>;
  for (const rating of ratings) {
    const next = computeSrsTransition(existing, rating, id, 0);
    previews[rating] = formatSrsInterval(rating, next.intervalDays);
  }
  return previews;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  showPinyin: true,
  toneColors: true,
  speechRate: 0.85,
  showHanViet: true,
  theme: 'light',
  readingViewMode: 'list',
};

function createPeriodState(periodKey: string): QuestPeriodState {
  return {
    periodKey,
    counters: {},
    claimedIds: [],
    rewardedVocabIds: [],
  };
}

function createDefaultProgress(now: Date = new Date()): LearningProgress {
  const today = getLocalDateKey(now);
  const weekKey = getLocalIsoWeekKey(now);
  return {
    curriculumSchemaVersion: CURRICULUM_SCHEMA_VERSION,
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
      daily: createPeriodState(today),
      weekly: createPeriodState(weekKey),
    },
    mistakes: [],
    practicedHanzi: [],
    srs: {},
    lessonNotes: {},
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeCounters(raw: unknown): Partial<Record<QuestMetric, number>> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Partial<Record<QuestMetric, number>> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_QUEST_METRICS.has(key as QuestMetric)) continue;
    const num = Number(value);
    if (Number.isFinite(num) && num > 0) {
      out[key as QuestMetric] = num;
    }
  }
  return out;
}

function sanitizePeriodState(raw: unknown, expectedPeriodKey: string): QuestPeriodState {
  if (!raw || typeof raw !== 'object') {
    return createPeriodState(expectedPeriodKey);
  }
  const obj = raw as Partial<QuestPeriodState>;
  if (obj.periodKey !== expectedPeriodKey) {
    return createPeriodState(expectedPeriodKey);
  }
  return {
    periodKey: expectedPeriodKey,
    counters: sanitizeCounters(obj.counters),
    claimedIds: sanitizeStringArray(obj.claimedIds),
    rewardedVocabIds: sanitizeStringArray(obj.rewardedVocabIds),
  };
}

function sanitizeMistakes(raw: unknown): MistakeEntry[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, MistakeEntry>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const m = item as Partial<MistakeEntry>;
    if (
      typeof m.id !== 'string' ||
      !m.id.trim() ||
      !VALID_MISTAKE_KINDS.has(m.kind as MistakeKind) ||
      typeof m.prompt !== 'string' ||
      typeof m.correctAnswer !== 'string'
    ) {
      continue;
    }
    const entry: MistakeEntry = {
      id: m.id.trim(),
      kind: m.kind as MistakeKind,
      ...(typeof m.hanzi === 'string' && m.hanzi ? { hanzi: m.hanzi } : {}),
      ...(typeof m.pinyin === 'string' && m.pinyin ? { pinyin: m.pinyin } : {}),
      ...(typeof m.meaning === 'string' && m.meaning ? { meaning: m.meaning } : {}),
      prompt: m.prompt,
      correctAnswer: m.correctAnswer,
      wrongCount: Math.max(1, Math.round(Number(m.wrongCount) || 1)),
      lastMissedAt:
        typeof m.lastMissedAt === 'number' && Number.isFinite(m.lastMissedAt)
          ? m.lastMissedAt
          : Date.now(),
    };
    const existing = byId.get(entry.id);
    if (!existing || entry.lastMissedAt >= existing.lastMissedAt) {
      byId.set(entry.id, entry);
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => b.lastMissedAt - a.lastMissedAt)
    .slice(0, MAX_MISTAKES);
}

function sanitizeSrsRecord(raw: unknown, applyLegacyRemap: boolean): Record<string, SrsCardState> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, SrsCardState> = {};
  const source = raw as Record<string, unknown>;

  for (const [key, value] of Object.entries(source)) {
    if (!value || typeof value !== 'object') continue;
    const card = value as Partial<SrsCardState>;
    const mappedId = applyLegacyRemap ? (LEGACY_VOCAB_REMAP[key] ?? key) : key;
    if (applyLegacyRemap && key === 'v-yi-san' && source['v-yi']) {
      // Preserve v-yi's own SRS record if both exist
      continue;
    }
    const ease = Number(card.ease);
    const intervalDays = Number(card.intervalDays);
    const repetitions = Number(card.repetitions);
    const nextReviewAt = Number(card.nextReviewAt);

    out[mappedId] = {
      vocabId: mappedId,
      ease: Number.isFinite(ease) ? Math.max(1.3, ease) : 2.5,
      intervalDays: Number.isFinite(intervalDays) ? Math.max(0, intervalDays) : 0,
      repetitions: Number.isFinite(repetitions) ? Math.max(0, repetitions) : 0,
      nextReviewAt: Number.isFinite(nextReviewAt) ? nextReviewAt : Date.now(),
      ...(card.lastRating && ['again', 'hard', 'good', 'easy'].includes(card.lastRating)
        ? { lastRating: card.lastRating }
        : {}),
    };
  }

  return out;
}

function sanitizeLessonNotes(raw: unknown, applyLegacyRemap: boolean): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  const source = raw as Record<string, unknown>;

  for (const [key, value] of Object.entries(source)) {
    if (
      typeof key !== 'string' ||
      !key.trim() ||
      key === '__proto__' ||
      key === 'constructor' ||
      key === 'prototype' ||
      typeof value !== 'string' ||
      !value.trim()
    ) {
      continue;
    }
    const mappedKey = applyLegacyRemap ? (LEGACY_LESSON_REMAP[key] ?? key) : key;
    if (
      applyLegacyRemap &&
      mappedKey !== key &&
      typeof source[mappedKey] === 'string' &&
      (source[mappedKey] as string).trim()
    ) {
      continue;
    }
    out[mappedKey] = value;
  }

  return out;
}

function diffDateKeys(fromKey: string, toKey: string): number | null {
  const fromSerial = getDateSerial(fromKey);
  const toSerial = getDateSerial(toKey);
  if (fromSerial === null || toSerial === null) return null;
  return toSerial - fromSerial;
}

export function syncQuestPeriods(prev: LearningProgress, now: Date = new Date()): LearningProgress {
  const today = getLocalDateKey(now);
  const weekKey = getLocalIsoWeekKey(now);

  const alreadySynced =
    prev.curriculumSchemaVersion === CURRICULUM_SCHEMA_VERSION &&
    prev.lastActiveDate === today &&
    prev.dailyXpDate === today &&
    prev.questState?.daily?.periodKey === today &&
    prev.questState?.weekly?.periodKey === weekKey &&
    Array.isArray(prev.mistakes);

  if (alreadySynced) {
    return prev;
  }

  let streakDays = Math.max(1, Number(prev.streakDays) || 1);
  if (prev.lastActiveDate && prev.lastActiveDate !== today) {
    const diff = diffDateKeys(prev.lastActiveDate, today);
    if (diff === 1) {
      streakDays += 1;
    } else if (diff !== null && diff > 1) {
      streakDays = 1;
    }
  }

  const dailyXp = prev.dailyXpDate === today ? Math.max(0, Number(prev.dailyXp) || 0) : 0;
  const daily = sanitizePeriodState(prev.questState?.daily, today);
  const weekly = sanitizePeriodState(prev.questState?.weekly, weekKey);

  return {
    ...prev,
    curriculumSchemaVersion: CURRICULUM_SCHEMA_VERSION,
    streakDays,
    lastActiveDate: today,
    dailyXp,
    dailyXpDate: today,
    questState: { daily, weekly },
    mistakes: sanitizeMistakes(prev.mistakes),
  };
}

function normalizeLoadedProgress(
  parsed: Partial<LearningProgress>,
  now: Date = new Date()
): LearningProgress {
  const today = getLocalDateKey(now);
  const weekKey = getLocalIsoWeekKey(now);
  const needsMigration = parsed.curriculumSchemaVersion !== CURRICULUM_SCHEMA_VERSION;

  let streakDays = Math.max(1, Number(parsed.streakDays) || 1);
  const lastActive =
    typeof parsed.lastActiveDate === 'string' && getDateSerial(parsed.lastActiveDate) !== null
      ? parsed.lastActiveDate
      : today;

  if (lastActive !== today) {
    const diffDays = diffDateKeys(lastActive, today);
    if (diffDays === 1) {
      streakDays += 1;
    } else if (diffDays !== null && diffDays > 1) {
      streakDays = 1;
    }
  }

  const dailyGoalXp = Math.max(1, Number(parsed.dailyGoalXp) || 50);
  const sameDay = parsed.dailyXpDate === today;
  const dailyXp = sameDay ? Math.max(0, Number(parsed.dailyXp) || 0) : 0;
  const totalReviews = Math.max(0, Number(parsed.totalReviews) || 0);

  const rawPrefs = (parsed.preferences && typeof parsed.preferences === 'object'
    ? parsed.preferences
    : {}) as Partial<UserPreferences>;
  const theme = rawPrefs.theme === 'dark' ? 'dark' : 'light';
  const readingViewMode = rawPrefs.readingViewMode === 'flashcard' ? 'flashcard' : 'list';

  const rawCompletedLessons = sanitizeStringArray(parsed.completedLessonIds);
  const completedLessonIds = needsMigration
    ? Array.from(new Set(rawCompletedLessons.map((id) => LEGACY_LESSON_REMAP[id] ?? id)))
    : rawCompletedLessons;

  const rawMasteredVocab = sanitizeStringArray(parsed.masteredVocabIds);
  const masteredVocabIds = needsMigration
    ? Array.from(new Set(rawMasteredVocab.map((id) => LEGACY_VOCAB_REMAP[id] ?? id)))
    : rawMasteredVocab;

  const rawSavedVocab = sanitizeStringArray(parsed.savedVocabIds);
  const savedVocabIds = needsMigration
    ? Array.from(new Set(rawSavedVocab.map((id) => LEGACY_VOCAB_REMAP[id] ?? id)))
    : rawSavedVocab;

  const srs = sanitizeSrsRecord(parsed.srs, needsMigration);
  const lessonNotes = sanitizeLessonNotes(parsed.lessonNotes, needsMigration);

  const hskBestScores: Partial<Record<HskLevel, number>> = {};
  if (parsed.hskBestScores && typeof parsed.hskBestScores === 'object') {
    for (const lvl of VALID_HSK_LEVELS) {
      const val = Number((parsed.hskBestScores as Partial<Record<HskLevel, unknown>>)[lvl]);
      if (Number.isFinite(val) && val >= 0) {
        hskBestScores[lvl] = Math.min(100, val);
      }
    }
  }

  const daily = sanitizePeriodState(parsed.questState?.daily, today);
  const weekly = sanitizePeriodState(parsed.questState?.weekly, weekKey);

  // Migrate legacy dailyQuests counters for same day
  if (parsed.dailyQuests && typeof parsed.dailyQuests === 'object' && parsed.dailyQuests.date === today) {
    const legacyReviews = Math.max(0, Number(parsed.dailyQuests.reviewsToday) || 0);
    const legacyReadings = Math.max(0, Number(parsed.dailyQuests.readingsToday) || 0);
    const legacyPractice = Math.max(0, Number(parsed.dailyQuests.practiceToday) || 0);

    if (legacyReviews > 0) {
      daily.counters.srs_reviews = Math.max(daily.counters.srs_reviews ?? 0, legacyReviews);
      weekly.counters.srs_reviews = Math.max(weekly.counters.srs_reviews ?? 0, legacyReviews);
    }
    if (legacyReadings > 0) {
      daily.counters.readings_completed = Math.max(
        daily.counters.readings_completed ?? 0,
        legacyReadings
      );
      weekly.counters.readings_completed = Math.max(
        weekly.counters.readings_completed ?? 0,
        legacyReadings
      );
    }
    if (legacyPractice > 0) {
      daily.counters.quiz_correct = Math.max(daily.counters.quiz_correct ?? 0, legacyPractice);
      weekly.counters.quiz_correct = Math.max(weekly.counters.quiz_correct ?? 0, legacyPractice);
    }
  }

  if (sameDay && dailyXp > 0 && !parsed.questState?.daily) {
    daily.counters.xp = Math.max(daily.counters.xp ?? 0, dailyXp);
    weekly.counters.xp = Math.max(weekly.counters.xp ?? 0, dailyXp);
  }

  return {
    curriculumSchemaVersion: CURRICULUM_SCHEMA_VERSION,
    xp: Math.max(0, Number(parsed.xp) || 0),
    streakDays,
    lastActiveDate: today,
    dailyGoalXp,
    dailyXp,
    dailyXpDate: today,
    totalReviews,
    completedLessonIds,
    completedReadingIds: sanitizeStringArray(parsed.completedReadingIds),
    masteredVocabIds,
    savedVocabIds,
    hskBestScores,
    questState: { daily, weekly },
    mistakes: sanitizeMistakes(parsed.mistakes),
    practicedHanzi: sanitizeStringArray(parsed.practicedHanzi),
    srs,
    lessonNotes,
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...rawPrefs,
      showPinyin:
        typeof rawPrefs.showPinyin === 'boolean' ? rawPrefs.showPinyin : DEFAULT_PREFERENCES.showPinyin,
      toneColors:
        typeof rawPrefs.toneColors === 'boolean' ? rawPrefs.toneColors : DEFAULT_PREFERENCES.toneColors,
      showHanViet:
        typeof rawPrefs.showHanViet === 'boolean'
          ? rawPrefs.showHanViet
          : DEFAULT_PREFERENCES.showHanViet,
      speechRate:
        typeof rawPrefs.speechRate === 'number' && Number.isFinite(rawPrefs.speechRate)
          ? rawPrefs.speechRate
          : DEFAULT_PREFERENCES.speechRate,
      theme,
      readingViewMode,
    },
  };
}

function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    if (!parsed || typeof parsed !== 'object') return createDefaultProgress();
    return syncQuestPeriods(normalizeLoadedProgress(parsed));
  } catch {
    return createDefaultProgress();
  }
}

function incrementQuestCounters(
  questState: QuestState,
  metric: QuestMetric,
  delta: number
): QuestState {
  if (delta <= 0) return questState;
  return {
    daily: {
      ...questState.daily,
      counters: {
        ...questState.daily.counters,
        [metric]: (questState.daily.counters[metric] ?? 0) + delta,
      },
    },
    weekly: {
      ...questState.weekly,
      counters: {
        ...questState.weekly.counters,
        [metric]: (questState.weekly.counters[metric] ?? 0) + delta,
      },
    },
  };
}

function recordVocabMasteredQuest(questState: QuestState, vocabId: string): QuestState {
  const dailyRewarded = questState.daily.rewardedVocabIds ?? [];
  const weeklyRewarded = questState.weekly.rewardedVocabIds ?? [];

  const nextDaily = dailyRewarded.includes(vocabId)
    ? questState.daily
    : {
        ...questState.daily,
        counters: {
          ...questState.daily.counters,
          vocab_mastered: (questState.daily.counters.vocab_mastered ?? 0) + 1,
        },
        rewardedVocabIds: [...dailyRewarded, vocabId],
      };

  const nextWeekly = weeklyRewarded.includes(vocabId)
    ? questState.weekly
    : {
        ...questState.weekly,
        counters: {
          ...questState.weekly.counters,
          vocab_mastered: (questState.weekly.counters.vocab_mastered ?? 0) + 1,
        },
        rewardedVocabIds: [...weeklyRewarded, vocabId],
      };

  return { daily: nextDaily, weekly: nextWeekly };
}

function withEarnedXp(
  prev: LearningProgress,
  earned: number,
  now: Date = new Date()
): Pick<LearningProgress, 'xp' | 'dailyXp' | 'dailyXpDate' | 'lastActiveDate' | 'questState'> {
  const today = getLocalDateKey(now);
  const weekKey = getLocalIsoWeekKey(now);
  const baseDailyXp = prev.dailyXpDate === today ? prev.dailyXp : 0;
  const baseQuestState: QuestState = prev.questState ?? {
    daily: createPeriodState(today),
    weekly: createPeriodState(weekKey),
  };
  const safeEarned = Math.max(0, earned);

  return {
    xp: prev.xp + safeEarned,
    dailyXp: baseDailyXp + safeEarned,
    dailyXpDate: today,
    lastActiveDate: today,
    questState: incrementQuestCounters(baseQuestState, 'xp', safeEarned),
  };
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const isDark = progress.preferences.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = progress.preferences.theme;
  }, [progress.preferences.theme]);

  // Roll over daily/weekly quest periods & dailyXp on resume (critical for iOS WKWebView overnight suspension)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const handleResume = () => {
      setProgress((prev) => syncQuestPeriods(prev));
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleResume();
      }
    };
    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const dailyQuests: QuestProgressItem[] = useMemo(() => {
    const todayKey = getLocalDateKey();
    const dailyState =
      progress.questState?.daily.periodKey === todayKey
        ? progress.questState.daily
        : createPeriodState(todayKey);
    return buildQuestProgressItems(generateDailyQuests(dailyState.periodKey), dailyState);
  }, [progress.questState]);

  const weeklyQuests: QuestProgressItem[] = useMemo(() => {
    const weekKey = getLocalIsoWeekKey();
    const weeklyState =
      progress.questState?.weekly.periodKey === weekKey
        ? progress.questState.weekly
        : createPeriodState(weekKey);
    return buildQuestProgressItems(generateWeeklyQuests(weeklyState.periodKey), weeklyState);
  }, [progress.questState]);

  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      return {
        ...synced,
        ...withEarnedXp(synced, amount),
      };
    });
  }, []);

  const toggleMasteredVocab = useCallback((vocabId: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const exists = synced.masteredVocabIds.includes(vocabId);
      const nextMastered = exists
        ? synced.masteredVocabIds.filter((id) => id !== vocabId)
        : [...synced.masteredVocabIds, vocabId];

      if (exists) {
        return {
          ...synced,
          masteredVocabIds: nextMastered,
        };
      }

      const questState = synced.questState!;
      const alreadyRewardedDaily = (questState.daily.rewardedVocabIds ?? []).includes(vocabId);
      const nextQuestState = recordVocabMasteredQuest(questState, vocabId);

      if (alreadyRewardedDaily) {
        return {
          ...synced,
          masteredVocabIds: nextMastered,
          questState: nextQuestState,
        };
      }

      return {
        ...synced,
        masteredVocabIds: nextMastered,
        ...withEarnedXp({ ...synced, questState: nextQuestState }, 10),
      };
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      if (synced.completedLessonIds.includes(lessonId)) return synced;
      const nextQuestState = incrementQuestCounters(synced.questState!, 'lessons_completed', 1);
      return {
        ...synced,
        completedLessonIds: [...synced.completedLessonIds, lessonId],
        ...withEarnedXp({ ...synced, questState: nextQuestState }, 50),
      };
    });
  }, []);

  const markReadingCompleted = useCallback((readingId: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      if (synced.completedReadingIds.includes(readingId)) return synced;
      const nextQuestState = incrementQuestCounters(synced.questState!, 'readings_completed', 1);
      return {
        ...synced,
        completedReadingIds: [...synced.completedReadingIds, readingId],
        ...withEarnedXp({ ...synced, questState: nextQuestState }, 30),
      };
    });
  }, []);

  const markHanziPracticed = useCallback((char: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const alreadyPracticed = synced.practicedHanzi.includes(char);
      const nextQuestState = incrementQuestCounters(synced.questState!, 'hanzi_practiced', 1);
      const xpReward = alreadyPracticed ? 5 : 15;
      return {
        ...synced,
        practicedHanzi: alreadyPracticed ? synced.practicedHanzi : [...synced.practicedHanzi, char],
        ...withEarnedXp({ ...synced, questState: nextQuestState }, xpReward),
      };
    });
  }, []);

  const reviewSrsCard = useCallback((vocabId: string, rating: SrsRating) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const updatedCard = computeSrsTransition(synced.srs[vocabId], rating, vocabId);
      const shouldMaster =
        (rating === 'good' || rating === 'easy') && !synced.masteredVocabIds.includes(vocabId);
      const nextMastered = shouldMaster
        ? [...synced.masteredVocabIds, vocabId]
        : synced.masteredVocabIds;
      const earned = rating === 'again' ? 3 : 8;

      let nextQuestState = incrementQuestCounters(synced.questState!, 'srs_reviews', 1);
      if (shouldMaster) {
        nextQuestState = recordVocabMasteredQuest(nextQuestState, vocabId);
      }

      return {
        ...synced,
        ...withEarnedXp({ ...synced, questState: nextQuestState }, earned),
        totalReviews: synced.totalReviews + 1,
        masteredVocabIds: nextMastered,
        srs: {
          ...synced.srs,
          [vocabId]: updatedCard,
        },
      };
    });
  }, []);

  const setDailyGoalXp = useCallback((goal: number) => {
    const safeGoal = Math.max(1, Math.round(Number(goal) || 50));
    setProgress((prev) => ({
      ...syncQuestPeriods(prev),
      dailyGoalXp: safeGoal,
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      return {
        ...synced,
        preferences: {
          ...synced.preferences,
          ...patch,
        },
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      return {
        ...synced,
        preferences: {
          ...synced.preferences,
          theme: synced.preferences.theme === 'dark' ? 'light' : 'dark',
        },
      };
    });
  }, []);

  const toggleSavedVocab = useCallback((vocabId: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const exists = synced.savedVocabIds.includes(vocabId);
      const nextSaved = exists
        ? synced.savedVocabIds.filter((id) => id !== vocabId)
        : [...synced.savedVocabIds, vocabId];
      return {
        ...synced,
        savedVocabIds: nextSaved,
      };
    });
  }, []);

  const recordHskScore = useCallback((level: HskLevel, percentScore: number) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const best = synced.hskBestScores[level] ?? 0;
      const xpReward = percentScore >= 60 ? 40 : 15;
      const nextQuestState = incrementQuestCounters(synced.questState!, 'mock_tests', 1);
      return {
        ...synced,
        ...withEarnedXp({ ...synced, questState: nextQuestState }, xpReward),
        hskBestScores: {
          ...synced.hskBestScores,
          [level]: Math.max(best, percentScore),
        },
      };
    });
  }, []);

  const recordQuestActivity = useCallback((metric: QuestMetric, delta = 1) => {
    const safeDelta = Math.round(Number(delta) || 0);
    if (safeDelta <= 0) return;
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      if (metric === 'xp') {
        return {
          ...synced,
          ...withEarnedXp(synced, safeDelta),
        };
      }
      return {
        ...synced,
        questState: incrementQuestCounters(synced.questState!, metric, safeDelta),
      };
    });
  }, []);

  const claimQuestReward = useCallback((scope: QuestScope, questId: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const questState = synced.questState!;
      const period = questState[scope];
      const templates =
        scope === 'daily'
          ? generateDailyQuests(period.periodKey)
          : generateWeeklyQuests(period.periodKey);
      const quest = templates.find((q) => q.id === questId);
      if (!quest) return synced;

      const current = period.counters[quest.metric] ?? 0;
      if (current < quest.target || period.claimedIds.includes(quest.id)) {
        return synced;
      }

      const updatedPeriod: QuestPeriodState = {
        ...period,
        claimedIds: [...period.claimedIds, quest.id],
      };
      const nextQuestState: QuestState = {
        ...questState,
        [scope]: updatedPeriod,
      };

      return {
        ...synced,
        ...withEarnedXp({ ...synced, questState: nextQuestState }, quest.rewardXp),
      };
    });
  }, []);

  const logMistake = useCallback((entry: MistakeInput) => {
    const normalizedKey = entry.key.trim();
    if (!normalizedKey) return;
    const mistakeId = `${entry.kind}:${normalizedKey}`;
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const existingList = synced.mistakes ?? [];
      const existing = existingList.find((m) => m.id === mistakeId);
      const nowMs = Date.now();
      const updatedEntry: MistakeEntry = {
        id: mistakeId,
        kind: entry.kind,
        ...(entry.hanzi ? { hanzi: entry.hanzi } : {}),
        ...(entry.pinyin ? { pinyin: entry.pinyin } : {}),
        ...(entry.meaning ? { meaning: entry.meaning } : {}),
        prompt: entry.prompt,
        correctAnswer: entry.correctAnswer,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        lastMissedAt: nowMs,
      };
      const filtered = existingList.filter((m) => m.id !== mistakeId);
      const nextMistakes = [updatedEntry, ...filtered]
        .sort((a, b) => b.lastMissedAt - a.lastMissedAt)
        .slice(0, MAX_MISTAKES);

      return {
        ...synced,
        mistakes: nextMistakes,
      };
    });
  }, []);

  const clearMistake = useCallback((id: string) => {
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      return {
        ...synced,
        mistakes: (synced.mistakes ?? []).filter((m) => m.id !== id),
      };
    });
  }, []);

  const clearAllMistakes = useCallback(() => {
    setProgress((prev) => ({
      ...syncQuestPeriods(prev),
      mistakes: [],
    }));
  }, []);

  const exportProgressJson = useCallback((): string => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<LearningProgress>;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number' || !Number.isFinite(parsed.xp)) {
        return false;
      }
      const normalized = syncQuestPeriods(normalizeLoadedProgress(parsed));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      setProgress(normalized);
      return true;
    } catch {
      return false;
    }
  }, []);

  const saveLessonNote = useCallback((noteKey: string, content: string) => {
    const cleanKey = noteKey.trim();
    if (!cleanKey || cleanKey === '__proto__' || cleanKey === 'constructor' || cleanKey === 'prototype') {
      return;
    }
    setProgress((prev) => {
      const synced = syncQuestPeriods(prev);
      const nextNotes = { ...(synced.lessonNotes ?? {}) };
      const trimmed = content.trim();
      if (!trimmed) {
        delete nextNotes[cleanKey];
      } else {
        nextNotes[cleanKey] = content;
      }
      return {
        ...synced,
        lessonNotes: nextNotes,
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(syncQuestPeriods(createDefaultProgress()));
  }, []);

  return {
    progress,
    dailyQuests,
    weeklyQuests,
    addXp,
    toggleMasteredVocab,
    toggleSavedVocab,
    markLessonCompleted,
    markReadingCompleted,
    markHanziPracticed,
    reviewSrsCard,
    recordHskScore,
    setDailyGoalXp,
    updatePreferences,
    toggleTheme,
    claimQuestReward,
    recordQuestActivity,
    logMistake,
    clearMistake,
    clearAllMistakes,
    saveLessonNote,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
