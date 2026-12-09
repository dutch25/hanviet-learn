import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { DictionaryView } from './components/DictionaryView';
import { GrammarBasicsView } from './components/GrammarBasicsView';
import { HskMockTestView } from './components/HskMockTestView';
import { LessonsView } from './components/LessonsView';
import { PinyinToneLab } from './components/PinyinToneLab';
import { PracticeArena } from './components/PracticeArena';
import { RadicalsView } from './components/RadicalsView';
import { ReadingView } from './components/ReadingView';
import { WritingStudio } from './components/WritingStudio';
import { VOCAB_DATA } from './data/vocabData';
import { useLearningProgress } from './hooks/useLearningProgress';
import { initOtaUpdater } from './utils/otaUpdater';
import type { NavTab } from './types/learning';

interface AppRoute {
  tab: NavTab;
  lessonId: string | null;
  readingId: string | null;
  char: string | null;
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
    exportProgressJson,
    importProgressJson,
  } = useLearningProgress();

  const [initialRoute] = useState(() => readRouteFromHash());
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [selectedLessonId, setSelectedLessonIdState] = useState<string | null>(initialRoute.lessonId);
  const [selectedReadingId, setSelectedReadingIdState] = useState<string | null>(initialRoute.readingId);
  const [writingChar, setWritingChar] = useState<string>(initialRoute.char ?? '好');

  // Notify CapacitorUpdater that the current bundle booted cleanly
  useEffect(() => {
    void initOtaUpdater();
  }, []);

  // Sync with browser Back / Forward (incl. mouse side buttons)
  useEffect(() => {
    if (!window.history.state) {
      window.history.replaceState(initialRoute, '', buildHash(initialRoute));
    }
    const onPopState = (event: PopStateEvent) => {
      const route: AppRoute = (event.state as AppRoute | null) ?? readRouteFromHash();
      setActiveTab(route.tab);
      setSelectedLessonIdState(route.lessonId);
      setSelectedReadingIdState(route.readingId ?? null);
      if (route.char) setWritingChar(route.char);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialRoute]);

  const navigate = (route: AppRoute) => {
    setActiveTab(route.tab);
    setSelectedLessonIdState(route.lessonId);
    setSelectedReadingIdState(route.readingId);
    if (route.char) setWritingChar(route.char);
    const current = window.history.state as AppRoute | null;
    if (
      !current ||
      current.tab !== route.tab ||
      current.lessonId !== route.lessonId ||
      (current.readingId ?? null) !== route.readingId ||
      (current.char ?? null) !== (route.char ?? null)
    ) {
      window.history.pushState(route, '', buildHash(route));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setSelectedLessonId = (lessonId: string | null) => {
    navigate({ tab: 'lessons', lessonId, readingId: null, char: null });
  };

  const setSelectedReadingId = (readingId: string | null) => {
    navigate({ tab: 'reading', lessonId: null, readingId, char: null });
  };

  const handleOpenLesson = (lessonId: string) => {
    navigate({ tab: 'lessons', lessonId, readingId: null, char: null });
  };

  const handleOpenWritingChar = (char: string) => {
    navigate({ tab: 'writing', lessonId: null, readingId: null, char });
  };

  const handleTabChange = (tab: NavTab) => {
    navigate({
      tab,
      lessonId: tab === 'lessons' ? selectedLessonId : null,
      readingId: tab === 'reading' ? selectedReadingId : null,
      char: tab === 'writing' ? writingChar : null,
    });
  };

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
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          progress={progress}
          onNavigate={handleTabChange}
          onOpenLesson={handleOpenLesson}
          onOpenWritingChar={handleOpenWritingChar}
          onSetDailyGoalXp={setDailyGoalXp}
          onExportProgress={exportProgressJson}
          onImportProgress={importProgressJson}
        />
      )}

      {activeTab === 'pinyin' && <PinyinToneLab speechRate={progress.preferences.speechRate} />}

      {activeTab === 'radicals' && (
        <RadicalsView
          speechRate={progress.preferences.speechRate}
          onOpenWritingChar={handleOpenWritingChar}
          readingViewMode={progress.preferences.readingViewMode}
          onUpdatePreferences={updatePreferences}
        />
      )}

      {activeTab === 'grammar' && <GrammarBasicsView preferences={progress.preferences} />}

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
        />
      )}

      {activeTab === 'practice' && (
        <PracticeArena
          progress={progress}
          onReviewSrsCard={reviewSrsCard}
          onAddXp={addXp}
          onOpenWritingChar={handleOpenWritingChar}
        />
      )}

      {activeTab === 'hsktest' && (
        <HskMockTestView progress={progress} onRecordHskScore={recordHskScore} />
      )}

      {activeTab === 'dictionary' && (
        <DictionaryView
          progress={progress}
          onToggleMasteredVocab={toggleMasteredVocab}
          onToggleSavedVocab={toggleSavedVocab}
          onOpenWritingChar={handleOpenWritingChar}
          onOpenLesson={handleOpenLesson}
          onUpdatePreferences={updatePreferences}
        />
      )}
    </AppShell>
  );
}

export default App;
