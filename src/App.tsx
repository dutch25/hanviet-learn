import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { DictionaryView } from './components/DictionaryView';
import { HskMockTestView } from './components/HskMockTestView';
import { MaterialImporterModal } from './components/MaterialImporterModal';
import { MinimalShell, type SecondaryToolId } from './components/MinimalShell';
import { GrammarBasicsView } from './components/GrammarBasicsView';
import { PinyinToneLab } from './components/PinyinToneLab';
import { PracticeArena } from './components/PracticeArena';
import { QuickLookupModal } from './components/QuickLookupModal';
import { SequentialLessonWorkspace } from './components/SequentialLessonWorkspace';
import { WritingStudio } from './components/WritingStudio';
import { HSK1_LESSONS } from './data/hsk1Lessons';
import { getLessonMaterials, HSK1_MATERIALS_MANIFEST, HSK1_TOTAL_STATS } from './data/hsk1MaterialsManifest';
import { HSK1_VOCAB } from './data/hsk1Vocab';
import { useLearningProgress } from './hooks/useLearningProgress';
import { initOtaUpdater } from './utils/otaUpdater';
import { extractUniqueHanzi } from './utils/speech';

type ActiveToolOverlay =
  | { kind: 'writing'; char: string }
  | { kind: 'dictionary' }
  | { kind: 'pinyin' }
  | { kind: 'grammar' }
  | { kind: 'practice' }
  | { kind: 'hsktest' }
  | null;

interface LessonHistoryState {
  lessonNumber: number;
  pushedByApp?: boolean;
}

const HSK1_VOCAB_ID_SET = new Set(HSK1_VOCAB.map((v) => v.id));

function clampLessonNumber(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(HSK1_LESSONS.length, Math.round(n)));
}

function parseLessonNumberFromHash(hash: string): number | null {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return null;

  const lessonMatch = /^lesson\/(\d+)$/i.exec(cleaned);
  if (lessonMatch) {
    const n = Number(lessonMatch[1]);
    if (n >= 1 && n <= HSK1_LESSONS.length) return n;
  }

  const legacyMatch = /^lessons\/lesson-(\d+)$/i.exec(cleaned);
  if (legacyMatch) {
    const n = Number(legacyMatch[1]);
    if (n >= 1 && n <= HSK1_LESSONS.length) return n;
  }

  return null;
}

function getDefaultLessonNumber(completedLessonIds: string[]): number {
  const firstIncomplete = HSK1_LESSONS.find((l) => !completedLessonIds.includes(l.id));
  return firstIncomplete ? firstIncomplete.number : 1;
}

function buildLessonHash(lessonNumber: number): string {
  return `#/lesson/${clampLessonNumber(lessonNumber)}`;
}

function scrollToTopSafe(): void {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (document.documentElement) {
    document.documentElement.scrollTop = 0;
  }
  if (document.body) {
    document.body.scrollTop = 0;
  }
}

