import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { DictionaryView } from './components/DictionaryView';
import { GrammarBasicsView } from './components/GrammarBasicsView';
import { HskMockTestView } from './components/HskMockTestView';
import { LessonsView } from './components/LessonsView';
import { PinyinToneLab } from './components/PinyinToneLab';
import { PracticeArena } from './components/PracticeArena';
import { QuickLookupModal } from './components/QuickLookupModal';
import { QuestBoard } from './components/QuestBoard';
import { isSfxEnabled, playFeedbackSound, setSfxEnabled } from './utils/soundFeedback';
import { RadicalsView } from './components/RadicalsView';
import { ReadingView } from './components/ReadingView';
import { WritingStudio } from './components/WritingStudio';
import { LESSONS_DATA } from './data/lessonsData';
import { READING_PASSAGES } from './data/readingData';
import { VOCAB_DATA } from './data/vocabData';
import { useLearningProgress } from './hooks/useLearningProgress';
import { initOtaUpdater } from './utils/otaUpdater';
import type { NavTab } from './types/learning';
import type {
  BackBarAction,
  DictionaryViewContext,
  LessonsViewContext,
  NavStackEntry,
  PinyinViewContext,
  PracticeViewContext,
  RadicalsViewContext,
  ReadingViewContext,
  ViewContextStore,
} from './types/navigation';

interface AppRoute {
  tab: NavTab;
  lessonId: string | null;
  readingId: string | null;
  char: string | null;
}

interface HistoryPayload {
  route: AppRoute;
  navDepth: number;
  pushedByApp: boolean;
}

const VALID_TABS: NavTab[] = [
  'dashboard',
  'pinyin',
  'radicals',
  'grammar',
  'lessons',
  'reading',
  'writing',
  'practice',
  'hsktest',
  'dictionary',
];

const LESSON_SUBTAB_LABELS: Record<LessonsViewContext['activeLessonTab'], string> = {
  vocab: 'Từ vựng',
  dialogue: 'Hội thoại',
  grammar: 'Ngữ pháp',
  practice: 'Luyện tập',
};

function getScrollTop(): number {
  if (typeof window === 'undefined') return 0;
  return Math.max(
    window.scrollY || 0,
    document.documentElement?.scrollTop || 0,
    document.body?.scrollTop || 0,
  );
}

function setScrollTop(y: number): void {
  if (typeof window === 'undefined') return;
  const target = Math.max(0, y);
  window.scrollTo({ top: target, behavior: 'auto' });
  if (document.documentElement) {
    document.documentElement.scrollTop = target;
  }
  if (document.body) {
    document.body.scrollTop = target;
  }
}

function restoreScrollAfterRender(scrollTop: number): void {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      setScrollTop(scrollTop);
    });
  });
}

function cloneSnapshots(store?: ViewContextStore): ViewContextStore {
  if (!store) return {};
  if (typeof structuredClone === 'function') {
    return structuredClone(store);
  }
  return JSON.parse(JSON.stringify(store)) as ViewContextStore;
}

function getContextualSourceLabel(
  tab: NavTab,
  lessonId: string | null,
  readingId: string | null,
  snapshot?: ViewContextStore,
): string {
  switch (tab) {
    case 'dashboard':
      return 'Quay lại Trang chủ';
    case 'quests':
      return 'Quay lại Nhiệm vụ';
    case 'more':
      return 'Quay lại Thêm';
    case 'pinyin':
      return 'Quay lại Pinyin';
    case 'radicals':
      return 'Quay lại Bộ thủ';
    case 'grammar':
      return 'Quay lại Ngữ pháp';
    case 'lessons': {
      const effectiveLessonId = lessonId ?? snapshot?.lessons?.selectedLessonId ?? null;
      if (effectiveLessonId) {
        const lesson = LESSONS_DATA.find((l) => l.id === effectiveLessonId);
        const subTab = snapshot?.lessons?.activeLessonTab;
        const subTabLabel = subTab ? LESSON_SUBTAB_LABELS[subTab] : 'Từ vựng';
        if (lesson) {
          return `Quay lại Bài ${lesson.number} · ${subTabLabel}`;
        }
      }
      return 'Danh sách bài học';
    }
    case 'reading': {
      const effectiveReadingId = readingId ?? snapshot?.reading?.selectedPassageId ?? null;
      if (effectiveReadingId) {
        const passage = READING_PASSAGES.find((p) => p.id === effectiveReadingId);
        if (passage) {
          return `Quay lại Bài đọc · ${passage.level}`;
        }
      }
      return 'Danh sách bài đọc';
    }
    case 'writing':
      return 'Quay lại Tập viết';
    case 'practice':
      return 'Quay lại Ôn tập';
    case 'hsktest':
      return 'Quay lại Thi thử HSK';
    case 'dictionary':
      return 'Quay lại Từ điển';
  }
}

