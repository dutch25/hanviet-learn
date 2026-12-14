import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  PenTool,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Square,
  Target,
  UploadCloud,
} from 'lucide-react';
import { VOCAB_BY_ID } from '../data/vocabData';
import type {
  LearningProgress,
  Lesson,
  MistakeInput,
  QuestMetric,
  ReadingViewMode,
  SentenceExercise,
  UserPreferences,
  VocabItem,
} from '../types/learning';
import type { LessonMaterials } from '../types/materials';
import { playFeedbackSound } from '../utils/soundFeedback';
import { extractUniqueHanzi, speakChinese, stopSpeaking } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { segmentSentenceTokens } from '../utils/wordLookup';
import { ClickableHanziText } from './ClickableHanziText';
import { InlineWordCard } from './InlineWordCard';
import { LessonMediaPanel } from './LessonMediaPanel';
import { SlideDeckViewer } from './SlideDeckViewer';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';
import { ViewModeSwitcher, VocabFlashcardDeck } from './ViewModeSwitcher';

export type LessonFlowSection = 'all' | 'dialogue' | 'vocab' | 'grammar' | 'workbook';

export interface SequentialLessonWorkspaceProps {
  lesson: Lesson;
  allLessons: Lesson[];
  lessonMaterials: LessonMaterials;
  progress: LearningProgress;
  importRevision: number;
  onSelectLessonNumber: (lessonNumber: number) => void;
  onMarkLessonCompleted: (lessonId: string) => void;
  onToggleMasteredVocab: (vocabId: string) => void;
  onSaveLessonNote: (noteKey: string, content: string) => void;
  onAddXp: (amount: number) => void;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
  onLogMistake?: (entry: MistakeInput) => void;
  onUpdatePreferences?: (patch: Partial<UserPreferences>) => void;
  onOpenWritingChar: (char: string) => void;
  onOpenImporter: (presetFilter?: string) => void;
}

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
    <div className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#1C1A17] p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
            Ghép câu thực hành
          </span>
          <h4 className="font-bold text-sm sm:text-base text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5">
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
          💡 Gợi ý: {exercise.hint}
        </div>
      )}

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

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pickedTokens.length !== exercise.tokens.length || status === 'correct'}
            onClick={handleCheck}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] disabled:bg-[#D8CFC0] dark:disabled:bg-[#342F29] text-white dark:disabled:text-[#7E766B] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Kiểm tra
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Làm lại</span>
          </button>
        </div>

        {status === 'correct' && (
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D7A67] dark:text-[#34D399]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Chính xác! ({exercise.pinyinFull})</span>
          </div>
        )}
        {status === 'wrong' && (
          <span className="text-xs font-bold text-[#C9372C] dark:text-[#F87171]">
            Chưa đúng trật tự, thử xếp lại nhé!
          </span>
        )}
      </div>
    </div>
  );
};

