import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquare,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { LESSONS_DATA } from '../data/lessonsData';
import { VOCAB_BY_ID, VOCAB_DATA } from '../data/vocabData';
import type {
  HskLevel,
  Lesson,
  ReadingViewMode,
  SentenceExercise,
} from '../types/learning';
import type { LessonsViewProps } from '../types/navigation';
import { playFeedbackSound } from '../utils/soundFeedback';
import { extractUniqueHanzi, speakChinese, stopSpeaking } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { BackBar } from './BackBar';
import { TextbookModeView } from './TextbookModeView';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';
import { ViewModeSwitcher, VocabFlashcardDeck } from './ViewModeSwitcher';

const GRAMMAR_BLOCK_STYLES = {
  vermilion:
    'bg-[#FDECEC] dark:bg-[#331817] text-[#B42318] dark:text-[#FCA5A5] border-[#F5C2BE] dark:border-[#6E2823]',
  jade: 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]',
  gold: 'bg-[#FEF6E4] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border-[#F3D89B] dark:border-[#6B501B]',
  indigo:
    'bg-[#EAF0FB] dark:bg-[#16233B] text-[#224A94] dark:text-[#93C5FD] border-[#C1D3F5] dark:border-[#2C4875]',
  neutral:
    'bg-[#F4EFE6] dark:bg-[#26221D] text-[#3A3731] dark:text-[#E5DFD5] border-[#E2D9C8] dark:border-[#342F29]',
};

const SentenceBuilderCard: React.FC<{
  exercise: SentenceExercise;
  speechRate: number;
  onCorrect: () => void;
  onWrong?: () => void;
}> = ({ exercise, speechRate, onCorrect, onWrong }) => {
  const shuffled = useMemo(() => {
    const items = exercise.tokens.map((text, idx) => ({ id: `${idx}-${text}`, text }));
    // Deterministic shuffle that avoids identical order
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 7 + exercise.id.length) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.map((x) => x.text).join('') === exercise.tokens.join('') && copy.length > 1) {
      [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
    }
    return copy;
  }, [exercise]);

  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);

  const pickedTokens = pickedIds
    .map((id) => shuffled.find((item) => item.id === id))
    .filter((x): x is { id: string; text: string } => Boolean(x));

  const remainingTokens = shuffled.filter((item) => !pickedIds.includes(item.id));

  const handleCheck = () => {
    const built = pickedTokens.map((t) => t.text).join('');
    const target = exercise.tokens.join('');
    if (built === target) {
      setStatus('correct');
      playFeedbackSound('correct');
      speakChinese(target, speechRate);
      onCorrect();
    } else {
      setStatus('wrong');
      playFeedbackSound('wrong');
      onWrong?.();
    }
  };

  const handleReset = () => {
    setPickedIds([]);
    setStatus('idle');
  };

  return (
    <div className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#1C1A17] p-5 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
            Ghép câu trực quan
          </span>
          <h4 className="font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5">
            “{exercise.vietnamesePrompt}”
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#8C6214] dark:text-[#FBBF24] hover:underline cursor-pointer shrink-0"
        >
          {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}
        </button>
      </div>

      {showHint && (
        <div className="text-xs text-[#7A5412] dark:text-[#FDE68A] bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] rounded-xl px-3 py-2">
          💡 Gợi ý trật tự: {exercise.hint}
        </div>
      )}

      {/* Answer Dropzone */}
      <div
        className={`min-h-14 rounded-xl border-2 border-dashed p-2.5 flex flex-wrap items-center gap-2 transition-colors ${
          status === 'correct'
            ? 'border-[#1D7A67] dark:border-[#34D399] bg-[#E6F4F1]/50 dark:bg-[#132E27]/60'
            : status === 'wrong'
              ? 'border-[#C9372C] dark:border-[#F87171] bg-[#FDECEC]/50 dark:bg-[#331817]/60'
              : 'border-[#DDD3C2] dark:border-[#3A352E] bg-white dark:bg-[#25221E]'
        }`}
      >
        {pickedTokens.length === 0 ? (
          <span className="text-xs text-[#6E675C] dark:text-[#A8A095] px-1">
            Nhấn vào các mảnh chữ bên dưới để ghép thành câu đúng...
          </span>
        ) : (
          pickedTokens.map((tok) => (
            <button
              key={tok.id}
              type="button"
              onClick={() => {
                if (status === 'correct') return;
                setPickedIds((prev) => prev.filter((id) => id !== tok.id));
                setStatus('idle');
              }}
              className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] font-hanzi text-lg font-semibold hover:bg-[#C9372C] dark:hover:bg-[#F87171] dark:hover:text-white transition-colors cursor-pointer"
            >
              {tok.text}
            </button>
          ))
        )}
      </div>

      {/* Word Bank */}
      <div className="flex flex-wrap gap-2">
        {remainingTokens.map((tok) => (
          <button
            key={tok.id}
            type="button"
            onClick={() => {
              setPickedIds((prev) => [...prev, tok.id]);
              setStatus('idle');
            }}
            className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#25221E] border border-[#DCD2C0] dark:border-[#3A352E] hover:border-[#C9372C] dark:hover:border-[#F87171] text-[#1C1B18] dark:text-[#F3EFE8] font-hanzi text-lg font-semibold shadow-2xs transition-all active:scale-95 cursor-pointer"
          >
            {tok.text}
          </button>
        ))}
      </div>

      {/* Actions & Feedback */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={pickedTokens.length !== exercise.tokens.length || status === 'correct'}
            onClick={handleCheck}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] disabled:bg-[#D8CFC0] dark:disabled:bg-[#342F29] text-white dark:disabled:text-[#7E766B] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Kiểm tra
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" /> Làm lại
          </button>
        </div>

        {status === 'correct' && (
          <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A67] dark:text-[#34D399]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Chính xác! ({exercise.pinyinFull})</span>
          </div>
        )}
        {status === 'wrong' && (
          <span className="text-xs font-bold text-[#C9372C] dark:text-[#F87171]">
            Chưa đúng trật tự rồi, bạn thử xếp lại nhé!
          </span>
        )}
      </div>
    </div>
  );
};

