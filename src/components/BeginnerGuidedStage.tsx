import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { HSK1_VOCAB } from '../data/hsk1Vocab';
import { TONES_DATA } from '../data/pinyinData';
import type {
  Lesson,
  MistakeInput,
  QuestMetric,
  ToneNumber,
  UserPreferences,
  VocabItem,
} from '../types/learning';
import { buildChunkRecallOptions, chunkLessonVocab } from '../utils/lessonChunks';
import { playFeedbackSound } from '../utils/soundFeedback';
import {
  extractUniqueHanzi,
  getSpeechStatus,
  speakChinese,
  stopSpeaking,
  TONE_COLORS,
} from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { ClickableHanziText } from './ClickableHanziText';
import { InlineWordCard } from './InlineWordCard';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';

export interface BeginnerGuidedStageProps {
  lesson: Lesson;
  vocabItems: VocabItem[];
  preferences: UserPreferences;
  masteredVocabIds: string[];
  onToggleMasteredVocab: (vocabId: string) => void;
  onOpenWritingChar: (char: string) => void;
  onAddXp: (amount: number) => void;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
  onLogMistake?: (entry: MistakeInput) => void;
  onCompleteLessonAndNext?: () => void;
  hasNextLesson: boolean;
}

const FALLBACK_TTS_MSG = 'Thiết bị chưa bật giọng đọc zh-CN';

const SHORT_TONE_LABELS: Record<ToneNumber, string> = {
  1: 'Thanh 1 · Cao đều',
  2: 'Thanh 2 · Đi lên',
  3: 'Thanh 3 · Xuống-lên',
  4: 'Thanh 4 · Dứt khoát',
  5: 'Thanh nhẹ',
};