function buildHash(route: AppRoute): string {
  let hash = `#/${route.tab}`;
  if (route.tab === 'lessons' && route.lessonId) hash += `/${route.lessonId}`;
  if (route.tab === 'reading' && route.readingId) hash += `/${route.readingId}`;
  if (route.tab === 'writing' && route.char) hash += `/${encodeURIComponent(route.char)}`;
  return hash;
}

function readRouteFromHash(): AppRoute {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/');
  const tab = (VALID_TABS as string[]).includes(parts[0]) ? (parts[0] as NavTab) : 'dashboard';
  const extra = parts[1] ? decodeURIComponent(parts[1]) : null;
  return {
    tab,
    lessonId: tab === 'lessons' ? extra : null,
    readingId: tab === 'reading' ? extra : null,
    char: tab === 'writing' ? extra : null,
  };
}

export function App() {
  const {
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
    claimQuestReward,
    recordQuestActivity,
    logMistake,
    clearMistake,
    clearAllMistakes,
    saveLessonNote,
    exportProgressJson,
    importProgressJson,
  } = useLearningProgress();

  const [initialRoute] = useState(() => readRouteFromHash());
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [selectedLessonId, setSelectedLessonIdState] = useState<string | null>(initialRoute.lessonId);
  const [selectedReadingId, setSelectedReadingIdState] = useState<string | null>(initialRoute.readingId);
  const [writingChar, setWritingChar] = useState<string>(initialRoute.char ?? '好');
  const [quickLookupOpen, setQuickLookupOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());

  const routeRef = useRef<AppRoute>(initialRoute);
  const writingCharRef = useRef<string>(initialRoute.char ?? '好');
  const viewSnapshotsRef = useRef<ViewContextStore>({});
  const [restoredSnapshots, setRestoredSnapshots] = useState<ViewContextStore>({});
  const [restoreToken, setRestoreToken] = useState(0);
  const [navStack, setNavStack] = useState<NavStackEntry[]>([]);
  const navStackRef = useRef<NavStackEntry[]>([]);
  const readingCatalogScrollTopRef = useRef<number>(0);

  const applyRouteState = useCallback((route: AppRoute) => {
    routeRef.current = route;
    setActiveTab(route.tab);
    setSelectedLessonIdState(route.lessonId);
    setSelectedReadingIdState(route.readingId ?? null);
    if (route.char) {
      writingCharRef.current = route.char;
      setWritingChar(route.char);
    }
  }, []);

  // Notify CapacitorUpdater that the current bundle booted cleanly
  useEffect(() => {
    void initOtaUpdater();
  }, []);

  // Global Ctrl/Cmd+K shortcut for Quick Lookup Modal
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickLookupOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Sync with browser Back / Forward & iOS edge-swipe popstate
  useEffect(() => {
    const rawCurrentState = window.history.state as Partial<HistoryPayload> | AppRoute | null;
    if (!rawCurrentState || !('route' in rawCurrentState)) {
      const payload: HistoryPayload = {
        route: initialRoute,
        navDepth: 0,
        pushedByApp: false,
      };
      window.history.replaceState(payload, '', buildHash(initialRoute));
    }

    const onPopState = (event: PopStateEvent) => {
      const rawState = event.state as Partial<HistoryPayload> | AppRoute | null;
      const stateRoute: AppRoute | undefined =
        rawState && 'route' in rawState && rawState.route
          ? rawState.route
          : rawState && 'tab' in rawState && rawState.tab
            ? (rawState as AppRoute)
            : undefined;
      const targetDepth =
        rawState && 'navDepth' in rawState && typeof rawState.navDepth === 'number'
          ? Math.max(0, rawState.navDepth)
          : 0;

      const stack = navStackRef.current;
      if (stack.length > targetDepth) {
        const entry = stack[targetDepth];
        const nextLength = targetDepth;
        navStackRef.current = stack.slice(0, nextLength);
        setNavStack((prev) => prev.slice(0, nextLength));

        viewSnapshotsRef.current = cloneSnapshots(entry.snapshot);
        setRestoredSnapshots(cloneSnapshots(entry.snapshot));
        setRestoreToken((prev) => prev + 1);

        const entryRoute: AppRoute = {
          tab: entry.tab,
          lessonId: entry.lessonId ?? null,
          readingId: entry.readingId ?? null,
          char: entry.char ?? null,
        };
        const restoredRoute: AppRoute =
          stateRoute && stateRoute.tab === entry.tab ? stateRoute : entryRoute;
        applyRouteState(restoredRoute);
        restoreScrollAfterRender(entry.scrollTop);
        return;
      }

      const route: AppRoute = stateRoute ?? readRouteFromHash();
      setRestoreToken((prev) => prev + 1);
      applyRouteState(route);
      setScrollTop(0);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyRouteState, initialRoute]);

  const handleLessonsContextChange = useCallback((ctx: LessonsViewContext) => {
    viewSnapshotsRef.current.lessons = ctx;
  }, []);

  const handleDictionaryContextChange = useCallback((ctx: DictionaryViewContext) => {
    viewSnapshotsRef.current.dictionary = ctx;
  }, []);

  const handleReadingContextChange = useCallback((ctx: ReadingViewContext) => {
    viewSnapshotsRef.current.reading = ctx;
  }, []);

  const handleRadicalsContextChange = useCallback((ctx: RadicalsViewContext) => {
    viewSnapshotsRef.current.radicals = ctx;
  }, []);

  const handlePinyinContextChange = useCallback((ctx: PinyinViewContext) => {
    viewSnapshotsRef.current.pinyin = ctx;
  }, []);

  const handlePracticeContextChange = useCallback((ctx: PracticeViewContext) => {
    viewSnapshotsRef.current.practice = ctx;
  }, []);

  const pushNavigate = useCallback(
    (
      nextRoutePatch: Partial<AppRoute>,
      nextSnapshotsPatch?: (store: ViewContextStore) => void,
    ) => {
      const current = routeRef.current;
      const snapshot = cloneSnapshots(viewSnapshotsRef.current);
      const entry: NavStackEntry = {
        tab: current.tab,
        label: getContextualSourceLabel(current.tab, current.lessonId, current.readingId, snapshot),
        scrollTop: getScrollTop(),
        lessonId: current.lessonId,
        readingId: current.readingId,
        char: current.tab === 'writing' ? writingCharRef.current : current.char,
        snapshot,
        pushedToHistory: true,
      };

      if (nextSnapshotsPatch) {
        nextSnapshotsPatch(viewSnapshotsRef.current);
      }
      setRestoredSnapshots(cloneSnapshots(viewSnapshotsRef.current));

      const nextStack = [...navStackRef.current, entry];
      navStackRef.current = nextStack;
      setNavStack((prev) => [...prev, entry]);

      const nextRoute: AppRoute = {
        tab: nextRoutePatch.tab ?? current.tab,
        lessonId: nextRoutePatch.lessonId !== undefined ? nextRoutePatch.lessonId : null,
        readingId: nextRoutePatch.readingId !== undefined ? nextRoutePatch.readingId : null,
        char: nextRoutePatch.char !== undefined ? nextRoutePatch.char : null,
      };

      applyRouteState(nextRoute);

      if (typeof window !== 'undefined') {
        const payload: HistoryPayload = {
          route: nextRoute,
          navDepth: nextStack.length,
          pushedByApp: true,
        };
        window.history.pushState(payload, '', buildHash(nextRoute));
      }

      setScrollTop(0);
    },
    [applyRouteState],
  );

  const handleTabChange = useCallback(
    (tab: NavTab) => {
      const current = routeRef.current;
      const resetLessonsToCatalog = tab === 'lessons' && current.tab === 'lessons';
      const resetReadingToCatalog = tab === 'reading' && current.tab === 'reading';

      if (resetLessonsToCatalog && viewSnapshotsRef.current.lessons) {
        viewSnapshotsRef.current.lessons = {
          ...viewSnapshotsRef.current.lessons,
          selectedLessonId: null,
        };
      }
      if (resetReadingToCatalog && viewSnapshotsRef.current.reading) {
        viewSnapshotsRef.current.reading = {
          ...viewSnapshotsRef.current.reading,
          selectedPassageId: null,
        };
      }

      navStackRef.current = [];
      setNavStack([]);
      setRestoredSnapshots(cloneSnapshots(viewSnapshotsRef.current));

      const nextLessonId =
        tab === 'lessons'
          ? resetLessonsToCatalog
            ? null
            : current.tab === 'lessons'
              ? current.lessonId
              : (viewSnapshotsRef.current.lessons?.selectedLessonId ?? null)
          : null;

      const nextReadingId =
        tab === 'reading'
          ? resetReadingToCatalog
            ? null
            : current.tab === 'reading'
              ? current.readingId
              : (viewSnapshotsRef.current.reading?.selectedPassageId ?? null)
          : null;

      const nextRoute: AppRoute = {
        tab,
        lessonId: nextLessonId,
        readingId: nextReadingId,
        char: tab === 'writing' ? writingCharRef.current : null,
      };

      applyRouteState(nextRoute);

      if (typeof window !== 'undefined') {
        const payload: HistoryPayload = {
          route: nextRoute,
          navDepth: 0,
          pushedByApp: true,
        };
        window.history.replaceState(payload, '', buildHash(nextRoute));
      }

      setScrollTop(0);
    },
    [applyRouteState],
  );

  const handleBack = useCallback(() => {
    const stack = navStackRef.current;
    const top = stack[stack.length - 1];

    if (top?.pushedToHistory && typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }

    if (top) {
      const nextStack = stack.slice(0, -1);
      navStackRef.current = nextStack;
      setNavStack((prev) => prev.slice(0, -1));

      viewSnapshotsRef.current = cloneSnapshots(top.snapshot);
      setRestoredSnapshots(cloneSnapshots(top.snapshot));
      setRestoreToken((prev) => prev + 1);

      const restoredRoute: AppRoute = {
        tab: top.tab,
        lessonId: top.lessonId ?? null,
        readingId: top.readingId ?? null,
        char: top.char ?? null,
      };
      applyRouteState(restoredRoute);

      if (typeof window !== 'undefined') {
        const payload: HistoryPayload = {
          route: restoredRoute,
          navDepth: nextStack.length,
          pushedByApp: false,
        };
        window.history.replaceState(payload, '', buildHash(restoredRoute));
      }

      restoreScrollAfterRender(top.scrollTop);
      return;
    }

    handleTabChange('dashboard');
  }, [applyRouteState, handleTabChange]);

  const setSelectedLessonId = useCallback(
    (lessonId: string | null) => {
      const current = routeRef.current;

      if (current.lessonId === null && lessonId !== null) {
        pushNavigate({ tab: 'lessons', lessonId, readingId: null, char: null }, (store) => {
          if (!store.lessons || store.lessons.selectedLessonId !== lessonId) {
            store.lessons = {
              levelFilter: store.lessons?.levelFilter ?? 'ALL',
              selectedLessonId: lessonId,
              activeLessonTab: 'vocab',
              expandedVocabIds: {},
              quizAnswers: {},
              flashcardIndex: 0,
              flashcardFlipped: false,
              flashcardShuffled: false,
            };
          }
        });
        return;
      }

      const stack = navStackRef.current;
      const top = stack[stack.length - 1];
      if (lessonId === null && top?.tab === 'lessons' && !top.lessonId) {
        handleBack();
        return;
      }

      const nextRoute: AppRoute = {
        tab: 'lessons',
        lessonId,
        readingId: null,
        char: null,
      };
      applyRouteState(nextRoute);

      if (viewSnapshotsRef.current.lessons) {
        viewSnapshotsRef.current.lessons = {
          ...viewSnapshotsRef.current.lessons,
          selectedLessonId: lessonId,
        };
      }

      if (typeof window !== 'undefined') {
        const payload: HistoryPayload = {
          route: nextRoute,
          navDepth: navStackRef.current.length,
          pushedByApp: true,
        };
        window.history.replaceState(payload, '', buildHash(nextRoute));
      }

      if (lessonId !== null) {
        setScrollTop(0);
      }
    },
    [applyRouteState, handleBack, pushNavigate],
  );

  const setSelectedReadingId = useCallback(
    (readingId: string | null) => {
      const current = routeRef.current;

      if (current.readingId === null && readingId !== null) {
        readingCatalogScrollTopRef.current = getScrollTop();
        pushNavigate({ tab: 'reading', lessonId: null, readingId, char: null }, (store) => {
          if (!store.reading || store.reading.selectedPassageId !== readingId) {
            store.reading = {
              levelFilter: store.reading?.levelFilter ?? 'ALL',
              selectedPassageId: readingId,
              flashcardIdx: 0,
              pinyinOverride: store.reading?.pinyinOverride ?? null,
              showTranslation: store.reading?.showTranslation ?? true,
              showGrammarNotes: store.reading?.showGrammarNotes ?? true,
              selectedToken: null,
              quizAnswers: {},
            };
          }
        });
        return;
      }

      const stack = navStackRef.current;
      const top = stack[stack.length - 1];
      if (readingId === null && top?.tab === 'reading' && !top.readingId) {
        handleBack();
        return;
      }

      const returningToCatalog = current.readingId !== null && readingId === null;

      const nextRoute: AppRoute = {
        tab: 'reading',
        lessonId: null,
        readingId,
        char: null,
      };
      applyRouteState(nextRoute);

      if (viewSnapshotsRef.current.reading) {
        viewSnapshotsRef.current.reading = {
          ...viewSnapshotsRef.current.reading,
          selectedPassageId: readingId,
        };
      }

      if (typeof window !== 'undefined') {
        const payload: HistoryPayload = {
          route: nextRoute,
          navDepth: navStackRef.current.length,
          pushedByApp: true,
        };
        window.history.replaceState(payload, '', buildHash(nextRoute));
      }

      if (returningToCatalog) {
        restoreScrollAfterRender(readingCatalogScrollTopRef.current);
      } else if (readingId !== null) {
        setScrollTop(0);
      }
    },
    [applyRouteState, handleBack, pushNavigate],
  );

  const handleOpenLesson = useCallback(
    (lessonId: string) => {
      pushNavigate({ tab: 'lessons', lessonId, readingId: null, char: null }, (store) => {
        if (!store.lessons || store.lessons.selectedLessonId !== lessonId) {
          store.lessons = {
            levelFilter: store.lessons?.levelFilter ?? 'ALL',
            selectedLessonId: lessonId,
            activeLessonTab: 'vocab',
            expandedVocabIds: {},
            quizAnswers: {},
            flashcardIndex: 0,
            flashcardFlipped: false,
            flashcardShuffled: false,
          };
        }
      });
    },
    [pushNavigate],
  );

  const handleOpenWritingChar = useCallback(
    (char: string) => {
      pushNavigate({ tab: 'writing', lessonId: null, readingId: null, char });
    },
    [pushNavigate],
  );

  const handleDashboardNavigate = useCallback(
    (tab: NavTab) => {
      if (tab === 'dashboard') {
        handleTabChange('dashboard');
        return;
      }
      pushNavigate({
        tab,
        lessonId: null,
        readingId: null,
        char: tab === 'writing' ? writingCharRef.current : null,
      });
    },
    [handleTabChange, pushNavigate],
  );

  const handleTrackQuickLookup = useCallback(() => {
    recordQuestActivity('dict_lookups', 1);
  }, [recordQuestActivity]);

  const topStackEntry = navStack[navStack.length - 1];
  const currentBackAction: BackBarAction | undefined = topStackEntry
    ? {
        label: topStackEntry.label,
        onBack: () => handleBack(),
      }
    : undefined;

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={handleTabChange}
      xp={progress.xp}
      streakDays={progress.streakDays}
      masteredCount={progress.masteredVocabIds.length}
      totalVocab={VOCAB_DATA.length}
      preferences={progress.preferences}
      onUpdatePreferences={updatePreferences}
      onOpenQuickLookup={() => setQuickLookupOpen(true)}
    >
      <div key={activeTab} className="animate-page-enter">
      {activeTab === 'dashboard' && (
        <DashboardView
          progress={progress}
          dailyQuests={dailyQuests}
          weeklyQuests={weeklyQuests}
          onClaimQuest={claimQuestReward}
          onNavigate={handleDashboardNavigate}
          onOpenLesson={handleOpenLesson}
          onOpenWritingChar={handleOpenWritingChar}
          onOpenDictionaryWord={(hanzi) => {
            viewSnapshotsRef.current.dictionary = {
              ...(viewSnapshotsRef.current.dictionary ?? {
                levelFilter: 'ALL',
                savedOnly: false,
                selectedRadical: null,
                showRadicalPicker: false,
                expandedIds: {},
                flashcardIndex: 0,
                flashcardFlipped: false,
              }),
              query: hanzi,
            };
            setRestoredSnapshots((prev) => ({
              ...prev,
              dictionary: viewSnapshotsRef.current.dictionary,
            }));
            setRestoreToken((t) => t + 1);
            handleTabChange('dictionary');
          }}
          onSetDailyGoalXp={setDailyGoalXp}
          onExportProgress={exportProgressJson}
          onImportProgress={importProgressJson}
        />
      )}

      {activeTab === 'pinyin' && (
        <PinyinToneLab
          speechRate={progress.preferences.speechRate}
          backAction={currentBackAction}
          preservedContext={restoredSnapshots.pinyin}
          onContextChange={handlePinyinContextChange}
          restoreToken={restoreToken}
          onTrackActivity={recordQuestActivity}
          onLogMistake={logMistake}
          onSaveLessonNote={saveLessonNote}
        />
      )}

      {activeTab === 'radicals' && (
        <RadicalsView
          speechRate={progress.preferences.speechRate}
          onOpenWritingChar={handleOpenWritingChar}
          readingViewMode={progress.preferences.readingViewMode}
          onUpdatePreferences={updatePreferences}
          backAction={currentBackAction}
          preservedContext={restoredSnapshots.radicals}
          onContextChange={handleRadicalsContextChange}
          restoreToken={restoreToken}
        />
      )}

      {activeTab === 'grammar' && (
        <GrammarBasicsView
          preferences={progress.preferences}
          backAction={currentBackAction}
        />
      )}

      {activeTab === 'lessons' && (
        <LessonsView
          selectedLessonId={selectedLessonId}
          onSelectLesson={setSelectedLessonId}
          progress={progress}
          onToggleMasteredVocab={toggleMasteredVocab}
          onMarkLessonCompleted={markLessonCompleted}
          onAddXp={addXp}
          onOpenWritingChar={handleOpenWritingChar}
          onUpdatePreferences={updatePreferences}
          backAction={currentBackAction}
          preservedContext={restoredSnapshots.lessons}
          onContextChange={handleLessonsContextChange}
          restoreToken={restoreToken}
          onTrackActivity={recordQuestActivity}
          onLogMistake={logMistake}
          onSaveLessonNote={saveLessonNote}
        />
      )}

      {activeTab === 'reading' && (
        <ReadingView
          selectedPassageId={selectedReadingId}
          onSelectPassage={setSelectedReadingId}
          progress={progress}
          onToggleMasteredVocab={toggleMasteredVocab}
          onMarkReadingCompleted={markReadingCompleted}
          onAddXp={addXp}
          onOpenWritingChar={handleOpenWritingChar}
          onUpdatePreferences={updatePreferences}
          backAction={currentBackAction}
          preservedContext={restoredSnapshots.reading}
          onContextChange={handleReadingContextChange}
          restoreToken={restoreToken}
          onTrackActivity={recordQuestActivity}
          onLogMistake={logMistake}
          onSaveLessonNote={saveLessonNote}
        />
      )}

      {activeTab === 'writing' && (
        <WritingStudio
          key={writingChar}
          initialChar={writingChar}
          speechRate={progress.preferences.speechRate}
          practicedHanzi={progress.practicedHanzi}
          onMarkHanziPracticed={markHanziPracticed}
          theme={progress.preferences.theme}
          backAction={
            topStackEntry
              ? {
                  label: topStackEntry.label,
                  onBack: () => handleBack(),
                }
              : {
                  label: 'Về Trang chủ',
                  onBack: () => handleTabChange('dashboard'),
                }
          }
          onNavigate={handleTabChange}
        />
      )}

      {activeTab === 'practice' && (
        <PracticeArena
          progress={progress}
          onReviewSrsCard={reviewSrsCard}
          onAddXp={addXp}
          onOpenWritingChar={handleOpenWritingChar}
          backAction={currentBackAction}
          preservedContext={restoredSnapshots.practice}
          onContextChange={handlePracticeContextChange}
          restoreToken={restoreToken}
          onTrackActivity={recordQuestActivity}
          onLogMistake={logMistake}
          onClearMistake={clearMistake}
          onClearAllMistakes={clearAllMistakes}
        />
      )}

      {activeTab === 'hsktest' && (
        <HskMockTestView
          progress={progress}
          onRecordHskScore={recordHskScore}
          backAction={currentBackAction}
          onLogMistake={logMistake}
        />
      )}

      {activeTab === 'dictionary' && (
        <DictionaryView
          progress={progress}
          onToggleMasteredVocab={toggleMasteredVocab}
          onToggleSavedVocab={toggleSavedVocab}
          onOpenWritingChar={handleOpenWritingChar}
          onOpenLesson={handleOpenLesson}
          onUpdatePreferences={updatePreferences}
          backAction={currentBackAction}
          preservedContext={restoredSnapshots.dictionary}
          onContextChange={handleDictionaryContextChange}
          restoreToken={restoreToken}
          onTrackActivity={recordQuestActivity}
        />
      )}

      {activeTab === 'quests' && (
        <div className="space-y-4 animate-page-enter">
          <QuestBoard
            dailyQuests={dailyQuests}
            weeklyQuests={weeklyQuests}
            onClaimQuest={claimQuestReward}
            onNavigate={handleTabChange}
          />
        </div>
      )}

      {activeTab === 'more' && (
        <div className="space-y-5 animate-page-enter">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Khám phá & Công cụ học tập
              </h2>
              <p className="text-xs sm:text-sm text-[#6B655D] dark:text-[#A39B8F] mt-1">
                Chọn nhanh chuyên mục bạn muốn học hoặc tra cứu.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !sfxOn;
                setSfxEnabled(next);
                setSfxOn(next);
                if (next) playFeedbackSound('correct');
              }}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                sfxOn
                  ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67]/40 text-[#1D7A67] dark:text-[#34D399]'
                  : 'bg-white dark:bg-[#1C1A17] border-[#E6DFD1] dark:border-[#342F29] text-[#6B655D] dark:text-[#A39B8F]'
              }`}
            >
              {sfxOn ? '🔔 Âm hiệu ứng: Bật' : '🔕 Âm hiệu ứng: Tắt'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { id: 'reading' as const, title: '📖 Đọc hiểu phân cấp', desc: 'Bài đọc HSK 1–3 kèm audio & tra từ tại chỗ' },
              { id: 'writing' as const, title: '✍️ Tập viết Hán tự', desc: 'Viết theo nét chuẩn 米字格 & viết từ trí nhớ' },
              { id: 'hsktest' as const, title: '📝 Thi thử HSK 1–3', desc: 'Đề thi bấm giờ thực chiến & chấm điểm' },
              { id: 'dictionary' as const, title: '🔍 Từ điển & Bộ thủ', desc: 'Tra Hán/Pinyin/Việt, Sổ tay & 16 bộ thủ' },
              { id: 'pinyin' as const, title: '🎵 Pinyin & Thanh điệu', desc: 'Đồ thị 4 thanh, biến điệu & luyện nghe cặp âm' },
              { id: 'radicals' as const, title: '🧱 214 Bộ thủ', desc: 'Chiết tự chữ Hán & mẹo nhớ qua hình ảnh' },
              { id: 'grammar' as const, title: '📘 Ngữ pháp tiếng Trung', desc: 'Chủ ngữ, đại từ, giới từ & cấu trúc câu' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playFeedbackSound('tap');
                  handleTabChange(item.id);
                }}
                className="btn-3d p-4 rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] hover:border-[#C9372C] text-left cursor-pointer space-y-1 min-h-[80px] shadow-2xs"
              >
                <div className="text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{item.title}</div>
                <div className="text-xs text-[#6B655D] dark:text-[#A39B8F]">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      </div>

      <QuickLookupModal
        open={quickLookupOpen}
        onClose={() => setQuickLookupOpen(false)}
        preferences={progress.preferences}
        onOpenWritingChar={handleOpenWritingChar}
        onOpenLesson={handleOpenLesson}
        onTrackLookup={handleTrackQuickLookup}
      />
    </AppShell>
  );
}

export default App;