export const LessonsView: React.FC<LessonsViewProps> = ({
  selectedLessonId,
  onSelectLesson,
  progress,
  onToggleMasteredVocab,
  onMarkLessonCompleted,
  onAddXp,
  onOpenWritingChar,
  onUpdatePreferences,
  onTrackActivity,
  onLogMistake,
  onSaveLessonNote,
  backAction,
  preservedContext,
  onContextChange,
  restoreToken,
}) => {
  const [isTextbookMode, setIsTextbookMode] = useState(false);
  const [levelFilter, setLevelFilter] = useState<'ALL' | HskLevel>(
    preservedContext?.levelFilter ?? 'ALL',
  );
  const [activeLessonTab, setActiveLessonTab] = useState<'vocab' | 'dialogue' | 'grammar' | 'practice'>(
    preservedContext?.activeLessonTab ?? 'vocab',
  );
  const [playingDialogueIdx, setPlayingDialogueIdx] = useState<number | null>(null);
  const dialogueStopRef = useRef(false);
  const dialogueTimerRef = useRef<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(
    preservedContext?.quizAnswers ?? {},
  );
  const [awardedQuizIds, setAwardedQuizIds] = useState<Record<string, boolean>>({});
  const [awardedSentenceIds, setAwardedSentenceIds] = useState<Record<string, boolean>>({});
  const [expandedVocabIds, setExpandedVocabIds] = useState<Record<string, boolean>>(
    preservedContext?.expandedVocabIds ?? {},
  );
  const [flashcardState, setFlashcardState] = useState<{
    index: number;
    flipped: boolean;
    shuffled: boolean;
    shuffleSeed: number;
  }>({
    index: preservedContext?.flashcardIndex ?? 0,
    flipped: preservedContext?.flashcardFlipped ?? false,
    shuffled: preservedContext?.flashcardShuffled ?? false,
    shuffleSeed: preservedContext?.flashcardShuffleSeed ?? 0,
  });
  const [localViewMode, setLocalViewMode] = useState<ReadingViewMode | null>(null);
  const [catalogScrollTop, setCatalogScrollTop] = useState<number>(
    preservedContext?.catalogScrollTop ?? 0,
  );
  const onContextChangeRef = useRef(onContextChange);
  const prevRestoreTokenRef = useRef(restoreToken);
  const skipNextContextEmitRef = useRef(false);

  useEffect(() => {
    onContextChangeRef.current = onContextChange;
  }, [onContextChange]);

  useEffect(() => {
    if (restoreToken === undefined || restoreToken === prevRestoreTokenRef.current) {
      return;
    }
    prevRestoreTokenRef.current = restoreToken;
    skipNextContextEmitRef.current = true;

    dialogueStopRef.current = true;
    if (dialogueTimerRef.current !== null) {
      window.clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
    setPlayingDialogueIdx(null);
    stopSpeaking();

    setLevelFilter(preservedContext?.levelFilter ?? 'ALL');
    setActiveLessonTab(preservedContext?.activeLessonTab ?? 'vocab');
    setQuizAnswers(preservedContext?.quizAnswers ?? {});
    setExpandedVocabIds(preservedContext?.expandedVocabIds ?? {});
    setFlashcardState({
      index: preservedContext?.flashcardIndex ?? 0,
      flipped: preservedContext?.flashcardFlipped ?? false,
      shuffled: preservedContext?.flashcardShuffled ?? false,
      shuffleSeed: preservedContext?.flashcardShuffleSeed ?? 0,
    });
    setCatalogScrollTop(preservedContext?.catalogScrollTop ?? 0);
  }, [restoreToken, preservedContext]);

  useEffect(() => {
    if (skipNextContextEmitRef.current) {
      skipNextContextEmitRef.current = false;
      return;
    }
    onContextChangeRef.current?.({
      levelFilter,
      selectedLessonId,
      activeLessonTab,
      expandedVocabIds,
      quizAnswers,
      flashcardIndex: flashcardState.index,
      flashcardFlipped: flashcardState.flipped,
      flashcardShuffled: flashcardState.shuffled,
      flashcardShuffleSeed: flashcardState.shuffleSeed,
      catalogScrollTop,
    });
  }, [
    levelFilter,
    selectedLessonId,
    activeLessonTab,
    expandedVocabIds,
    quizAnswers,
    flashcardState,
    catalogScrollTop,
  ]);

  const readingViewMode: ReadingViewMode = localViewMode ?? progress.preferences.readingViewMode;

  const handleViewModeChange = (mode: ReadingViewMode) => {
    if (onUpdatePreferences) {
      onUpdatePreferences({ readingViewMode: mode });
    } else {
      setLocalViewMode(mode);
    }
  };

  const toggleVocabDetail = (vocabId: string) => {
    setExpandedVocabIds((prev) => ({ ...prev, [vocabId]: !prev[vocabId] }));
  };

  const selectedLesson: Lesson | null = useMemo(
    () => LESSONS_DATA.find((l) => l.id === selectedLessonId) ?? null,
    [selectedLessonId]
  );

  const clearDialogueTimer = () => {
    if (dialogueTimerRef.current !== null) {
      window.clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
  };

  const handleChangeLesson = (lessonId: string | null) => {
    let nextCatalogScrollTop = catalogScrollTop;
    if (!selectedLessonId && lessonId !== null && typeof window !== 'undefined') {
      nextCatalogScrollTop =
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      setCatalogScrollTop(nextCatalogScrollTop);
    }

    const returningToCatalog = selectedLessonId !== null && lessonId === null;
    const savedCatalogScroll = nextCatalogScrollTop;

    setActiveLessonTab('vocab');
    setQuizAnswers({});
    setExpandedVocabIds({});
    setFlashcardState({ index: 0, flipped: false, shuffled: false, shuffleSeed: 0 });
    dialogueStopRef.current = true;
    clearDialogueTimer();
    setPlayingDialogueIdx(null);
    stopSpeaking();

    onContextChangeRef.current?.({
      levelFilter,
      selectedLessonId: lessonId,
      activeLessonTab: 'vocab',
      expandedVocabIds: {},
      quizAnswers: {},
      flashcardIndex: 0,
      flashcardFlipped: false,
      flashcardShuffled: false,
      flashcardShuffleSeed: 0,
      catalogScrollTop: nextCatalogScrollTop,
    });

    onSelectLesson(lessonId);

    if (returningToCatalog && typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedCatalogScroll });
        });
      });
    }
  };

  useEffect(() => {
    return () => {
      dialogueStopRef.current = true;
      if (dialogueTimerRef.current !== null) {
        window.clearTimeout(dialogueTimerRef.current);
        dialogueTimerRef.current = null;
      }
      stopSpeaking();
    };
  }, []);

  const playFullDialogue = (lesson: Lesson) => {
    dialogueStopRef.current = false;
    clearDialogueTimer();
    const playStep = (index: number) => {
      if (dialogueStopRef.current || index >= lesson.dialogue.length) {
        setPlayingDialogueIdx(null);
        return;
      }
      setPlayingDialogueIdx(index);
      speakChinese(lesson.dialogue[index].hanzi, progress.preferences.speechRate, () => {
        if (!dialogueStopRef.current) {
          dialogueTimerRef.current = window.setTimeout(() => playStep(index + 1), 450);
        }
      });
    };
    playStep(0);
  };

  const stopDialogue = () => {
    dialogueStopRef.current = true;
    clearDialogueTimer();
    stopSpeaking();
    setPlayingDialogueIdx(null);
  };

  // ==================== LESSON LIST CATALOG ====================
  if (!selectedLesson) {
    const hsk1Lessons = LESSONS_DATA.filter((l) => l.level === 'HSK 1');
    const hsk2Lessons = LESSONS_DATA.filter((l) => l.level === 'HSK 2');
    const hsk3Lessons = LESSONS_DATA.filter((l) => l.level === 'HSK 3');

    const filteredLessons =
      levelFilter === 'ALL' ? LESSONS_DATA : LESSONS_DATA.filter((l) => l.level === levelFilter);

    const scopeVocab =
      levelFilter === 'ALL' ? VOCAB_DATA : VOCAB_DATA.filter((v) => v.level === levelFilter);
    const completedInScope = filteredLessons.filter((l) =>
      progress.completedLessonIds.includes(l.id),
    ).length;
    const masteredVocabInScope = scopeVocab.filter((v) =>
      progress.masteredVocabIds.includes(v.id),
    ).length;
    const lessonProgressPct =
      filteredLessons.length > 0
        ? Math.round((completedInScope / filteredLessons.length) * 100)
        : 0;
    const nextLesson =
      filteredLessons.find((l) => !progress.completedLessonIds.includes(l.id)) ??
      filteredLessons[0];
    const allCompletedInScope =
      filteredLessons.length > 0 && completedInScope === filteredLessons.length;

    const filterTabs: { id: 'ALL' | HskLevel; label: string }[] = [
      { id: 'ALL', label: `Tất cả (${LESSONS_DATA.length})` },
      { id: 'HSK 1', label: `HSK 1 (${hsk1Lessons.length} bài)` },
      { id: 'HSK 2', label: `HSK 2 (${hsk2Lessons.length} bài)` },
      { id: 'HSK 3', label: `HSK 3 (${hsk3Lessons.length} bài)` },
    ];

    return (
      <div className="space-y-6">
        {backAction && (
          <BackBar
            label={backAction.label}
            contextTag={backAction.sublabel ?? 'Khóa học HSK 1–3'}
            onBack={backAction.onBack}
          />
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
              Bước 3 · Chương trình New HSK 1–3
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
              Khóa học Tiếng Trung HSK 1 → HSK 3
            </h2>
            <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
              Mỗi bài tích hợp trọn bộ: Từ vựng có âm Hán-Việt, Hội thoại có giọng đọc, Ngữ pháp trực quan & Bài tập
              thực hành.
            </p>
          </div>

          <div
            role="group"
            aria-label="Lọc cấp độ HSK"
            className="grid grid-cols-2 sm:inline-flex gap-1 p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] w-full sm:w-auto self-start shrink-0"
          >
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={levelFilter === tab.id}
                onClick={() => setLevelFilter(tab.id)}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  levelFilter === tab.id
                    ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                    : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Tier Level Progress Banner */}
        <div
          data-testid="level-progress-banner"
          className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 shadow-2xs space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171]">
                  {levelFilter === 'ALL' ? 'Lộ trình New HSK 1–3' : `Lộ trình ${levelFilter}`}
                </span>
                <span className="text-xs font-semibold text-[#6E675C] dark:text-[#A8A095]">
                  Tiến độ {lessonProgressPct}%
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#3A3731] dark:text-[#E5DFD5]">
                <span>
                  Bài học hoàn thành:{' '}
                  <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">
                    {completedInScope} / {filteredLessons.length} bài
                  </strong>
                </span>
                <span>
                  Từ vựng đã thuộc:{' '}
                  <strong className="text-[#1D7A67] dark:text-[#34D399]">
                    {masteredVocabInScope} / {scopeVocab.length} từ
                  </strong>
                </span>
              </div>
            </div>

            {nextLesson && (
              <button
                type="button"
                onClick={() => handleChangeLesson(nextLesson.id)}
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] dark:hover:bg-[#E05C52] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
              >
                <span>
                  {allCompletedInScope
                    ? `Ôn lại Bài ${nextLesson.number} →`
                    : `Học tiếp Bài ${nextLesson.number} →`}
                </span>
              </button>
            )}
          </div>

          <div className="w-full h-2 rounded-full bg-[#EFE9DD] dark:bg-[#2A2621] overflow-hidden">
            <div
              className="h-full bg-[#1D7A67] dark:bg-[#34D399] rounded-full transition-all duration-300"
              style={{ width: `${lessonProgressPct}%` }}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredLessons.map((lesson) => {
            const done = progress.completedLessonIds.includes(lesson.id);
            const masteredInLesson = lesson.vocabIds.filter((id) => progress.masteredVocabIds.includes(id)).length;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleChangeLesson(lesson.id)}
                className="group w-full text-left bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                        Bài {lesson.number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171]">
                        {lesson.level}
                      </span>
                    </div>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D7A67] dark:text-[#34D399]">
                        <CheckCircle2 className="w-4 h-4" /> Đã hoàn thành
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-hanzi text-2xl font-bold text-[#1C1B18] dark:text-[#F3EFE8] group-hover:text-[#C9372C] dark:group-hover:text-[#F87171] transition-colors">
                      {lesson.chineseTitle}
                    </div>
                    {progress.preferences.showPinyin && (
                      <div className="text-xs font-mono text-[#7A7368] dark:text-[#9D9589] mt-0.5">
                        {lesson.pinyinTitle}
                      </div>
                    )}
                    <h3 className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">{lesson.title}</h3>
                  </div>

                  <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed">{lesson.summary}</p>
                </div>

                <div className="w-full pt-3 border-t border-[#F1EAE0] dark:border-[#2E2923] flex items-center justify-between text-xs text-[#6B655D] dark:text-[#B8B0A4]">
                  <div className="flex items-center gap-3">
                    <span>
                      Từ thuộc:{' '}
                      <strong className="text-[#1D7A67] dark:text-[#34D399]">
                        {masteredInLesson}/{lesson.vocabIds.length}
                      </strong>
                    </span>
                    <span>• {lesson.grammar.length} điểm ngữ pháp</span>
                  </div>
                  <span className="font-bold text-[#C9372C] dark:text-[#F87171] group-hover:translate-x-0.5 transition-transform">
                    Vào học →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== SINGLE LESSON WORKSPACE ====================
  const lessonVocabs = selectedLesson.vocabIds.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
  const isCompleted = progress.completedLessonIds.includes(selectedLesson.id);
  const masteredCountInLesson = lessonVocabs.filter((v) => progress.masteredVocabIds.includes(v.id)).length;

  return (
    <div className="space-y-6">
      {/* Sticky Contextual BackBar */}
      {backAction ? (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel ?? `Bài ${selectedLesson.number} · ${selectedLesson.title}`}
          onBack={backAction.onBack}
          rightSlot={
            <button
              type="button"
              onClick={() => handleChangeLesson(null)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#1D7A67] dark:text-[#34D399] shrink-0" />
              <span>Danh sách bài</span>
            </button>
          }
        />
      ) : (
        <BackBar
          label="Danh sách bài học"
          contextTag={`Bài ${selectedLesson.number} · ${selectedLesson.title}`}
          onBack={() => handleChangeLesson(null)}
        />
      )}

      {/* Lesson Banner */}
      <div className="space-y-4">
        <div className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#C9372C] dark:bg-[#DC4B40] text-white">
                  Bài {selectedLesson.number} · {selectedLesson.level}
                </span>
                <span className="text-xs text-[#7A7368] dark:text-[#B8B0A4]">
                  ~{selectedLesson.estimatedMinutes} phút học
                </span>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E6F4F1] dark:bg-[#132E27] text-[#1D7A67] dark:text-[#6EE7B7] border border-transparent dark:border-[#245E4F]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] flex flex-wrap items-baseline gap-x-3">
                <span className="font-hanzi text-[#C9372C] dark:text-[#F87171]">{selectedLesson.chineseTitle}</span>
                <span>{selectedLesson.title}</span>
              </h2>
              <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1.5 max-w-3xl">{selectedLesson.summary}</p>
            </div>

            <button
              type="button"
              onClick={() => onMarkLessonCompleted(selectedLesson.id)}
              className={`shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                isCompleted
                  ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#1D7A67] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F]'
                  : 'bg-[#1D7A67] dark:bg-[#10B981] hover:bg-[#166353] dark:hover:bg-[#059669] text-white dark:text-[#08241C] shadow-xs'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isCompleted ? 'Đã hoàn thành (+50 XP)' : 'Đánh dấu hoàn thành (+50 XP)'}</span>
            </button>
          </div>

          {/* Learning Objectives & Cultural Tip */}
          <div className="grid md:grid-cols-2 gap-4 mt-5 pt-5 border-t border-[#F1EAE0] dark:border-[#2E2923]">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                Mục tiêu bài học
              </div>
              <ul className="space-y-1">
                {selectedLesson.objectives.map((obj, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-[#3A3731] dark:text-[#E5DFD5] flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#1D7A67] dark:text-[#34D399] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-4">
              <div className="text-xs font-bold text-[#9A630E] dark:text-[#FBBF24] mb-1">
                🏮 Góc văn hóa & Lưu ý vàng: {selectedLesson.culturalTip.title}
              </div>
              <p className="text-xs sm:text-sm text-[#4A3A15] dark:text-[#FDE68A] leading-relaxed">
                {selectedLesson.culturalTip.content}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Workspace Tabs */}
      <div className="sticky top-[calc(var(--backbar-height,0px)+8px)] z-20 grid grid-cols-2 sm:flex sm:flex-wrap gap-2 bg-[#F3EDE2]/95 dark:bg-[#221F1B]/95 backdrop-blur-md p-2 rounded-2xl border border-[#DFD5C3] dark:border-[#3A342C] shadow-sm">
        {[
          { id: 'vocab', label: `1. Từ vựng (${lessonVocabs.length})`, icon: BookOpen },
          { id: 'dialogue', label: `2. Hội thoại (${selectedLesson.dialogue.length} câu)`, icon: MessageSquare },
          { id: 'grammar', label: `3. Ngữ pháp trực quan (${selectedLesson.grammar.length})`, icon: Sparkles },
          { id: 'practice', label: '4. Luyện tập & Kiểm tra', icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeLessonTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setIsTextbookMode(false);
                setActiveLessonTab(tab.id as typeof activeLessonTab);
              }}
              className={`sm:flex-1 min-w-0 min-h-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                !isTextbookMode && active
                  ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                  : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setIsTextbookMode((v) => !v)}
          className={`min-w-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            isTextbookMode
              ? 'bg-[#C9372C] text-white shadow-xs'
              : 'text-[#C9372C] dark:text-[#F87171] hover:bg-white/60 dark:hover:bg-[#1C1A17]/60'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="truncate">Dạng Sách</span>
        </button>
      </div>

      {isTextbookMode ? (
        <TextbookModeView
          lesson={selectedLesson}
          lessonVocab={lessonVocabs}
          speechRate={progress.preferences.speechRate}
          toneColors={progress.preferences.toneColors}
          initialShowPinyin={progress.preferences.showPinyin}
          lessonNotes={progress.lessonNotes ?? {}}
          onSaveLessonNote={onSaveLessonNote}
          onOpenWritingChar={onOpenWritingChar}
        />
      ) : (
        <>
      {/* TAB 1: VOCABULARY (Compact List or Flashcard Deck) */}
      {activeLessonTab === 'vocab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] rounded-2xl px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C574F] dark:text-[#B8B0A4]">
              <span>
                Đã thuộc{' '}
                <strong className="text-[#1D7A67] dark:text-[#34D399]">
                  {masteredCountInLesson}/{lessonVocabs.length}
                </strong>{' '}
                từ trong bài
              </span>
              {readingViewMode === 'list' && (
                <span className="hidden sm:inline text-[#6E675C] dark:text-[#A8A095]">
                  · Nhấn “Chi tiết” để mở chiết tự, mẹo nhớ & ví dụ
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onUpdatePreferences && (
                <button
                  type="button"
                  aria-pressed={progress.preferences.showHanViet}
                  onClick={() =>
                    onUpdatePreferences({ showHanViet: !progress.preferences.showHanViet })
                  }
                  className={`inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    progress.preferences.showHanViet
                      ? 'bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] border-[#C9372C]/30 dark:border-[#F87171]/35'
                      : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                  }`}
                >
                  Hán-Việt
                </button>
              )}
              <ViewModeSwitcher mode={readingViewMode} onChange={handleViewModeChange} />
            </div>
          </div>

          {readingViewMode === 'flashcard' ? (
            <VocabFlashcardDeck
              items={lessonVocabs}
              preferences={progress.preferences}
              showHanViet={progress.preferences.showHanViet}
              masteredVocabIds={progress.masteredVocabIds}
              onToggleMasteredVocab={onToggleMasteredVocab}
              onOpenWritingChar={onOpenWritingChar}
              initialIndex={flashcardState.index}
              initialFlipped={flashcardState.flipped}
              initialShuffled={flashcardState.shuffled}
              initialShuffleSeed={flashcardState.shuffleSeed}
              onDeckStateChange={setFlashcardState}
            />
          ) : (
            <div data-testid="lesson-vocab-list" className="space-y-2">
              {lessonVocabs.map((vocab) => {
                const mastered = progress.masteredVocabIds.includes(vocab.id);
                const chars = extractUniqueHanzi(vocab.hanzi);
                const expanded = Boolean(expandedVocabIds[vocab.id]);
                const firstChar = chars[0];
                return (
                  <div
                    key={vocab.id}
                    data-testid="lesson-vocab-row"
                    className={`rounded-2xl border px-4 py-3 transition-colors ${
                      mastered
                        ? 'border-[#1D7A67]/45 dark:border-[#34D399]/40 bg-[#FAFEFC] dark:bg-[#15241F]'
                        : 'border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      {/* Left / Primary Info */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span className="text-2xl sm:text-3xl font-bold tracking-wide leading-tight text-[#1C1B18] dark:text-[#F3EFE8]">
                            <ToneHanzi
                              hanzi={vocab.hanzi}
                              tones={vocab.tones}
                              enabled={progress.preferences.toneColors}
                            />
                          </span>
                          {progress.preferences.showPinyin && (
                            <span className="font-mono text-sm sm:text-base font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                              <TonePinyin pinyin={vocab.pinyin} enabled={progress.preferences.toneColors} />
                            </span>
                          )}
                          <span className="text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-lg bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5]/70 dark:border-[#245E4F]">
                            Đọc: {getVietnameseReading(vocab.pinyin, vocab.id)}
                          </span>
                          {progress.preferences.showHanViet && vocab.hanViet && (
                            <span
                              data-testid="lesson-hanviet-badge"
                              className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#D5CEC3] border border-[#E5DDD0] dark:border-[#342F29]"
                            >
                              Hán-Việt: {vocab.hanViet}
                            </span>
                          )}
                          <span className="text-xs sm:text-sm text-[#6E675C] dark:text-[#A8A095]">{vocab.partOfSpeech}</span>
                        </div>
                        <div className="text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
                          {vocab.meaning}
                        </div>
                      </div>

                      {/* Right Action Strip */}
                      <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                        <SpeakButton text={vocab.hanzi} rate={progress.preferences.speechRate} size="md" />

                        {firstChar && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenWritingChar(firstChar);
                            }}
                            title={`Tập viết chữ ${firstChar}`}
                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-[#1C1B18] dark:text-[#F3EFE8] hover:text-white text-xs font-bold border border-[#E5DDD0] dark:border-[#342F29] transition-colors cursor-pointer"
                          >
                            <PenTool className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Tập viết <span className="font-hanzi">{firstChar}</span>
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => toggleVocabDetail(vocab.id)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border border-[#E5DDD0] dark:border-[#342F29] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
                        >
                          <span>Chi tiết</span>
                          {expanded ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleMasteredVocab(vocab.id)}
                          className={`inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            mastered
                              ? 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] border-[#1D7A67] dark:border-[#10B981]'
                              : 'bg-white dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#1D7A67] dark:hover:border-[#34D399]'
                          }`}
                        >
                          {mastered ? '✓ Thuộc' : '+ Thuộc'}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Details Drawer */}
                    {expanded && (
                      <div className="mt-3 pt-3 border-t border-[#EAE3D5] dark:border-[#342F29] space-y-2.5">
                        {vocab.radicalsNote && (
                          <div className="text-sm text-[#5C574F] dark:text-[#D5CEC3] leading-relaxed">
                            <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Cấu tạo chữ:</strong> {vocab.radicalsNote}
                          </div>
                        )}

                        {vocab.mnemonic && (
                          <div className="text-sm text-[#4A3A15] dark:text-[#FDE68A] bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6]/80 dark:border-[#6B501B] rounded-xl px-3.5 py-2.5 leading-relaxed">
                            💡 {vocab.mnemonic}
                          </div>
                        )}

                        <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] px-4 py-3 flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="font-hanzi-sans text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                              {vocab.example.hanzi}
                            </div>
                            {progress.preferences.showPinyin && (
                              <div className="text-sm font-mono text-[#6B655D] dark:text-[#B8B0A4]">
                                {vocab.example.pinyin}
                              </div>
                            )}
                            <div className="text-sm sm:text-base text-[#1D7A67] dark:text-[#34D399] font-semibold">
                              {vocab.example.meaning}
                            </div>
                          </div>
                          <SpeakButton
                            text={vocab.example.hanzi}
                            rate={progress.preferences.speechRate}
                            size="md"
                            variant="ghost"
                          />
                        </div>

                        {chars.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <span className="text-xs font-medium text-[#7A7368] dark:text-[#9D9589]">
                              Tập viết từng chữ:
                            </span>
                            {chars.map((ch) => (
                              <button
                                key={ch}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenWritingChar(ch);
                                }}
                                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-[#1C1B18] dark:text-[#F3EFE8] hover:text-white text-xs font-bold border border-[#E5DDD0] dark:border-[#342F29] transition-colors cursor-pointer"
                              >
                                <PenTool className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  Viết <span className="font-hanzi">{ch}</span>
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE DIALOGUE */}
      {activeLessonTab === 'dialogue' && (
        <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F1EAE0] dark:border-[#2E2923]">
            <div>
              <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Hội thoại giao tiếp thực tế
              </h3>
              <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
                Nhấn nghe từng câu hoặc phát toàn bộ đoạn hội thoại để luyện phản xạ nghe – nói theo nhịp bản xứ.
              </p>
            </div>
            {playingDialogueIdx !== null ? (
              <button
                type="button"
                onClick={stopDialogue}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] text-xs font-bold cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current shrink-0" /> Dừng phát
              </button>
            ) : (
              <button
                type="button"
                onClick={() => playFullDialogue(selectedLesson)}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] dark:hover:bg-[#E05C52] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" /> Nghe toàn bộ hội thoại
              </button>
            )}
          </div>

          <div className="space-y-4">
            {selectedLesson.dialogue.map((line, idx) => {
              const isLeft = idx % 2 === 0;
              const isPlaying = playingDialogueIdx === idx;
              return (
                <div key={idx} className={`flex ${isLeft ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-xl w-full sm:w-auto rounded-2xl p-4 border transition-all ${
                      isPlaying
                        ? 'ring-2 ring-[#C9372C] dark:ring-[#F87171] border-[#C9372C] dark:border-[#F87171] bg-[#FFF8F7] dark:bg-[#2F1B19]'
                        : isLeft
                          ? 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#EAE3D5] dark:border-[#342F29]'
                          : 'bg-[#F0F7F5] dark:bg-[#142621] border-[#CBE5DF] dark:border-[#245E4F]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <div className="text-xs font-bold text-[#5C574F] dark:text-[#D5CEC3]">
                        {line.speaker}{' '}
                        <span className="font-normal text-[#6E675C] dark:text-[#A8A095]">· {line.role}</span>
                      </div>
                      <SpeakButton text={line.hanzi} rate={progress.preferences.speechRate} size="sm" />
                    </div>
                    <div className="font-hanzi-sans text-lg sm:text-xl font-bold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
                      {line.hanzi}
                    </div>
                    {progress.preferences.showPinyin && (
                      <div className="font-mono text-xs sm:text-sm text-[#6B655D] dark:text-[#B8B0A4] mt-1">
                        <TonePinyin pinyin={line.pinyin} enabled={progress.preferences.toneColors} />
                      </div>
                    )}
                    <div className="text-sm text-[#1D7A67] dark:text-[#34D399] font-medium mt-1.5">{line.meaning}</div>
                    {line.note && (
                      <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/10 text-xs text-[#8C6214] dark:text-[#FDE68A]">
                        📝 Lưu ý: {line.note}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: VISUAL GRAMMAR */}
      {activeLessonTab === 'grammar' && (
        <div className="space-y-5">
          {selectedLesson.grammar.map((g) => (
            <div
              key={g.id}
              className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 space-y-4"
            >
              <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{g.title}</h3>

              {/* Visual Color-Coded Sentence Formula Blocks */}
              <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4] mb-3">
                  Sơ đồ cấu trúc câu trực quan
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {g.pattern.map((block, idx) => (
                    <React.Fragment key={idx}>
                      <div
                        className={`px-3.5 py-2 rounded-xl border text-center ${GRAMMAR_BLOCK_STYLES[block.color]}`}
                      >
                        <div className="text-xs font-bold">{block.label}</div>
                        {block.chinese && (
                          <div className="font-hanzi-sans text-sm font-semibold mt-0.5 opacity-90">
                            {block.chinese}
                          </div>
                        )}
                      </div>
                      {idx < g.pattern.length - 1 && (
                        <span className="text-[#6E675C] dark:text-[#A8A095] font-bold text-sm">+</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <p className="text-sm text-[#3A3731] dark:text-[#E5DFD5] leading-relaxed">{g.explanation}</p>

              <div className="rounded-2xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-4 text-sm text-[#4A3A15] dark:text-[#FDE68A] leading-relaxed">
                <strong>🇻🇳 Đối chiếu với tiếng Việt:</strong> {g.vietnameseComparison}
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                  Ví dụ minh họa
                </div>
                {g.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-[#FCFBF8] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-hanzi-sans text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                        {ex.hanzi}
                      </div>
                      {progress.preferences.showPinyin && (
                        <div className="font-mono text-xs sm:text-sm text-[#6B655D] dark:text-[#B8B0A4] mt-0.5">
                          {ex.pinyin}
                        </div>
                      )}
                      <div className="text-sm text-[#1D7A67] dark:text-[#34D399] font-medium mt-0.5">{ex.meaning}</div>
                    </div>
                    <SpeakButton text={ex.hanzi} rate={progress.preferences.speechRate} size="md" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: PRACTICE & MINI QUIZ */}
      {activeLessonTab === 'practice' && (
        <div className="space-y-6">
          {/* Sentence Builders */}
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              Phần 1: Ghép câu chuẩn ngữ pháp
            </h3>
            {selectedLesson.sentenceExercises.map((ex) => (
              <SentenceBuilderCard
                key={ex.id}
                exercise={ex}
                speechRate={progress.preferences.speechRate}
                onCorrect={() => {
                  if (!awardedSentenceIds[ex.id]) {
                    setAwardedSentenceIds((prev) => ({ ...prev, [ex.id]: true }));
                    onAddXp(15);
                    onTrackActivity?.('quiz_correct', 1);
                  }
                }}
                onWrong={() => {
                  onLogMistake?.({
                    kind: 'quiz',
                    key: ex.id,
                    prompt: ex.vietnamesePrompt,
                    correctAnswer: ex.tokens.join(''),
                  });
                }}
              />
            ))}
          </div>

          {/* Quiz Questions */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Phần 2: Trắc nghiệm kiểm tra nhanh
              </h3>

              {Object.keys(quizAnswers).length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuizAnswers({})}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                  <span>Làm lại trắc nghiệm</span>
                </button>
              )}
            </div>

            {(() => {
              const totalQuestions = selectedLesson.quiz.length;
              const answeredCount = selectedLesson.quiz.filter((q) => quizAnswers[q.id] !== undefined).length;
              const correctCount = selectedLesson.quiz.filter(
                (q) => quizAnswers[q.id] === q.correctIndex,
              ).length;
              if (answeredCount === 0) return null;
              const allDone = answeredCount === totalQuestions;
              const pct = Math.round((correctCount / totalQuestions) * 100);
              return (
                <div
                  className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                    allDone
                      ? pct >= 80
                        ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]'
                        : 'bg-[#FEF9EC] dark:bg-[#2E2513] border-[#F5DFA6] dark:border-[#6B501B] text-[#7A5412] dark:text-[#FDE68A]'
                      : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29] text-[#1C1B18] dark:text-[#F3EFE8]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-extrabold">
                      {allDone
                        ? `Hoàn thành bài kiểm tra: ${correctCount}/${totalQuestions} câu đúng (${pct}%)`
                        : `Tiến độ trắc nghiệm: ${answeredCount}/${totalQuestions} câu · Đúng ${correctCount} câu`}
                    </div>
                    <p className="text-xs opacity-85">
                      {allDone
                        ? pct >= 80
                          ? 'Xuất sắc! Bạn đã nắm rất chắc nội dung bài học này.'
                          : 'Bạn có thể nhấn "Làm lại trắc nghiệm" để ôn lại những câu chưa chính xác.'
                        : 'Chọn đáp án ở các câu còn lại để xem tổng kết điểm cuối bài.'}
                    </p>
                  </div>
                  {allDone && (
                    <button
                      type="button"
                      onClick={() => setQuizAnswers({})}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-current/20 text-xs font-bold cursor-pointer hover:opacity-90 shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>Làm lại trắc nghiệm</span>
                    </button>
                  )}
                </div>
              );
            })()}

            {selectedLesson.quiz.map((q, qIdx) => {
              const selectedOpt = quizAnswers[q.id];
              const answered = selectedOpt !== undefined;
              return (
                <div
                  key={q.id}
                  className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-5 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-bold text-sm sm:text-base text-[#1C1B18] dark:text-[#F3EFE8]">
                      Câu {qIdx + 1}: {q.prompt}
                    </div>
                    {q.audioText && (
                      <SpeakButton
                        text={q.audioText}
                        rate={progress.preferences.speechRate}
                        label="Nghe"
                        size="sm"
                        variant="solid"
                      />
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.correctIndex;
                      const isChosen = selectedOpt === idx;
                      let style =
                        'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#1C1B18] dark:text-[#F3EFE8]';
                      if (answered) {
                        if (isCorrect)
                          style =
                            'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] font-bold';
                        else if (isChosen)
                          style =
                            'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                        else
                          style =
                            'bg-[#FBF9F5] dark:bg-[#25221E] border-[#EAE3D5] dark:border-[#342F29] text-[#7A7368] dark:text-[#9D9589] opacity-60';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
                            playFeedbackSound(isCorrect ? 'correct' : 'wrong');
                            if (isCorrect) {
                              if (!awardedQuizIds[q.id]) {
                                setAwardedQuizIds((prev) => ({ ...prev, [q.id]: true }));
                                onAddXp(15);
                                onTrackActivity?.('quiz_correct', 1);
                              }
                            } else {
                              onLogMistake?.({
                                kind: 'quiz',
                                key: q.id,
                                hanzi: q.hanziDisplay ?? q.audioText,
                                prompt: q.prompt,
                                correctAnswer: q.options[q.correctIndex] ?? '',
                              });
                            }
                          }}
                          className={`min-h-[44px] p-3.5 rounded-xl border text-left text-sm transition-all cursor-pointer disabled:cursor-default ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div
                      className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 border ${
                        selectedOpt === q.correctIndex
                          ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                          : 'bg-[#FEF9EC] dark:bg-[#2E2513] text-[#7A5412] dark:text-[#FDE68A] border-[#F5DFA6] dark:border-[#6B501B]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        <strong>Giải thích:</strong> {q.explanation}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Lesson Navigation */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleChangeLesson(null)}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] text-sm font-semibold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" /> Về danh sách bài học
        </button>

        {(() => {
          const next = LESSONS_DATA.find((l) => l.number === selectedLesson.number + 1);
          if (!next) return null;
          return (
            <button
              type="button"
              onClick={() => handleChangeLesson(next.id)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white text-sm font-bold shadow-xs hover:opacity-95 cursor-pointer"
            >
              <span>Bài tiếp: {next.title} →</span>
            </button>
          );
        })()}
      </div>
        </>
      )}
    </div>
  );
};
