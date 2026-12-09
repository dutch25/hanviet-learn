import { useCallback, useEffect, useState } from 'react';
import type { HskLevel, LearningProgress, SrsCardState, UserPreferences } from '../types/learning';

const STORAGE_KEY = 'hanngu_studio_progress_v1';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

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

function createDefaultProgress(): LearningProgress {
  const today = getTodayIso();
  return {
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
    practicedHanzi: [],
    srs: {},
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

const DEFAULT_PROGRESS: LearningProgress = createDefaultProgress();

function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    const today = getTodayIso();
    let streakDays = Math.max(1, Number(parsed.streakDays) || 1);
    const lastActive = typeof parsed.lastActiveDate === 'string' && parsed.lastActiveDate ? parsed.lastActiveDate : today;

    if (lastActive !== today) {
      const lastDate = new Date(`${lastActive}T00:00:00`);
      const todayDate = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streakDays += 1;
      } else if (diffDays > 1) {
        streakDays = 1;
      }
    }

    const dailyGoalXp = Math.max(1, Number(parsed.dailyGoalXp) || 50);
    const sameDay = parsed.dailyXpDate === today;
    const dailyXp = sameDay ? Math.max(0, Number(parsed.dailyXp) || 0) : 0;
    const totalReviews = Math.max(0, Number(parsed.totalReviews) || 0);

    const rawPrefs = (parsed.preferences ?? {}) as Partial<UserPreferences>;
    const theme = rawPrefs.theme === 'dark' ? 'dark' : 'light';
    const readingViewMode = rawPrefs.readingViewMode === 'flashcard' ? 'flashcard' : 'list';

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      xp: Math.max(0, Number(parsed.xp) || 0),
      streakDays,
      lastActiveDate: today,
      dailyGoalXp,
      dailyXp,
      dailyXpDate: today,
      totalReviews,
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...rawPrefs,
        theme,
        readingViewMode,
      },
      srs: parsed.srs && typeof parsed.srs === 'object' ? parsed.srs : {},
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      savedVocabIds: Array.isArray(parsed.savedVocabIds) ? parsed.savedVocabIds : [],
      hskBestScores:
        parsed.hskBestScores && typeof parsed.hskBestScores === 'object' ? parsed.hskBestScores : {},
      completedReadingIds: Array.isArray(parsed.completedReadingIds) ? parsed.completedReadingIds : [],
      masteredVocabIds: Array.isArray(parsed.masteredVocabIds) ? parsed.masteredVocabIds : [],
      practicedHanzi: Array.isArray(parsed.practicedHanzi) ? parsed.practicedHanzi : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

function withEarnedXp(prev: LearningProgress, earned: number): Pick<LearningProgress, 'xp' | 'dailyXp' | 'dailyXpDate' | 'lastActiveDate'> {
  const today = getTodayIso();
  const baseDailyXp = prev.dailyXpDate === today ? prev.dailyXp : 0;
  return {
    xp: prev.xp + earned,
    dailyXp: baseDailyXp + earned,
    dailyXpDate: today,
    lastActiveDate: today,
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

  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;
    setProgress((prev) => ({
      ...prev,
      ...withEarnedXp(prev, amount),
    }));
  }, []);

  const toggleMasteredVocab = useCallback((vocabId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredVocabIds.includes(vocabId);
      const nextMastered = exists
        ? prev.masteredVocabIds.filter((id) => id !== vocabId)
        : [...prev.masteredVocabIds, vocabId];
      return {
        ...prev,
        masteredVocabIds: nextMastered,
        ...(exists ? {} : withEarnedXp(prev, 10)),
      };
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
        ...withEarnedXp(prev, 50),
      };
    });
  }, []);

  const markReadingCompleted = useCallback((readingId: string) => {
    setProgress((prev) => {
      if (prev.completedReadingIds.includes(readingId)) return prev;
      return {
        ...prev,
        completedReadingIds: [...prev.completedReadingIds, readingId],
        ...withEarnedXp(prev, 30),
      };
    });
  }, []);

  const markHanziPracticed = useCallback((char: string) => {
    setProgress((prev) => {
      if (prev.practicedHanzi.includes(char)) {
        return {
          ...prev,
          ...withEarnedXp(prev, 5),
        };
      }
      return {
        ...prev,
        practicedHanzi: [...prev.practicedHanzi, char],
        ...withEarnedXp(prev, 15),
      };
    });
  }, []);

  const reviewSrsCard = useCallback((vocabId: string, rating: SrsRating) => {
    setProgress((prev) => {
      const updatedCard = computeSrsTransition(prev.srs[vocabId], rating, vocabId);
      const shouldMaster = (rating === 'good' || rating === 'easy') && !prev.masteredVocabIds.includes(vocabId);
      const nextMastered = shouldMaster ? [...prev.masteredVocabIds, vocabId] : prev.masteredVocabIds;
      const earned = rating === 'again' ? 3 : 8;

      return {
        ...prev,
        ...withEarnedXp(prev, earned),
        totalReviews: prev.totalReviews + 1,
        masteredVocabIds: nextMastered,
        srs: {
          ...prev.srs,
          [vocabId]: updatedCard,
        },
      };
    });
  }, []);

  const setDailyGoalXp = useCallback((goal: number) => {
    const safeGoal = Math.max(1, Math.round(Number(goal) || 50));
    setProgress((prev) => ({
      ...prev,
      dailyGoalXp: safeGoal,
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setProgress((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...patch,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const toggleSavedVocab = useCallback((vocabId: string) => {
    setProgress((prev) => {
      const exists = prev.savedVocabIds.includes(vocabId);
      const nextSaved = exists
        ? prev.savedVocabIds.filter((id) => id !== vocabId)
        : [...prev.savedVocabIds, vocabId];
      return {
        ...prev,
        savedVocabIds: nextSaved,
      };
    });
  }, []);

  const recordHskScore = useCallback((level: HskLevel, percentScore: number) => {
    setProgress((prev) => {
      const best = prev.hskBestScores[level] ?? 0;
      const xpReward = percentScore >= 60 ? 40 : 15;
      return {
        ...prev,
        xp: prev.xp + xpReward,
        dailyXp: prev.dailyXp + xpReward,
        lastActiveDate: getTodayIso(),
        hskBestScores: {
          ...prev.hskBestScores,
          [level]: Math.max(best, percentScore),
        },
      };
    });
  }, []);

  const exportProgressJson = useCallback((): string => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<LearningProgress>;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') {
        return false;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      setProgress(loadProgress());
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createDefaultProgress());
  }, []);

  return {
    progress,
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
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