export function App() {
  const {
    progress,
    addXp,
    toggleMasteredVocab,
    toggleSavedVocab,
    markLessonCompleted,
    markHanziPracticed,
    reviewSrsCard,
    recordHskScore,
    updatePreferences,
    recordQuestActivity,
    logMistake,
    clearMistake,
    clearAllMistakes,
    saveLessonNote,
  } = useLearningProgress();

  const [currentLessonNumber, setCurrentLessonNumber] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const fromHash = parseLessonNumberFromHash(window.location.hash);
      if (fromHash !== null) return fromHash;
    }
    return getDefaultLessonNumber(progress.completedLessonIds);
  });

  const [quickLookupOpen, setQuickLookupOpen] = useState(false);
  const [importerOpen, setImporterOpen] = useState(false);
  const [importRevision, setImportRevision] = useState(0);
  const [activeToolOverlay, setActiveToolOverlay] = useState<ActiveToolOverlay>(null);

  const currentLessonRef = useRef(currentLessonNumber);
  const completedLessonsRef = useRef(progress.completedLessonIds);

  useEffect(() => {
    currentLessonRef.current = currentLessonNumber;
  }, [currentLessonNumber]);

  useEffect(() => {
    completedLessonsRef.current = progress.completedLessonIds;
  }, [progress.completedLessonIds]);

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

  // Dismiss secondary tool modal on Escape
  useEffect(() => {
    if (!activeToolOverlay) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveToolOverlay(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeToolOverlay]);

  // Sync URL hash (#/lesson/{N}) and browser Back / Forward popstate
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initialHashNum = parseLessonNumberFromHash(window.location.hash);
    const initialNum = initialHashNum ?? currentLessonRef.current;
    const rawState = window.history.state as Partial<LessonHistoryState> | null;

    if (!rawState || typeof rawState.lessonNumber !== 'number' || initialHashNum !== initialNum) {
      window.history.replaceState(
        { lessonNumber: initialNum, pushedByApp: false } satisfies LessonHistoryState,
        '',
        buildLessonHash(initialNum),
      );
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as Partial<LessonHistoryState> & {
        route?: { lessonId?: string | null };
      } | null;

      let resolved: number | null = null;

      if (state && typeof state.lessonNumber === 'number') {
        resolved = clampLessonNumber(state.lessonNumber);
      } else if (state?.route?.lessonId) {
        const m = /^lesson-(\d+)$/i.exec(state.route.lessonId);
        if (m) resolved = clampLessonNumber(Number(m[1]));
      }

      if (resolved === null) {
        resolved =
          parseLessonNumberFromHash(window.location.hash) ??
          getDefaultLessonNumber(completedLessonsRef.current);
      }

      setActiveToolOverlay(null);
      setCurrentLessonNumber(resolved);
      scrollToTopSafe();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectLessonNumber = useCallback((nextNumber: number) => {
    const clamped = clampLessonNumber(nextNumber);
    if (clamped !== currentLessonRef.current && typeof window !== 'undefined') {
      window.history.pushState(
        { lessonNumber: clamped, pushedByApp: true } satisfies LessonHistoryState,
        '',
        buildLessonHash(clamped),
      );
    }
    setCurrentLessonNumber(clamped);
    scrollToTopSafe();
  }, []);

  const handleOpenLessonById = useCallback(
    (lessonId: string) => {
      const m = /^lesson-(\d+)$/i.exec(lessonId);
      if (m) {
        const num = Number(m[1]);
        if (num >= 1 && num <= HSK1_LESSONS.length) {
          setActiveToolOverlay(null);
          handleSelectLessonNumber(num);
        }
      }
    },
    [handleSelectLessonNumber],
  );

  const activeLesson = useMemo(
    () => HSK1_LESSONS.find((l) => l.number === currentLessonNumber) ?? HSK1_LESSONS[0],
    [currentLessonNumber],
  );

  const activeLessonMaterials = useMemo(
    () => getLessonMaterials(activeLesson.number) ?? HSK1_MATERIALS_MANIFEST[0],
    [activeLesson.number],
  );

  const masteredHsk1Count = useMemo(
    () => progress.masteredVocabIds.filter((id) => HSK1_VOCAB_ID_SET.has(id)).length,
    [progress.masteredVocabIds],
  );

  const defaultWritingCharForLesson = useMemo(() => {
    const firstVocabId = activeLesson.vocabIds[0];
    const item = HSK1_VOCAB.find((v) => v.id === firstVocabId);
    const chars = item ? extractUniqueHanzi(item.hanzi) : [];
    return chars[0] ?? '好';
  }, [activeLesson]);

  const handleOpenWritingChar = useCallback((char: string) => {
    const cleaned = extractUniqueHanzi(char)[0] ?? char.trim().slice(0, 1) ?? '好';
    setActiveToolOverlay({ kind: 'writing', char: cleaned });
  }, []);

  const handleOpenTool = useCallback(
    (tool: SecondaryToolId) => {
      if (tool === 'writing') {
        setActiveToolOverlay({ kind: 'writing', char: defaultWritingCharForLesson });
        return;
      }
      setActiveToolOverlay({ kind: tool });
    },
    [defaultWritingCharForLesson],
  );

  const handleTrackQuickLookup = useCallback(() => {
    recordQuestActivity('dict_lookups', 1);
  }, [recordQuestActivity]);

  const modalBackAction = useMemo(
    () => ({
      label: `Quay lại Bài ${activeLesson.number}`,
      onBack: () => setActiveToolOverlay(null),
    }),
    [activeLesson.number],
  );

  return (
    <MinimalShell
      currentLessonNumber={activeLesson.number}
      totalLessons={HSK1_LESSONS.length}
      masteredHsk1Count={masteredHsk1Count}
      totalHsk1Vocab={HSK1_TOTAL_STATS.vocabCount}
      xp={progress.xp}
      preferences={progress.preferences}
      onUpdatePreferences={updatePreferences}
      onOpenQuickLookup={() => setQuickLookupOpen(true)}
      onOpenImporter={() => setImporterOpen(true)}
      onOpenTool={handleOpenTool}
    >
      <div key={activeLesson.id} className="animate-page-enter">
        <SequentialLessonWorkspace
          lesson={activeLesson}
          allLessons={HSK1_LESSONS}
          lessonMaterials={activeLessonMaterials}
          progress={progress}
          importRevision={importRevision}
          onSelectLessonNumber={handleSelectLessonNumber}
          onMarkLessonCompleted={markLessonCompleted}
          onToggleMasteredVocab={toggleMasteredVocab}
          onSaveLessonNote={saveLessonNote}
          onAddXp={addXp}
          onTrackActivity={recordQuestActivity}
          onLogMistake={logMistake}
          onUpdatePreferences={updatePreferences}
          onOpenWritingChar={handleOpenWritingChar}
          onOpenImporter={() => setImporterOpen(true)}
        />
      </div>

      {/* Material Importer Modal */}
      <MaterialImporterModal
        open={importerOpen}
        onClose={() => setImporterOpen(false)}
        onImported={() => setImportRevision((r) => r + 1)}
        defaultLessonNumber={activeLesson.number}
      />

      {/* Quick Vocab Lookup Modal (Ctrl+K) */}
      <QuickLookupModal
        open={quickLookupOpen}
        onClose={() => setQuickLookupOpen(false)}
        preferences={progress.preferences}
        onOpenWritingChar={(ch) => {
          setQuickLookupOpen(false);
          handleOpenWritingChar(ch);
        }}
        onOpenLesson={(lessonId) => {
          setQuickLookupOpen(false);
          handleOpenLessonById(lessonId);
        }}
        onTrackLookup={handleTrackQuickLookup}
      />

      {/* Dismissible Modal/Overlay for WritingStudio & Secondary Tools (preserves #/lesson/{N}) */}
      {activeToolOverlay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Công cụ học tập bổ trợ"
          data-testid="secondary-tool-modal"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setActiveToolOverlay(null)}
          />
          <div className="animate-modal-pop relative z-10 w-full max-w-5xl max-h-[92dvh] overflow-y-auto overscroll-contain rounded-3xl bg-[#FBF9F5] dark:bg-[#141210] border border-[#EAE3D5] dark:border-[#342F29] shadow-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#EAE3D5] dark:border-[#342F29]">
              <span className="text-xs font-bold text-[#6E675C] dark:text-[#A8A095]">
                Bài {activeLesson.number}: {activeLesson.chineseTitle}
              </span>
              <button
                type="button"
                data-testid="close-tool-modal-btn"
                onClick={() => setActiveToolOverlay(null)}
                aria-label="Đóng công cụ"
                className="min-w-[44px] min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer"
              >
                <X className="w-4 h-4 shrink-0" />
                <span>Đóng</span>
              </button>
            </div>

            {activeToolOverlay.kind === 'writing' && (
              <WritingStudio
                key={activeToolOverlay.char}
                initialChar={activeToolOverlay.char}
                speechRate={progress.preferences.speechRate}
                practicedHanzi={progress.practicedHanzi}
                onMarkHanziPracticed={markHanziPracticed}
                theme={progress.preferences.theme}
                backAction={modalBackAction}
              />
            )}

            {activeToolOverlay.kind === 'dictionary' && (
              <DictionaryView
                progress={progress}
                onToggleMasteredVocab={toggleMasteredVocab}
                onToggleSavedVocab={toggleSavedVocab}
                onOpenWritingChar={handleOpenWritingChar}
                onOpenLesson={handleOpenLessonById}
                onUpdatePreferences={updatePreferences}
                backAction={modalBackAction}
                onTrackActivity={recordQuestActivity}
              />
            )}

            {activeToolOverlay.kind === 'pinyin' && (
              <PinyinToneLab
                speechRate={progress.preferences.speechRate}
                backAction={modalBackAction}
                onTrackActivity={recordQuestActivity}
                onLogMistake={logMistake}
                onSaveLessonNote={saveLessonNote}
              />
            )}

            {activeToolOverlay.kind === 'grammar' && (
              <GrammarBasicsView
                preferences={progress.preferences}
                backAction={modalBackAction}
              />
            )}

            {activeToolOverlay.kind === 'practice' && (
              <PracticeArena
                progress={progress}
                onReviewSrsCard={reviewSrsCard}
                onAddXp={addXp}
                onOpenWritingChar={handleOpenWritingChar}
                backAction={modalBackAction}
                onTrackActivity={recordQuestActivity}
                onLogMistake={logMistake}
                onClearMistake={clearMistake}
                onClearAllMistakes={clearAllMistakes}
              />
            )}

            {activeToolOverlay.kind === 'hsktest' && (
              <HskMockTestView
                progress={progress}
                onRecordHskScore={recordHskScore}
                backAction={modalBackAction}
                onLogMistake={logMistake}
              />
            )}
          </div>
        </div>
      )}
    </MinimalShell>
  );
}

export default App;