function isErhuaTrailingNeutral(item: VocabItem, toneIdx: number, tone: ToneNumber): boolean {
  const trimmedPinyin = item.pinyin.trim();
  return (
    item.hanzi.endsWith('儿') &&
    /r$/i.test(trimmedPinyin) &&
    !/(?:^|[\s'’])(?:er|ēr|ér|ěr|èr)$/i.test(trimmedPinyin) &&
    toneIdx === item.tones.length - 1 &&
    tone === 5
  );
}

function hasToneSandhiNote(item: VocabItem): boolean {
  const text = `${item.mnemonic ?? ''} ${item.radicalsNote ?? ''}`;
  return /biến điệu|thanh 3 đi liền|đứng trước thanh 4|thành bú|đọc yí|đọc yì/i.test(text);
}

export const BeginnerGuidedStage: React.FC<BeginnerGuidedStageProps> = ({
  lesson,
  vocabItems,
  preferences,
  masteredVocabIds,
  onToggleMasteredVocab,
  onOpenWritingChar,
  onAddXp,
  onTrackActivity,
  onLogMistake,
  onCompleteLessonAndNext,
  hasNextLesson,
}) => {
  const chunks = useMemo(() => chunkLessonVocab(vocabItems, 5), [vocabItems]);

  const [prevLessonId, setPrevLessonId] = useState(lesson.id);
  const [guidedMode, setGuidedMode] = useState<'vocab' | 'dialogue'>('vocab');
  const [activeChunkIdx, setActiveChunkIdx] = useState(0);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [chunkQuizActive, setChunkQuizActive] = useState(false);

  const [quizStepIdx, setQuizStepIdx] = useState(0);
  const [wrongOptionIndices, setWrongOptionIndices] = useState<number[]>([]);
  const [quizSolved, setQuizSolved] = useState(false);
  const [showQuizPinyinHint, setShowQuizPinyinHint] = useState(false);
  const [awardedRecallVocabIds, setAwardedRecallVocabIds] = useState<Record<string, boolean>>({});

  const [exampleLookupText, setExampleLookupText] = useState<string | null>(null);
  const [dialogueLookup, setDialogueLookup] = useState<{ lineIdx: number; text: string } | null>(null);
  const [playingDialogueIdx, setPlayingDialogueIdx] = useState<number | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  const dialogueStopRef = useRef(false);
  const dialogueTimerRef = useRef<number | null>(null);
  const ttsNoticeTimerRef = useRef<number | null>(null);

  const clearDialoguePlayback = useCallback(() => {
    dialogueStopRef.current = true;
    if (dialogueTimerRef.current !== null) {
      window.clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
    setPlayingDialogueIdx(null);
  }, []);

  const stopAudioAndTimers = useCallback(() => {
    clearDialoguePlayback();
    stopSpeaking();
  }, [clearDialoguePlayback]);

  // Reset stage state cleanly when lesson changes
  if (lesson.id !== prevLessonId) {
    setPrevLessonId(lesson.id);
    setGuidedMode('vocab');
    setActiveChunkIdx(0);
    setSpotlightIdx(0);
    setChunkQuizActive(false);
    setQuizStepIdx(0);
    setWrongOptionIndices([]);
    setQuizSolved(false);
    setShowQuizPinyinHint(false);
    setAwardedRecallVocabIds({});
    setExampleLookupText(null);
    setDialogueLookup(null);
    setPlayingDialogueIdx(null);
    setTtsNotice(null);
  }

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
      stopAudioAndTimers();
      if (ttsNoticeTimerRef.current !== null) {
        window.clearTimeout(ttsNoticeTimerRef.current);
        ttsNoticeTimerRef.current = null;
      }
    };
  }, [stopAudioAndTimers]);

  const showTtsFallbackNotice = useCallback((message?: string) => {
    setTtsNotice(message || FALLBACK_TTS_MSG);
    if (ttsNoticeTimerRef.current !== null) {
      window.clearTimeout(ttsNoticeTimerRef.current);
    }
    ttsNoticeTimerRef.current = window.setTimeout(() => {
      setTtsNotice(null);
      ttsNoticeTimerRef.current = null;
    }, 3200);
  }, []);

  const notifyIfTtsUnavailable = useCallback(() => {
    const status = getSpeechStatus();
    if (!status.supported || !status.hasChineseVoice) {
      showTtsFallbackNotice(status.reason ?? FALLBACK_TTS_MSG);
    }
  }, [showTtsFallbackNotice]);

  const speakWithNotice = useCallback(
    (text: string, rate: number, onEnd?: () => void): boolean => {
      const beforeStatus = getSpeechStatus();
      const started = speakChinese(text, rate, () => {
        const afterStatus = getSpeechStatus();
        if (!afterStatus.supported || !afterStatus.hasChineseVoice) {
          showTtsFallbackNotice(afterStatus.reason ?? FALLBACK_TTS_MSG);
        }
        onEnd?.();
      });

      if (!started || !beforeStatus.supported || !beforeStatus.hasChineseVoice) {
        showTtsFallbackNotice(beforeStatus.reason ?? FALLBACK_TTS_MSG);
      }
      return started;
    },
    [showTtsFallbackNotice],
  );

  const safeChunkIdx = Math.min(activeChunkIdx, Math.max(0, chunks.length - 1));
  const activeChunk = chunks[safeChunkIdx];
  const activeChunkItems = activeChunk?.items ?? [];
  const safeSpotlightIdx = Math.min(spotlightIdx, Math.max(0, activeChunkItems.length - 1));
  const spotlightItem = activeChunkItems[safeSpotlightIdx];

  const safeQuizStepIdx = Math.min(quizStepIdx, Math.max(0, activeChunkItems.length - 1));
  const quizTarget = activeChunkItems[safeQuizStepIdx];

  const quizOptions = useMemo(() => {
    if (!quizTarget) return [];
    return buildChunkRecallOptions(quizTarget, vocabItems, HSK1_VOCAB, 4);
  }, [quizTarget, vocabItems]);

  const resetQuizStepState = useCallback(() => {
    setWrongOptionIndices([]);
    setQuizSolved(false);
    setShowQuizPinyinHint(false);
  }, []);

  const handleSwitchMode = (mode: 'vocab' | 'dialogue') => {
    if (mode === guidedMode) return;
    stopAudioAndTimers();
    setExampleLookupText(null);
    setDialogueLookup(null);
    setGuidedMode(mode);
  };

  const handleSelectChunk = (chunkIdx: number) => {
    stopAudioAndTimers();
    setActiveChunkIdx(chunkIdx);
    setSpotlightIdx(0);
    setChunkQuizActive(false);
    setQuizStepIdx(0);
    resetQuizStepState();
    setExampleLookupText(null);
  };

  const handleSelectSpotlightWord = (idx: number, item: VocabItem) => {
    clearDialoguePlayback();
    setChunkQuizActive(false);
    setSpotlightIdx(idx);
    setExampleLookupText(null);
    speakWithNotice(item.hanzi, preferences.speechRate);
  };

  const handleStartChunkQuiz = () => {
    stopAudioAndTimers();
    setExampleLookupText(null);
    if (chunkQuizActive) {
      setChunkQuizActive(false);
      return;
    }
    setQuizStepIdx(0);
    resetQuizStepState();
    setChunkQuizActive(true);
  };

  const handlePrevSpotlightWord = () => {
    if (safeSpotlightIdx <= 0) return;
    stopAudioAndTimers();
    setSpotlightIdx(safeSpotlightIdx - 1);
    setExampleLookupText(null);
  };

  const handleNextSpotlightWord = () => {
    if (!activeChunkItems.length || safeSpotlightIdx >= activeChunkItems.length - 1) return;
    clearDialoguePlayback();
    const nextIdx = safeSpotlightIdx + 1;
    const nextItem = activeChunkItems[nextIdx];
    setSpotlightIdx(nextIdx);
    setExampleLookupText(null);
    if (nextItem) {
      speakWithNotice(nextItem.hanzi, preferences.speechRate);
    }
  };

  const handlePlayAllDialogue = () => {
    if (playingDialogueIdx !== null) {
      stopAudioAndTimers();
      return;
    }
    if (lesson.dialogue.length === 0) return;

    dialogueStopRef.current = false;
    const playStep = (idx: number) => {
      if (dialogueStopRef.current || idx >= lesson.dialogue.length) {
        clearDialoguePlayback();
        return;
      }
      setPlayingDialogueIdx(idx);
      let cancelled = false;
      let inSyncCall = true;
      let endedDuringSync = false;
      const started = speakWithNotice(lesson.dialogue[idx].hanzi, preferences.speechRate, () => {
        if (cancelled || dialogueStopRef.current) {
          clearDialoguePlayback();
          return;
        }
        if (inSyncCall) {
          endedDuringSync = true;
          return;
        }
        dialogueTimerRef.current = window.setTimeout(() => {
          if (!cancelled && !dialogueStopRef.current) {
            playStep(idx + 1);
          }
        }, 350);
      });
      inSyncCall = false;
      if (!started) {
        cancelled = true;
        clearDialoguePlayback();
      } else if (endedDuringSync && !dialogueStopRef.current) {
        dialogueTimerRef.current = window.setTimeout(() => {
          if (!cancelled && !dialogueStopRef.current) {
            playStep(idx + 1);
          }
        }, 350);
      }
    };
    playStep(0);
  };

  const handleChooseQuizOption = (opt: VocabItem, optIdx: number) => {
    if (!quizTarget || quizSolved || wrongOptionIndices.includes(optIdx)) return;

    if (opt.id === quizTarget.id) {
      setQuizSolved(true);
      playFeedbackSound('correct');
      if (!awardedRecallVocabIds[quizTarget.id]) {
        setAwardedRecallVocabIds((prev) => ({ ...prev, [quizTarget.id]: true }));
        onAddXp(10);
        onTrackActivity?.('quiz_correct', 1);
      }
    } else {
      setWrongOptionIndices((prev) => [...prev, optIdx]);
      playFeedbackSound('wrong');
      onLogMistake?.({
        kind: 'vocab',
        key: `chunk-recall:${quizTarget.id}`,
        hanzi: quizTarget.hanzi,
        pinyin: quizTarget.pinyin,
        meaning: quizTarget.meaning,
        prompt: `Nhớ nhanh nghĩa của "${quizTarget.hanzi}"`,
        correctAnswer: quizTarget.meaning,
      });
    }
  };

  const handleNextQuizStep = () => {
    if (safeQuizStepIdx >= activeChunkItems.length - 1) return;
    clearDialoguePlayback();
    const nextIdx = safeQuizStepIdx + 1;
    setQuizStepIdx(nextIdx);
    resetQuizStepState();
    const nextItem = activeChunkItems[nextIdx];
    if (nextItem) {
      speakWithNotice(nextItem.hanzi, preferences.speechRate);
    }
  };

  const handleRetryChunkQuiz = () => {
    stopAudioAndTimers();
    setQuizStepIdx(0);
    resetQuizStepState();
  };

  const handleAdvanceToNextChunk = () => {
    if (safeChunkIdx >= chunks.length - 1) return;
    handleSelectChunk(safeChunkIdx + 1);
  };

  const isMastered = spotlightItem ? masteredVocabIds.includes(spotlightItem.id) : false;
  const primaryChar = spotlightItem
    ? (extractUniqueHanzi(spotlightItem.hanzi)[0] ?? spotlightItem.hanzi.slice(0, 1))
    : '好';
  const sandhiHighlighted = spotlightItem ? hasToneSandhiNote(spotlightItem) : false;

  return (
    <section
      aria-label="Không gian học từng bước cho người mới"
      className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] shadow-xs p-3.5 sm:p-5 space-y-3.5 min-w-0"
    >
      {/* 1. Self-Explanatory Zero-Friction Micro-Guide Strip */}
      <div
        data-testid="beginner-guide-strip"
        className="rounded-2xl bg-[#FEF9EC] dark:bg-[#241E12] border border-[#F5DFA6] dark:border-[#5C4619] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#5C4518] dark:text-[#FDE68A] leading-relaxed"
      >
        Mở là học ngay: ① Bấm <strong>Nghe phát âm</strong> → ② Xem màu thanh điệu &amp; cách đọc Việt → ③ Chạm chữ Hán để hiểu nghĩa tại chỗ.
      </div>

      {/* Shared non-blocking TTS fallback status notice */}
      {ttsNotice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-[#FBF9F5] dark:text-[#141210] px-3.5 py-2 text-xs font-semibold flex items-center gap-2"
        >
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>{ttsNotice}</span>
        </div>
      )}

      {/* 2. Primary Focus Tabs (2 clean choices) */}
      <div
        role="tablist"
        aria-label="Chế độ học chính"
        className="flex flex-wrap items-center gap-2 border-b border-[#EAE3D5] dark:border-[#342F29] pb-3"
      >
        <button
          type="button"
          role="tab"
          data-testid="guided-mode-vocab"
          aria-selected={guidedMode === 'vocab'}
          onClick={() => handleSwitchMode('vocab')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            guidedMode === 'vocab'
              ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-xs'
              : 'bg-[#FCFBF8] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/45'
          }`}
        >
          Học từng từ (Nhóm 4–5 từ)
        </button>

        <button
          type="button"
          role="tab"
          data-testid="guided-mode-dialogue"
          aria-selected={guidedMode === 'dialogue'}
          onClick={() => handleSwitchMode('dialogue')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            guidedMode === 'dialogue'
              ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-xs'
              : 'bg-[#FCFBF8] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/45'
          }`}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>Nghe hội thoại ({lesson.dialogue.length} câu)</span>
        </button>
      </div>

      {/* 3. TAB 1: Vocabulary Micro-Chunks + Spotlight + 15s Chunk Recall */}
      {guidedMode === 'vocab' && activeChunk && (
        <div className="space-y-4 min-w-0">
          {/* Micro-Chunk Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {chunks.map((chunk) => {
                const isSelected = chunk.index === safeChunkIdx;
                const chunkMastered = chunk.items.filter((it) => masteredVocabIds.includes(it.id)).length;
                const allChunkDone = chunk.items.length > 0 && chunkMastered === chunk.items.length;
                return (
                  <button
                    key={chunk.index}
                    type="button"
                    data-testid={`lesson-chunk-pill-${chunk.index}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectChunk(chunk.index)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] border-[#1C1B18] dark:border-[#F3EFE8]'
                        : allChunkDone
                          ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                          : 'bg-[#FCFBF8] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/45'
                    }`}
                  >
                    <span>{chunk.label}</span>
                    <span className="opacity-80 font-mono text-[11px]">
                      ({chunkMastered}/{chunk.items.length})
                    </span>
                    {allChunkDone && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="start-chunk-quiz-btn"
              onClick={handleStartChunkQuiz}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                chunkQuizActive
                  ? 'bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border-[#E5DDD0] dark:border-[#342F29]'
                  : 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F] hover:border-[#1D7A67]'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>{chunkQuizActive ? 'Quay lại thẻ từ' : 'Kiểm tra nhanh nhóm này'}</span>
            </button>
          </div>

          {/* Spotlight Card OR 15s Chunk Recall Mode */}
          {!chunkQuizActive && spotlightItem ? (
            <div
              data-testid="spotlight-word-card"
              className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#221F1B] p-4 sm:p-6 min-w-0"
            >
              <div key={spotlightItem.id} className="animate-card-enter space-y-4">
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#2C2721] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                    Từ {safeSpotlightIdx + 1}/{activeChunkItems.length} · {activeChunk.label}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] text-[11px] font-semibold text-[#6E675C] dark:text-[#A8A095]">
                    {spotlightItem.partOfSpeech}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="spotlight-master-btn"
                    aria-pressed={isMastered}
                    onClick={() => onToggleMasteredVocab(spotlightItem.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isMastered
                        ? 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] border-transparent'
                        : 'bg-white dark:bg-[#1C1A17] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#1D7A67]/50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="spotlight-write-btn"
                    onClick={() => onOpenWritingChar(primaryChar)}
                    className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                    <span>Tập viết {primaryChar}</span>
                  </button>
                </div>
              </div>

              {/* Dual-Coding Centerpiece */}
              <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-5 space-y-3 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => speakWithNotice(spotlightItem.hanzi, preferences.speechRate)}
                    aria-label={`Nghe phát âm ${spotlightItem.hanzi}`}
                    title={`Bấm vào chữ ${spotlightItem.hanzi} để nghe phát âm`}
                    className="min-h-[44px] min-w-[44px] self-start px-3 py-2 rounded-2xl hover:bg-[#FAF6EE] dark:hover:bg-[#25221E] transition-colors cursor-pointer text-left shrink-0"
                  >
                    <span className="text-5xl sm:text-6xl font-bold leading-none block">
                      <ToneHanzi
                        hanzi={spotlightItem.hanzi}
                        tones={spotlightItem.tones}
                        enabled={preferences.toneColors}
                      />
                    </span>
                  </button>

                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      {preferences.showPinyin && (
                        <span className="font-mono text-lg sm:text-xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          <TonePinyin pinyin={spotlightItem.pinyin} enabled={preferences.toneColors} />
                        </span>
                      )}
                      {preferences.showHanViet && spotlightItem.hanViet && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FEF3C7] dark:bg-[#3A2C12] text-[#92400E] dark:text-[#FBBF24]">
                          Hán-Việt: {spotlightItem.hanViet}
                        </span>
                      )}
                    </div>

                    {/* Visual Tone Contour Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {spotlightItem.tones.map((tone, tIdx) => {
                        const toneInfo = TONES_DATA.find((t) => t.tone === tone) ?? TONES_DATA[4];
                        const erhua = isErhuaTrailingNeutral(spotlightItem, tIdx, tone);
                        const label = erhua ? 'Âm uốn lưỡi (-r)' : SHORT_TONE_LABELS[tone];
                        return (
                          <span
                            key={`${spotlightItem.id}-tone-${tIdx}`}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-bold ${TONE_COLORS[tone].bg} ${TONE_COLORS[tone].text} ${TONE_COLORS[tone].border}`}
                          >
                            <svg
                              viewBox="0 0 200 130"
                              className="w-7 h-5 shrink-0"
                              aria-hidden="true"
                            >
                              <path
                                d={toneInfo.svgPath}
                                stroke="currentColor"
                                strokeWidth="14"
                                strokeLinecap="round"
                                fill="none"
                              />
                            </svg>
                            <span>{label}</span>
                          </span>
                        );
                      })}
                    </div>

                    {/* Vietnamese Reading Bridge Badge (always visible) */}
                    <div>
                      <span className="inline-flex flex-wrap items-center gap-1 px-2.5 py-1 rounded-xl bg-[#E6F4F1] dark:bg-[#132E27] border border-[#B4DFD5] dark:border-[#245E4F] text-xs font-semibold text-[#146353] dark:text-[#6EE7B7]">
                        Âm đọc gần đúng (tham khảo):{' '}
                        <strong className="font-extrabold">
                          {getVietnameseReading(spotlightItem.pinyin, spotlightItem.id)}
                        </strong>
                      </span>
                    </div>

                    {/* Bold Vietnamese Meaning */}
                    <div className="text-xl sm:text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
                      {spotlightItem.meaning}
                    </div>
                  </div>
                </div>

                {/* 1-Tap Audio Action Row */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAE3D5] dark:border-[#342F29]">
                  <button
                    type="button"
                    data-testid="spotlight-speak-btn"
                    onClick={() => speakWithNotice(spotlightItem.hanzi, preferences.speechRate)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Nghe phát âm</span>
                  </button>

                  <button
                    type="button"
                    data-testid="spotlight-speak-slow-btn"
                    onClick={() => speakWithNotice(spotlightItem.hanzi, 0.65)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2] dark:hover:bg-[#382320] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Nghe chậm 0.65x</span>
                  </button>
                </div>
              </div>

              {/* Concise 1-Line Memory Hook */}
              {(spotlightItem.mnemonic || spotlightItem.radicalsNote) && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm flex items-start gap-2 border ${
                    sandhiHighlighted
                      ? 'bg-[#FEF9EC] dark:bg-[#2E2513] border-[#F5DFA6] dark:border-[#6B501B] text-[#7A5412] dark:text-[#FDE68A]'
                      : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29] text-[#5C574F] dark:text-[#B8B0A4]'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#C4871D] dark:text-[#FBBF24]" />
                  <p className="min-w-0 leading-relaxed">
                    <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Mẹo nhớ:</strong>{' '}
                    {spotlightItem.mnemonic || spotlightItem.radicalsNote}
                  </p>
                </div>
              )}

              {/* Live Example Sentence Box */}
              <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-3.5 sm:p-4 space-y-2 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Ví dụ thực tế · Chạm chữ Hán để xem nghĩa tại chỗ</span>
                    </div>
                    <div className="font-hanzi text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      <ClickableHanziText
                        text={spotlightItem.example.hanzi}
                        activeToken={exampleLookupText}
                        speechRate={preferences.speechRate}
                        onSelectToken={(tok) => {
                          notifyIfTtsUnavailable();
                          setExampleLookupText((prev) => (prev === tok ? null : tok));
                        }}
                      />
                    </div>
                    {preferences.showPinyin && (
                      <p className="font-mono text-xs text-[#6E675C] dark:text-[#A8A095]">
                        {spotlightItem.example.pinyin}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm font-semibold text-[#1D7A67] dark:text-[#34D399]">
                      {spotlightItem.example.meaning}
                    </p>
                  </div>

                  <SpeakButton
                    text={spotlightItem.example.hanzi}
                    rate={preferences.speechRate}
                    size="sm"
                  />
                </div>

                {exampleLookupText && (
                  <InlineWordCard
                    tokenText={exampleLookupText}
                    speechRate={preferences.speechRate}
                    onClose={() => setExampleLookupText(null)}
                    onOpenWritingChar={onOpenWritingChar}
                    onSelectToken={(tok) => {
                      notifyIfTtsUnavailable();
                      setExampleLookupText(tok);
                    }}
                  />
                )}
              </div>

              {/* Minimum-Tap Progression Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  data-testid="spotlight-prev-word-btn"
                  disabled={safeSpotlightIdx === 0}
                  onClick={handlePrevSpotlightWord}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Từ trước</span>
                </button>

                <span className="text-xs font-bold text-[#6E675C] dark:text-[#A8A095]">
                  Từ {safeSpotlightIdx + 1}/{activeChunkItems.length}
                </span>

                {safeSpotlightIdx < activeChunkItems.length - 1 ? (
                  <button
                    type="button"
                    data-testid="spotlight-next-word-btn"
                    onClick={handleNextSpotlightWord}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] hover:opacity-90 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-opacity shadow-xs"
                  >
                    <span>Nghe &amp; Sang từ tiếp →</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="spotlight-finish-chunk-btn"
                    onClick={handleStartChunkQuiz}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                  >
                    <span>Nhớ nhanh nhóm này →</span>
                  </button>
                )}
              </div>
              </div>
            </div>
          ) : chunkQuizActive && quizTarget ? (
            /* 15-Second In-Chunk Active Recall Mode */
            <div
              data-testid="chunk-recall-quiz"
              className="rounded-2xl border border-[#B4DFD5] dark:border-[#245E4F] bg-[#F4FBF8] dark:bg-[#132620] p-4 sm:p-6 space-y-4 min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#146353] dark:text-[#6EE7B7]">
                  Kiểm tra nhanh {activeChunk.label} · Câu {safeQuizStepIdx + 1}/{activeChunkItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    stopAudioAndTimers();
                    setChunkQuizActive(false);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#5C574F] dark:text-[#B8B0A4] cursor-pointer"
                >
                  Quay lại thẻ từ
                </button>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => speakWithNotice(quizTarget.hanzi, preferences.speechRate)}
                    aria-label={`Nghe lại từ ${quizTarget.hanzi}`}
                    className="min-h-[44px] min-w-[44px] px-2 py-1 rounded-xl hover:bg-[#FAF6EE] dark:hover:bg-[#25221E] text-left cursor-pointer"
                  >
                    <span className="text-4xl sm:text-5xl font-bold">
                      <ToneHanzi
                        hanzi={quizTarget.hanzi}
                        tones={quizTarget.tones}
                        enabled={preferences.toneColors}
                      />
                    </span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakWithNotice(quizTarget.hanzi, preferences.speechRate)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>Nghe lại</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowQuizPinyinHint((prev) => !prev)}
                      aria-pressed={showQuizPinyinHint}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] text-[#8C6214] dark:text-[#FDE68A] border border-[#F5DFA6] dark:border-[#6B501B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4 shrink-0" />
                      <span>{showQuizPinyinHint ? 'Ẩn Pinyin' : 'Gợi ý Pinyin'}</span>
                    </button>
                  </div>
                </div>

                {showQuizPinyinHint && (
                  <div className="text-xs sm:text-sm font-mono font-bold text-[#146353] dark:text-[#6EE7B7] bg-[#E6F4F1] dark:bg-[#132E27] rounded-xl px-3 py-2">
                    {quizTarget.pinyin} · ({getVietnameseReading(quizTarget.pinyin, quizTarget.id)})
                  </div>
                )}

                <p className="text-xs font-bold text-[#6E675C] dark:text-[#A8A095]">
                  Chọn nghĩa tiếng Việt đúng:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {quizOptions.map((opt, idx) => {
                    const isWrong = wrongOptionIndices.includes(idx);
                    const isRight = quizSolved && opt.id === quizTarget.id;

                    let btnClass =
                      'bg-[#FCFBF8] dark:bg-[#221F1B] border-[#E5DDD0] dark:border-[#342F29] text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#1D7A67]';
                    if (isRight) {
                      btnClass =
                        'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] font-bold';
                    } else if (isWrong) {
                      btnClass =
                        'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                    } else if (quizSolved) {
                      btnClass =
                        'bg-white/60 dark:bg-[#1C1A17]/60 border-[#EAE3D5] dark:border-[#342F29] text-[#6E675C] dark:text-[#A8A095] opacity-70';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`chunk-quiz-opt-${idx}`}
                        disabled={quizSolved || isWrong}
                        onClick={() => handleChooseQuizOption(opt, idx)}
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
                      >
                        {opt.meaning}
                      </button>
                    );
                  })}
                </div>

                {wrongOptionIndices.length > 0 && !quizSolved && (
                  <p className="text-xs font-bold text-[#B42318] dark:text-[#FCA5A5]">
                    Chưa đúng — hãy bấm Nghe lại hoặc chọn đáp án khác
                  </p>
                )}

                {quizSolved && (
                  <div className="rounded-xl bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] px-3 py-2 text-xs sm:text-sm font-bold">
                    ✓ Chính xác! {quizTarget.hanzi} ({quizTarget.pinyin}) = {quizTarget.meaning}
                  </div>
                )}
              </div>

              {quizSolved && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleRetryChunkQuiz}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#5C574F] dark:text-[#B8B0A4] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Làm lại</span>
                  </button>

                  {safeQuizStepIdx < activeChunkItems.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNextQuizStep}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Câu tiếp theo</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  ) : safeChunkIdx < chunks.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleAdvanceToNextChunk}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Sang Nhóm tiếp theo →</span>
                    </button>
                  ) : onCompleteLessonAndNext ? (
                    <button
                      type="button"
                      onClick={onCompleteLessonAndNext}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {hasNextLesson
                          ? `Hoàn thành Bài ${lesson.number} & Sang Bài ${lesson.number + 1} →`
                          : `Hoàn thành Bài ${lesson.number} ✓`}
                      </span>
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}

          {/* Active-Chunk Word Strip (4-5 tappable word cards) */}
          <div
            data-testid="active-chunk-strip"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
          >
            {activeChunkItems.map((item, idx) => {
              const active = !chunkQuizActive && idx === safeSpotlightIdx;
              const done = masteredVocabIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`chunk-word-btn-${item.id}`}
                  onClick={() => handleSelectSpotlightWord(idx, item)}
                  className={`min-h-[44px] p-2.5 rounded-xl border text-left transition-colors cursor-pointer space-y-0.5 ${
                    active
                      ? 'bg-[#FDF2F0] dark:bg-[#2A1C1A] border-[#C9372C] dark:border-[#F87171]'
                      : done
                        ? 'bg-[#F4FBF8] dark:bg-[#132620] border-[#B4DFD5] dark:border-[#245E4F]'
                        : 'bg-[#FCFBF8] dark:bg-[#221F1B] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-hanzi text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                      {item.hanzi}
                    </span>
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7A67] dark:text-[#34D399] shrink-0" />
                    )}
                  </div>
                  {preferences.showPinyin && (
                    <div className="font-mono text-[11px] text-[#6E675C] dark:text-[#A8A095] truncate">
                      {item.pinyin}
                    </div>
                  )}
                  <div className="text-[11px] font-semibold text-[#1D7A67] dark:text-[#34D399] truncate">
                    {item.meaning}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. TAB 2: Dialogue Mode */}
      {guidedMode === 'dialogue' && (
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Bài khóa &amp; Hội thoại ({lesson.dialogue.length} lượt)
              </h3>
              <p className="text-xs text-[#6E675C] dark:text-[#A8A095]">
                Chạm vào từng chữ Hán trong câu để nghe và tra nghĩa ngay tại chỗ.
              </p>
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
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#2C2721] text-[11px] font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                        {line.speaker}
                      </span>
                      <span className="text-[11px] text-[#6E675C] dark:text-[#A8A095]">
                        {line.role}
                      </span>
                    </div>

                    <div className="font-hanzi text-lg sm:text-xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      <ClickableHanziText
                        text={line.hanzi}
                        activeToken={dialogueLookup?.lineIdx === idx ? dialogueLookup.text : null}
                        speechRate={preferences.speechRate}
                        onSelectToken={(tok) => {
                          notifyIfTtsUnavailable();
                          setDialogueLookup((prev) =>
                            prev?.lineIdx === idx && prev.text === tok ? null : { lineIdx: idx, text: tok },
                          );
                        }}
                      />
                    </div>

                    {dialogueLookup?.lineIdx === idx && (
                      <InlineWordCard
                        tokenText={dialogueLookup.text}
                        speechRate={preferences.speechRate}
                        onClose={() => setDialogueLookup(null)}
                        onOpenWritingChar={onOpenWritingChar}
                        onSelectToken={(tok) => {
                          notifyIfTtsUnavailable();
                          setDialogueLookup({ lineIdx: idx, text: tok });
                        }}
                      />
                    )}

                    {preferences.showPinyin && (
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

                  <SpeakButton text={line.hanzi} rate={preferences.speechRate} size="sm" />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