export const SequentialLessonWorkspace: React.FC<SequentialLessonWorkspaceProps> = ({
  lesson,
  allLessons,
  lessonMaterials,
  progress,
  importRevision,
  onSelectLessonNumber,
  onMarkLessonCompleted,
  onToggleMasteredVocab,
  onSaveLessonNote,
  onAddXp,
  onTrackActivity,
  onLogMistake,
  onUpdatePreferences,
  onOpenWritingChar,
  onOpenImporter,
}) => {
  const [activeSection, setActiveSection] = useState<LessonFlowSection>('all');
  const [vocabMode, setVocabMode] = useState<ReadingViewMode>(progress.preferences.readingViewMode);
  const [playingDialogueIdx, setPlayingDialogueIdx] = useState<number | null>(null);
  const [lookupTarget, setLookupTarget] = useState<{ lineIdx: number; text: string } | null>(null);
  const [grammarLookupText, setGrammarLookupText] = useState<string | null>(null);
  const dialogueStopRef = useRef(false);
  const dialogueTimerRef = useRef<number | null>(null);

  const [prevLessonId, setPrevLessonId] = useState(lesson.id);
  const savedNote = progress.lessonNotes?.[lesson.id] ?? '';
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [awardedQuizIds, setAwardedQuizIds] = useState<Record<string, boolean>>({});
  const [awardedSentenceIds, setAwardedSentenceIds] = useState<Record<string, boolean>>({});

  if (lesson.id !== prevLessonId) {
    setPrevLessonId(lesson.id);
    setNoteDraft(progress.lessonNotes?.[lesson.id] ?? '');
    setNoteSavedFeedback(false);
    setPlayingDialogueIdx(null);
    setQuizAnswers({});
    setAwardedQuizIds({});
    setAwardedSentenceIds({});
  }

  // Stop active speech synthesis when switching lessons
  useEffect(() => {
    dialogueStopRef.current = true;
    if (dialogueTimerRef.current !== null) {
      window.clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
    stopSpeaking();
  }, [lesson.id]);

  useEffect(() => {
    return () => {
      dialogueStopRef.current = true;
      if (dialogueTimerRef.current !== null) {
        window.clearTimeout(dialogueTimerRef.current);
      }
      stopSpeaking();
    };
  }, []);

  const lessonVocab: VocabItem[] = useMemo(
    () => lesson.vocabIds.map((id) => VOCAB_BY_ID[id]).filter((v): v is VocabItem => Boolean(v)),
    [lesson.vocabIds],
  );

  const masteredInLesson = useMemo(
    () => lessonVocab.filter((v) => progress.masteredVocabIds.includes(v.id)).length,
    [lessonVocab, progress.masteredVocabIds],
  );

  const isLessonCompleted = progress.completedLessonIds.includes(lesson.id);
  const hasNextLesson = lesson.number < allLessons.length;
  const hasPrevLesson = lesson.number > 1;

  const handleStopDialogue = () => {
    dialogueStopRef.current = true;
    if (dialogueTimerRef.current !== null) {
      window.clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
    stopSpeaking();
    setPlayingDialogueIdx(null);
  };

  const handlePlayAllDialogue = () => {
    if (playingDialogueIdx !== null) {
      handleStopDialogue();
      return;
    }
    if (lesson.dialogue.length === 0) return;

    dialogueStopRef.current = false;
    const playStep = (idx: number) => {
      if (dialogueStopRef.current || idx >= lesson.dialogue.length) {
        setPlayingDialogueIdx(null);
        return;
      }
      setPlayingDialogueIdx(idx);
      const started = speakChinese(lesson.dialogue[idx].hanzi, progress.preferences.speechRate, () => {
        if (dialogueStopRef.current) {
          setPlayingDialogueIdx(null);
          return;
        }
        dialogueTimerRef.current = window.setTimeout(() => {
          playStep(idx + 1);
        }, 350);
      });
      if (!started) {
        setPlayingDialogueIdx(null);
      }
    };
    playStep(0);
  };

  const handleCompleteAndNext = () => {
    onMarkLessonCompleted(lesson.id);
    playFeedbackSound('complete');
    if (hasNextLesson) {
      onSelectLessonNumber(lesson.number + 1);
    }
  };

  const handleSaveNote = () => {
    onSaveLessonNote(lesson.id, noteDraft);
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 2000);
  };

  const handleChangeVocabMode = (mode: ReadingViewMode) => {
    setVocabMode(mode);
    onUpdatePreferences?.({ readingViewMode: mode });
  };

  const showDialogueSection = activeSection === 'all' || activeSection === 'dialogue';
  const showVocabSection = activeSection === 'all' || activeSection === 'vocab';
  const showGrammarSection = activeSection === 'all' || activeSection === 'grammar';
  const showWorkbookSection = activeSection === 'all' || activeSection === 'workbook';

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* 1. Sequential Lesson 1–15 Stepper Rail */}
      <nav aria-label="Lộ trình 15 bài học New HSK 1" className="min-w-0">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#6E675C] dark:text-[#A8A095]">
            Lộ trình tuần tự 新HSK 1 (Bài 1 → Bài 15)
          </span>
          <span className="text-xs font-semibold text-[#1D7A67] dark:text-[#34D399]">
            Đã xong {progress.completedLessonIds.filter((id) => /^lesson-([1-9]|1[0-5])$/.test(id)).length}/15 bài
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 overscroll-x-contain">
          {allLessons.map((item) => {
            const active = item.number === lesson.number;
            const completed = progress.completedLessonIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`lesson-step-${item.number}`}
                aria-current={active ? 'step' : undefined}
                title={`Bài ${item.number}: ${item.chineseTitle} — ${item.title}`}
                onClick={() => onSelectLessonNumber(item.number)}
                className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-left transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-xs'
                    : completed
                      ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F] hover:border-[#1D7A67]'
                      : 'bg-white dark:bg-[#1C1A17] text-[#3A3731] dark:text-[#E5DFD5] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/45'
                }`}
              >
                <span className="text-xs font-bold whitespace-nowrap">Bài {item.number}</span>
                {completed && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[#1D7A67] dark:text-[#34D399]'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 2. Active Lesson Banner + Prev/Next Controls */}
      <section className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] shadow-xs p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#FDECEC] dark:bg-[#331817] text-[#C9372C] dark:text-[#FCA5A5] text-xs font-extrabold">
                Bài {lesson.number} / {allLessons.length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#D5CEC3] text-xs font-semibold">
                {lessonVocab.length} từ vựng · {lessonMaterials.slides.length} slide
              </span>
              {isLessonCompleted && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] text-xs font-bold">
                  <Check className="w-3.5 h-3.5" /> Đã hoàn thành
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold font-hanzi text-[#1C1B18] dark:text-[#F3EFE8]">
                  {lesson.chineseTitle}
                </h1>
                {progress.preferences.showPinyin && (
                  <span className="font-mono text-sm sm:text-base font-semibold text-[#6E675C] dark:text-[#A8A095]">
                    {lesson.pinyinTitle}
                  </span>
                )}
                <SpeakButton text={lesson.chineseTitle} rate={progress.preferences.speechRate} size="sm" />
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                {lesson.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed">
                {lesson.summary}
              </p>
            </div>
          </div>

          {/* Prev / Complete & Next Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="prev-lesson-btn"
              disabled={!hasPrevLesson}
              onClick={() => onSelectLessonNumber(lesson.number - 1)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Bài trước</span>
            </button>

            <button
              type="button"
              data-testid="next-lesson-btn"
              disabled={!hasNextLesson}
              onClick={() => onSelectLessonNumber(lesson.number + 1)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Bài tiếp theo</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              data-testid="complete-and-next-btn"
              onClick={handleCompleteAndNext}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-opacity shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {hasNextLesson
                  ? `Hoàn thành Bài ${lesson.number} & Sang Bài ${lesson.number + 1}`
                  : `Hoàn thành Bài ${lesson.number}`}
              </span>
            </button>
          </div>
        </div>

        {/* Inline 4-Section Switcher Pills */}
        <div
          className="pt-3 border-t border-[#EAE3D5] dark:border-[#342F29] flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Các phần trong bài học"
        >
          {(
            [
              { id: 'all', label: 'Toàn bài (4 phần)' },
              { id: 'dialogue', label: '1. Bài khóa & Audio' },
              { id: 'vocab', label: `2. Từ vựng (${lessonVocab.length})` },
              { id: 'grammar', label: '3. Ngữ pháp & Slide' },
              { id: 'workbook', label: '4. Vở bài tập & Đáp án' },
            ] as const
          ).map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`lesson-section-pill-${tab.id}`}
                aria-pressed={active}
                onClick={() => setActiveSection(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] border-[#1C1B18] dark:border-[#F3EFE8]'
                    : 'bg-[#FCFBF8] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/45'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* PART 1: Audio, Video & Dialogue */}
      {showDialogueSection && (
        <section data-testid="section-dialogue" className="space-y-4">
          {/* Objectives & Cultural Tip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
                <Target className="w-4 h-4 shrink-0" />
                <span>Mục tiêu Bài {lesson.number}</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#3A3731] dark:text-[#E5DFD5]">
                {lesson.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#1D7A67] dark:text-[#34D399] font-bold mt-0.5">•</span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#FEF9EC] dark:bg-[#241E12] border border-[#F5DFA6] dark:border-[#5C4619] p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#9A630E] dark:text-[#FBBF24]">
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>{lesson.culturalTip.title}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#5C4518] dark:text-[#FDE68A]/90 leading-relaxed">
                {lesson.culturalTip.content}
              </p>
            </div>
          </div>

          {/* Interactive Dialogue */}
          <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4.5 h-4.5 text-[#C9372C] dark:text-[#F87171]" />
                <h3 className="text-base sm:text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Bài khóa & Hội thoại ({lesson.dialogue.length} lượt)
                </h3>
              </div>
              <button
                type="button"
                onClick={handlePlayAllDialogue}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  playingDialogueIdx !== null
                    ? 'bg-[#C9372C] text-white'
                    : 'bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2]'
                }`}
              >
                {playingDialogueIdx !== null ? (
                  <>
                    <Square className="w-3.5 h-3.5 shrink-0 fill-current" />
                    <span>Dừng đọc hội thoại</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
                    <span>Nghe toàn bài khóa</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              {lesson.dialogue.map((line, idx) => {
                const isActive = playingDialogueIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-3.5 sm:p-4 transition-colors flex items-start justify-between gap-3 ${
                      isActive
                        ? 'bg-[#FDF2F0] dark:bg-[#2A1C1A] border-[#C9372C]/50 dark:border-[#F87171]/50'
                        : 'bg-[#FCFBF8] dark:bg-[#221F1B] border-[#EAE3D5] dark:border-[#342F29]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#2C2721] text-[11px] font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          {line.speaker}
                        </span>
                        <span className="text-[11px] text-[#6E675C] dark:text-[#A8A095]">
                          {line.role}
                        </span>
                      </div>
                      <div className="font-hanzi text-lg sm:text-xl font-bold text-[#1C1B18] dark:text-[#F3EFE8] flex flex-wrap items-center gap-0.5">
                        {segmentSentenceTokens(line.hanzi).map((tok, tIdx) =>
                          tok.isHanzi ? (
                            <span
                              key={`${idx}-tok-${tIdx}`}
                              role="button"
                              tabIndex={0}
                              onClick={() => {
                                const same =
                                  lookupTarget?.lineIdx === idx && lookupTarget.text === tok.text;
                                setLookupTarget(same ? null : { lineIdx: idx, text: tok.text });
                                if (!same) speakChinese(tok.text, progress.preferences.speechRate);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  const same =
                                    lookupTarget?.lineIdx === idx && lookupTarget.text === tok.text;
                                  setLookupTarget(same ? null : { lineIdx: idx, text: tok.text });
                                  if (!same) speakChinese(tok.text, progress.preferences.speechRate);
                                }
                              }}
                              title={`Tra từ "${tok.text}"`}
                              className={`inline-block px-1 py-1 rounded-lg transition-colors cursor-pointer ${
                                lookupTarget?.lineIdx === idx && lookupTarget.text === tok.text
                                  ? 'bg-[#C9372C]/15 text-[#C9372C] dark:text-[#FCA5A5] underline decoration-2 underline-offset-4'
                                  : 'hover:bg-[#EFE9DD] dark:hover:bg-[#2F2A24] hover:text-[#C9372C] dark:hover:text-[#FCA5A5]'
                              }`}
                            >
                              {tok.text}
                            </span>
                          ) : (
                            <span key={`${idx}-tok-${tIdx}`}>{tok.text}</span>
                          ),
                        )}
                      </div>
                      {lookupTarget?.lineIdx === idx && (
                        <InlineWordCard
                          tokenText={lookupTarget.text}
                          speechRate={progress.preferences.speechRate}
                          onClose={() => setLookupTarget(null)}
                          onOpenWritingChar={onOpenWritingChar}
                          onSelectToken={(tok) => setLookupTarget({ lineIdx: idx, text: tok })}
                        />
                      )}
                      {progress.preferences.showPinyin && (
                        <p className="font-mono text-xs sm:text-sm text-[#5C574F] dark:text-[#B8B0A4]">
                          {line.pinyin}
                        </p>
                      )}
                      <p className="text-xs sm:text-sm font-medium text-[#1D7A67] dark:text-[#34D399]">
                        {line.meaning}
                      </p>
                      {line.note && (
                        <p className="text-[11px] text-[#8C6214] dark:text-[#FBBF24] bg-[#FEF9EC] dark:bg-[#2E2513] px-2.5 py-1 rounded-lg inline-block mt-1">
                          💡 {line.note}
                        </p>
                      )}
                    </div>
                    <SpeakButton text={line.hanzi} rate={progress.preferences.speechRate} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inline Textbook/Workbook Audio, Video & PDF Media Panel */}
          <LessonMediaPanel
            lessonMaterials={lessonMaterials}
            speechRate={progress.preferences.speechRate}
            importRevision={importRevision}
            onOpenImporter={onOpenImporter}
            scope="textbook"
          />
        </section>
      )}

      {/* PART 2: Vocabulary & Lesson Flashcard Deck */}
      {showVocabSection && (
        <section
          data-testid="section-vocab"
          className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4.5 h-4.5 text-[#C9372C] dark:text-[#F87171]" />
                <h3 className="text-base sm:text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Từ vựng Bài {lesson.number} ({lessonVocab.length} từ)
                </h3>
              </div>
              <p className="text-xs text-[#6E675C] dark:text-[#A8A095] mt-0.5">
                Đã thuộc {masteredInLesson}/{lessonVocab.length} từ trong bài này
              </p>
            </div>

            <ViewModeSwitcher
              mode={vocabMode}
              onChange={handleChangeVocabMode}
              listLabel="Danh sách từ"
              flashcardLabel={`Flashcard Bài ${lesson.number}`}
            />
          </div>

          {vocabMode === 'flashcard' ? (
            <VocabFlashcardDeck
              items={lessonVocab}
              preferences={progress.preferences}
              showHanViet={progress.preferences.showHanViet}
              masteredVocabIds={progress.masteredVocabIds}
              onToggleMasteredVocab={onToggleMasteredVocab}
              onOpenWritingChar={onOpenWritingChar}
            />
          ) : (
            <div data-testid="lesson-vocab-list" className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lessonVocab.map((item) => {
                const isMastered = progress.masteredVocabIds.includes(item.id);
                const chars = extractUniqueHanzi(item.hanzi);
                const primaryChar = chars[0] ?? item.hanzi.slice(0, 1);

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                      isMastered
                        ? 'bg-[#F4FBF8] dark:bg-[#132620] border-[#B4DFD5] dark:border-[#245E4F]'
                        : 'bg-[#FCFBF8] dark:bg-[#221F1B] border-[#EAE3D5] dark:border-[#342F29]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-2xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                            <ToneHanzi
                              hanzi={item.hanzi}
                              tones={item.tones}
                              enabled={progress.preferences.toneColors}
                            />
                          </span>
                          {progress.preferences.showPinyin && (
                            <span className="font-mono text-sm font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                              <TonePinyin pinyin={item.pinyin} enabled={progress.preferences.toneColors} />
                            </span>
                          )}
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7]">
                            {getVietnameseReading(item.pinyin, item.id)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                            {item.meaning}
                          </span>
                          <span className="text-[11px] text-[#6E675C] dark:text-[#A8A095]">
                            ({item.partOfSpeech})
                          </span>
                          {progress.preferences.showHanViet && item.hanViet && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#2C2721] text-[#5C574F] dark:text-[#D5CEC3]">
                              Hán-Việt: {item.hanViet}
                            </span>
                          )}
                        </div>
                      </div>
                      <SpeakButton text={item.hanzi} rate={progress.preferences.speechRate} size="sm" />
                    </div>

                    {(item.radicalsNote || item.mnemonic) && (
                      <div className="text-xs text-[#5C574F] dark:text-[#B8B0A4] space-y-1">
                        {item.radicalsNote && (
                          <p>
                            <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Cấu tạo:</strong> {item.radicalsNote}
                          </p>
                        )}
                        {item.mnemonic && (
                          <p className="text-[#8C6214] dark:text-[#FBBF24]">
                            <strong>Mẹo nhớ:</strong> {item.mnemonic}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="p-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] flex items-start justify-between gap-2">
                      <div className="min-w-0 text-xs space-y-0.5">
                        <p className="font-hanzi text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          {item.example.hanzi}
                        </p>
                        {progress.preferences.showPinyin && (
                          <p className="font-mono text-[#6E675C] dark:text-[#A8A095]">{item.example.pinyin}</p>
                        )}
                        <p className="text-[#1D7A67] dark:text-[#34D399] font-medium">{item.example.meaning}</p>
                      </div>
                      <SpeakButton text={item.example.hanzi} rate={progress.preferences.speechRate} size="sm" />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onToggleMasteredVocab(item.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isMastered
                            ? 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] border-transparent'
                            : 'bg-white dark:bg-[#1C1A17] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#1D7A67]/50'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                      </button>

                      {primaryChar && (
                        <button
                          type="button"
                          onClick={() => onOpenWritingChar(primaryChar)}
                          className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <PenTool className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                          <span>Tập viết {primaryChar}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* PART 3: Grammar, Personal Notes & PPTX Slide Deck */}
      {showGrammarSection && (
        <section data-testid="section-grammar" className="space-y-4">
          {/* Grammar Points */}
          <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-[#C4871D] dark:text-[#FBBF24]" />
              <h3 className="text-base sm:text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Ngữ pháp trọng tâm ({lesson.grammar.length} điểm)
              </h3>
            </div>

            <div className="space-y-4">
              {lesson.grammar.map((gp) => (
                <div
                  key={gp.id}
                  className="rounded-2xl bg-[#FCFBF8] dark:bg-[#221F1B] border border-[#EAE3D5] dark:border-[#342F29] p-4 space-y-3"
                >
                  <h4 className="font-bold text-sm sm:text-base text-[#1C1B18] dark:text-[#F3EFE8]">
                    {gp.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {gp.pattern.map((blk, i) => (
                      <div
                        key={i}
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold ${GRAMMAR_BLOCK_STYLES[blk.color]}`}
                      >
                        <div>{blk.label}</div>
                        {blk.chinese && <div className="font-hanzi text-sm mt-0.5">{blk.chinese}</div>}
                      </div>
                    ))}
                  </div>

                  <p className="text-xs sm:text-sm text-[#3A3731] dark:text-[#E5DFD5] leading-relaxed">
                    {gp.explanation}
                  </p>

                  <div className="text-xs text-[#146353] dark:text-[#6EE7B7] bg-[#E6F4F1]/70 dark:bg-[#132E27] border border-[#B4DFD5] dark:border-[#245E4F] rounded-xl px-3 py-2">
                    <strong>So sánh tiếng Việt:</strong> {gp.vietnameseComparison}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {gp.examples.map((ex, j) => (
                      <div
                        key={j}
                        className="p-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 text-xs space-y-0.5">
                          <div className="font-hanzi text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                            <ClickableHanziText
                              text={ex.hanzi}
                              activeToken={grammarLookupText}
                              speechRate={progress.preferences.speechRate}
                              onSelectToken={(tok) =>
                                setGrammarLookupText((prev) => (prev === tok ? null : tok))
                              }
                            />
                          </div>
                          {progress.preferences.showPinyin && (
                            <p className="font-mono text-[#6E675C] dark:text-[#A8A095]">{ex.pinyin}</p>
                          )}
                          <p className="text-[#1D7A67] dark:text-[#34D399] font-medium">{ex.meaning}</p>
                        </div>
                        <SpeakButton text={ex.hanzi} rate={progress.preferences.speechRate} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {grammarLookupText && (
              <InlineWordCard
                tokenText={grammarLookupText}
                speechRate={progress.preferences.speechRate}
                onClose={() => setGrammarLookupText(null)}
                onOpenWritingChar={onOpenWritingChar}
                onSelectToken={(tok) => setGrammarLookupText(tok)}
              />
            )}
          </div>

          {/* Personal Lesson Notes */}
          <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-[#1D7A67] dark:text-[#34D399]" />
                <h3 className="text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Ghi chú cá nhân — Bài {lesson.number}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {noteSavedFeedback && (
                  <span className="text-xs font-bold text-[#1D7A67] dark:text-[#34D399]">
                    Đã lưu ✓
                  </span>
                )}
                <button
                  type="button"
                  data-testid="save-lesson-note-btn"
                  onClick={handleSaveNote}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <Save className="w-3.5 h-3.5 shrink-0" />
                  <span>Lưu ghi chú</span>
                </button>
              </div>
            </div>
            <textarea
              data-testid="lesson-note-input"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onBlur={() => {
                if (noteDraft !== savedNote) {
                  onSaveLessonNote(lesson.id, noteDraft);
                }
              }}
              rows={3}
              placeholder={`Ghi lại từ khó nhớ, câu ví dụ hoặc lưu ý cho Bài ${lesson.number} (${lesson.chineseTitle})...`}
              className="w-full rounded-xl bg-[#FCFBF8] dark:bg-[#25221E] border border-[#E5DDD0] dark:border-[#342F29] focus:border-[#1D7A67] dark:focus:border-[#34D399] focus:outline-none p-3 text-sm text-[#1C1B18] dark:text-[#F3EFE8]"
            />
          </div>

          {/* Inline PPTX Slide Deck Viewer */}
          <SlideDeckViewer
            lessonNumber={lesson.number}
            slides={lessonMaterials.slides}
            speechRate={progress.preferences.speechRate}
            onImportRequest={() => onOpenImporter('pptx')}
          />
        </section>
      )}

      {/* PART 4: Workbook Audio, PDFs, Sentence Builder & Lesson Quiz */}
      {showWorkbookSection && (
        <section data-testid="section-workbook" className="space-y-4">
          {activeSection === 'workbook' && (
            <LessonMediaPanel
              lessonMaterials={lessonMaterials}
              speechRate={progress.preferences.speechRate}
              importRevision={importRevision}
              onOpenImporter={onOpenImporter}
              scope="workbook"
            />
          )}

          {/* Workbook Summary & Practice Card */}
          <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Vở bài tập, Luyện câu & Kiểm tra nhanh
                </h3>
                <p className="text-xs text-[#6E675C] dark:text-[#A8A095]">
                  {lessonMaterials.workbookAudio.length} track audio SBT · {lessonMaterials.pdfs.length} PDF đề nghe & đáp án
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenImporter('pdf')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 text-[#C9372C] dark:text-[#F87171]" />
                <span>Nhập PDF / Audio VBT</span>
              </button>
            </div>

            {/* Sentence Builder Exercises */}
            {lesson.sentenceExercises.length > 0 && (
              <div className="space-y-3">
                {lesson.sentenceExercises.map((ex) => (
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
                    onWrong={() =>
                      onLogMistake?.({
                        kind: 'quiz',
                        key: `sentence:${ex.id}`,
                        hanzi: ex.tokens.join(''),
                        pinyin: ex.pinyinFull,
                        prompt: `Ghép câu: "${ex.vietnamesePrompt}"`,
                        correctAnswer: ex.tokens.join(''),
                      })
                    }
                  />
                ))}
              </div>
            )}

            {/* Quick Quiz */}
            {lesson.quiz.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1C1B18] dark:text-[#F3EFE8]">
                  <HelpCircle className="w-4 h-4 text-[#C9372C] dark:text-[#F87171]" />
                  <span>Kiểm tra nhanh Bài {lesson.number}</span>
                </div>
                {lesson.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  const isAnswered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#221F1B] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-[#6E675C] dark:text-[#A8A095]">
                            Câu {qIdx + 1}/{lesson.quiz.length}
                          </span>
                          <p className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">{q.prompt}</p>
                          {q.hanziDisplay && (
                            <p className="font-hanzi text-xl font-bold text-[#C9372C] dark:text-[#F87171]">
                              {q.hanziDisplay}
                            </p>
                          )}
                        </div>
                        {q.audioText && (
                          <SpeakButton text={q.audioText} rate={progress.preferences.speechRate} size="sm" />
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          const rightOpt = optIdx === q.correctIndex;

                          let btnStyle =
                            'bg-white dark:bg-[#1C1A17] border-[#E5DDD0] dark:border-[#342F29] text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50';
                          if (isAnswered) {
                            if (rightOpt) {
                              btnStyle =
                                'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] font-bold';
                            } else if (selected) {
                              btnStyle =
                                'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                            } else {
                              btnStyle =
                                'bg-white/60 dark:bg-[#1C1A17]/60 border-[#EAE3D5] dark:border-[#342F29] text-[#6E675C] dark:text-[#A8A095] opacity-70';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                if (isAnswered) return;
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                if (optIdx === q.correctIndex) {
                                  playFeedbackSound('correct');
                                  if (!awardedQuizIds[q.id]) {
                                    setAwardedQuizIds((prev) => ({ ...prev, [q.id]: true }));
                                    onAddXp(15);
                                    onTrackActivity?.('quiz_correct', 1);
                                  }
                                } else {
                                  playFeedbackSound('wrong');
                                  onLogMistake?.({
                                    kind: 'quiz',
                                    key: q.id,
                                    ...(q.hanziDisplay || q.audioText ? { hanzi: q.hanziDisplay ?? q.audioText } : {}),
                                    prompt: q.prompt,
                                    correctAnswer: q.options[q.correctIndex] ?? '',
                                  });
                                }
                              }}
                              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-colors cursor-pointer ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div
                          className={`text-xs rounded-xl px-3 py-2 ${
                            isCorrect
                              ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7]'
                              : 'bg-[#FDECEC] dark:bg-[#331817] text-[#B42318] dark:text-[#FCA5A5]'
                          }`}
                        >
                          <strong>{isCorrect ? '✓ Chính xác!' : '✗ Chưa đúng.'}</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Bottom Sequential Navigation Footer */}
      <footer className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          data-testid="bottom-prev-lesson-btn"
          disabled={!hasPrevLesson}
          onClick={() => onSelectLessonNumber(lesson.number - 1)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Bài trước</span>
        </button>

        <button
          type="button"
          data-testid="bottom-complete-and-next-btn"
          onClick={handleCompleteAndNext}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {hasNextLesson
              ? `Hoàn thành Bài ${lesson.number} & Sang Bài ${lesson.number + 1}`
              : `Hoàn thành Bài ${lesson.number}`}
          </span>
        </button>

        <button
          type="button"
          data-testid="bottom-next-lesson-btn"
          disabled={!hasNextLesson}
          onClick={() => onSelectLessonNumber(lesson.number + 1)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>Bài tiếp theo</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </footer>
    </div>
  );
};
