import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpenText,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  Languages,
  Lightbulb,
  PenTool,
  Play,
  Sparkles,
  Square,
} from 'lucide-react';
import { READING_PASSAGES } from '../data/readingData';
import { VOCAB_BY_ID } from '../data/vocabData';
import type {
  HskLevel,
  ReadingPassage,
  ReadingSentence,
  ReadingToken,
  ReadingViewMode,
} from '../types/learning';
import { playFeedbackSound } from '../utils/soundFeedback';
import { extractUniqueHanzi, speakChinese, stopSpeaking } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import type { ReadingViewProps } from '../types/navigation';
import { BackBar } from './BackBar';
import { SpeakButton, ToneHanzi, ToneLegendBar, TonePinyin } from './ToneText';
import { ViewModeSwitcher } from './ViewModeSwitcher';

interface SelectedTokenState {
  sentenceId: string;
  tokenIndex: number;
  token: ReadingToken;
}

export const ReadingView: React.FC<ReadingViewProps> = ({
  selectedPassageId: controlledPassageId,
  onSelectPassage,
  progress,
  onToggleMasteredVocab,
  onMarkReadingCompleted,
  onAddXp,
  onOpenWritingChar,
  onUpdatePreferences,
  onTrackActivity,
  onLogMistake,
  backAction,
  preservedContext,
  onContextChange,
  restoreToken,
}) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | HskLevel>(
    preservedContext?.levelFilter ?? 'ALL'
  );
  const [internalPassageId, setInternalPassageId] = useState<string | null>(
    preservedContext?.selectedPassageId ?? null
  );
  const selectedPassageId = controlledPassageId !== undefined ? controlledPassageId : internalPassageId;
  const [pinyinOverride, setPinyinOverride] = useState<{ pref: boolean; value: boolean } | null>(
    preservedContext?.pinyinOverride ?? null
  );
  const showPinyin =
    pinyinOverride && pinyinOverride.pref === progress.preferences.showPinyin
      ? pinyinOverride.value
      : progress.preferences.showPinyin;
  const [showTranslation, setShowTranslation] = useState<boolean>(
    preservedContext?.showTranslation ?? true
  );
  const [showGrammarNotes, setShowGrammarNotes] = useState<boolean>(
    preservedContext?.showGrammarNotes ?? true
  );
  const [selectedToken, setSelectedToken] = useState<SelectedTokenState | null>(
    preservedContext?.selectedToken ?? null
  );
  const [flashcardIdx, setFlashcardIdx] = useState<number>(preservedContext?.flashcardIdx ?? 0);

  // Audio sequential playback state & refs
  const [playingSentenceIdx, setPlayingSentenceIdx] = useState<number | null>(null);
  const audioTimerRef = useRef<number | null>(null);
  const playbackStoppedRef = useRef<boolean>(true);
  const playbackSessionRef = useRef<number>(0);

  // Comprehension quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(
    preservedContext?.quizAnswers ?? {}
  );
  const [awardedQuizIds, setAwardedQuizIds] = useState<Record<string, boolean>>({});
  const [syncedRestoreToken, setSyncedRestoreToken] = useState(restoreToken);
  const onContextChangeRef = useRef(onContextChange);
  const prevAudioRestoreTokenRef = useRef(restoreToken);

  if (restoreToken !== undefined && restoreToken !== syncedRestoreToken) {
    setSyncedRestoreToken(restoreToken);
    setLevelFilter(preservedContext?.levelFilter ?? 'ALL');
    if (controlledPassageId === undefined) {
      setInternalPassageId(preservedContext?.selectedPassageId ?? null);
    }
    setPinyinOverride(preservedContext?.pinyinOverride ?? null);
    setShowTranslation(preservedContext?.showTranslation ?? true);
    setShowGrammarNotes(preservedContext?.showGrammarNotes ?? true);
    setSelectedToken(preservedContext?.selectedToken ?? null);
    setFlashcardIdx(preservedContext?.flashcardIdx ?? 0);
    setQuizAnswers(preservedContext?.quizAnswers ?? {});
    setPlayingSentenceIdx(null);
  }

  useEffect(() => {
    onContextChangeRef.current = onContextChange;
  }, [onContextChange]);

  useEffect(() => {
    if (restoreToken === undefined || restoreToken === prevAudioRestoreTokenRef.current) {
      return;
    }
    prevAudioRestoreTokenRef.current = restoreToken;
    playbackStoppedRef.current = true;
    playbackSessionRef.current += 1;
    if (audioTimerRef.current !== null) {
      window.clearTimeout(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    stopSpeaking();
  }, [restoreToken]);

  useEffect(() => {
    onContextChangeRef.current?.({
      levelFilter,
      selectedPassageId,
      flashcardIdx,
      pinyinOverride,
      showTranslation,
      showGrammarNotes,
      selectedToken,
      quizAnswers,
    });
  }, [
    levelFilter,
    selectedPassageId,
    flashcardIdx,
    pinyinOverride,
    showTranslation,
    showGrammarNotes,
    selectedToken,
    quizAnswers,
  ]);

  const clearAudioTimer = () => {
    if (audioTimerRef.current !== null) {
      window.clearTimeout(audioTimerRef.current);
      audioTimerRef.current = null;
    }
  };

  const stopPassageAudio = () => {
    playbackStoppedRef.current = true;
    playbackSessionRef.current += 1;
    clearAudioTimer();
    stopSpeaking();
    setPlayingSentenceIdx(null);
  };

  // Auto-scroll the currently playing sentence into view
  useEffect(() => {
    if (playingSentenceIdx === null) return;
    const el = document.querySelector<HTMLElement>(`[data-reading-sentence-idx="${playingSentenceIdx}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [playingSentenceIdx]);

  // Cleanup timer & TTS on unmount
  useEffect(() => {
    return () => {
      playbackStoppedRef.current = true;
      playbackSessionRef.current += 1;
      if (audioTimerRef.current !== null) {
        window.clearTimeout(audioTimerRef.current);
        audioTimerRef.current = null;
      }
      stopSpeaking();
    };
  }, []);

  const selectedPassage: ReadingPassage | null = useMemo(
    () => READING_PASSAGES.find((p) => p.id === selectedPassageId) ?? null,
    [selectedPassageId]
  );

  const handleOpenPassage = (passageId: string | null) => {
    stopPassageAudio();
    setSelectedToken(null);
    setFlashcardIdx(0);
    setQuizAnswers({});
    if (onSelectPassage) {
      onSelectPassage(passageId);
    } else {
      setInternalPassageId(passageId);
    }
  };

  const playPassageSequentially = (passage: ReadingPassage, startIndex = 0) => {
    stopPassageAudio();
    const sessionId = playbackSessionRef.current;
    playbackStoppedRef.current = false;

    const playStep = (index: number) => {
      if (playbackStoppedRef.current || playbackSessionRef.current !== sessionId) {
        return;
      }
      if (index >= passage.sentences.length) {
        setPlayingSentenceIdx(null);
        return;
      }

      setPlayingSentenceIdx(index);
      if (progress.preferences.readingViewMode === 'flashcard') {
        setFlashcardIdx(index);
      }

      const sentenceText = passage.sentences[index].tokens.map((t) => t.hanzi).join('');
      speakChinese(sentenceText, progress.preferences.speechRate, () => {
        if (playbackStoppedRef.current || playbackSessionRef.current !== sessionId) {
          return;
        }
        audioTimerRef.current = window.setTimeout(() => {
          playStep(index + 1);
        }, 450);
      });
    };

    playStep(startIndex);
  };

  const handleViewModeChange = (mode: ReadingViewMode) => {
    onUpdatePreferences({ readingViewMode: mode });
  };

  const getSentenceText = (sentence: ReadingSentence): string =>
    sentence.tokens.map((t) => t.hanzi).join('');

  const handleSelectToken = (sentenceId: string, tokenIndex: number, token: ReadingToken) => {
    if (token.isPunctuation) return;
    setSelectedToken({ sentenceId, tokenIndex, token });
  };

  const handleAnswerQuiz = (
    questionId: string,
    optionIdx: number,
    correctIndex: number,
    prompt: string,
    correctAnswer: string,
  ) => {
    if (quizAnswers[questionId] !== undefined) return;
    const isCorrect = optionIdx === correctIndex;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    playFeedbackSound(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) {
      if (!awardedQuizIds[questionId]) {
        setAwardedQuizIds((prev) => ({ ...prev, [questionId]: true }));
        onAddXp(15);
        onTrackActivity?.('quiz_correct', 1);
      }
    } else {
      onLogMistake?.({
        kind: 'quiz',
        key: questionId,
        hanzi: selectedPassage?.chineseTitle,
        prompt,
        correctAnswer,
      });
    }
  };

  // ==================== PASSAGE CATALOG ====================
  if (!selectedPassage) {
    const filteredPassages =
      levelFilter === 'ALL' ? READING_PASSAGES : READING_PASSAGES.filter((p) => p.level === levelFilter);
    const completedCount = READING_PASSAGES.filter((p) => progress.completedReadingIds.includes(p.id)).length;

    return (
      <div className="space-y-6">
        {backAction && (
          <BackBar
            label={backAction.label}
            contextTag={backAction.sublabel}
            onBack={backAction.onBack}
          />
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
              DuChinese-style · Đọc hiểu phân cấp
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
              Bài đọc phân cấp HSK 1–3
            </h2>
            <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
              Nhấn trực tiếp vào từng từ chữ Hán để tra Pinyin, âm Hán-Việt, chiết tự bộ thủ và nghe đọc trọn bài.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-end">
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F]">
              Đã đọc: {completedCount}/{READING_PASSAGES.length} bài
            </span>

            <div className="grid grid-cols-2 sm:inline-flex gap-1 p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] w-full sm:w-auto">
              {(['ALL', 'HSK 1', 'HSK 2', 'HSK 3'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    levelFilter === lvl
                      ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                      : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                  }`}
                >
                  {lvl === 'ALL' ? 'Tất cả' : lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredPassages.map((passage) => {
            const isCompleted = progress.completedReadingIds.includes(passage.id);
            const wordCount = passage.sentences.reduce(
              (acc, s) => acc + s.tokens.filter((t) => !t.isPunctuation).length,
              0
            );

            return (
              <button
                key={passage.id}
                type="button"
                onClick={() => handleOpenPassage(passage.id)}
                data-testid={`reading-card-${passage.id}`}
                className="w-full group bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 p-6 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4 text-left"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171]">
                        {passage.level}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                        {passage.topic}
                      </span>
                    </div>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        ✓ Đã đọc
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[#7A7368] dark:text-[#B8B0A4]">
                        <Clock className="w-3.5 h-3.5" />
                        {passage.estimatedMinutes} phút
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-hanzi text-2xl font-bold text-[#1C1B18] dark:text-[#F3EFE8] group-hover:text-[#C9372C] dark:group-hover:text-[#F87171] transition-colors">
                      {passage.chineseTitle}
                    </div>
                    {progress.preferences.showPinyin && (
                      <div className="font-mono text-xs text-[#6B655D] dark:text-[#B8B0A4] mt-0.5">
                        {passage.pinyinTitle}
                      </div>
                    )}
                    <h3 className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8] mt-1.5">
                      {passage.title}
                    </h3>
                  </div>

                  <p className="text-xs text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed">
                    {passage.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F1EAE0] dark:border-[#2B2621] flex items-center justify-between text-xs">
                  <span className="text-[#6B655D] dark:text-[#B8B0A4] font-medium">
                    {passage.sentences.length} câu · {wordCount} cụm từ · {passage.quiz.length} câu hỏi
                  </span>
                  <span className="font-bold text-[#C9372C] dark:text-[#F87171] group-hover:translate-x-0.5 transition-transform">
                    Đọc bài này →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== ACTIVE PASSAGE READER ====================
  const isCompleted = progress.completedReadingIds.includes(selectedPassage.id);
  const currentPassageIndex = READING_PASSAGES.findIndex((p) => p.id === selectedPassage.id);
  const prevPassage = currentPassageIndex > 0 ? READING_PASSAGES[currentPassageIndex - 1] : null;
  const nextPassage =
    currentPassageIndex >= 0 && currentPassageIndex < READING_PASSAGES.length - 1
      ? READING_PASSAGES[currentPassageIndex + 1]
      : null;

  const safeFlashcardIdx = Math.min(flashcardIdx, Math.max(0, selectedPassage.sentences.length - 1));
  const currentSentence = selectedPassage.sentences[safeFlashcardIdx];

  const inspectedVocab =
    selectedToken?.token.vocabId && VOCAB_BY_ID[selectedToken.token.vocabId]
      ? VOCAB_BY_ID[selectedToken.token.vocabId]
      : null;

  const inspectedChars = selectedToken ? extractUniqueHanzi(selectedToken.token.hanzi) : [];
  const isInspectedMastered = inspectedVocab ? progress.masteredVocabIds.includes(inspectedVocab.id) : false;

  const renderInlineWordInspector = (tokenState: SelectedTokenState) => {
    const inlineVocab =
      tokenState.token.vocabId && VOCAB_BY_ID[tokenState.token.vocabId]
        ? VOCAB_BY_ID[tokenState.token.vocabId]
        : null;
    const inlineChars = extractUniqueHanzi(tokenState.token.hanzi);
    const inlineMastered = inlineVocab
      ? progress.masteredVocabIds.includes(inlineVocab.id)
      : false;

    return (
      <div
        data-testid="word-inspector-inline"
        className="lg:hidden rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#C9372C]/35 dark:border-[#F87171]/40 p-4 space-y-3 shadow-xs"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
              Tra từ tại chỗ
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="font-hanzi text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                <ToneHanzi
                  hanzi={tokenState.token.hanzi}
                  tones={tokenState.token.tones}
                  enabled={progress.preferences.toneColors}
                />
              </span>
              <span className="font-mono text-sm font-bold text-[#C9372C] dark:text-[#F87171]">
                <TonePinyin
                  pinyin={tokenState.token.pinyin}
                  enabled={progress.preferences.toneColors}
                />
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {tokenState.token.pinyin && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] border border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]">
                  Đọc: {getVietnameseReading(tokenState.token.pinyin, inlineVocab?.id)}
                </span>
              )}
              {progress.preferences.showHanViet && (tokenState.token.hanViet || inlineVocab?.hanViet) && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-[#5C574F] dark:text-[#D5CEC3]">
                  Hán-Việt: {tokenState.token.hanViet || inlineVocab?.hanViet}
                </span>
              )}
              {inlineVocab && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#1C1A17] text-[#5C574F] dark:text-[#B8B0A4]">
                  {inlineVocab.level} · {inlineVocab.partOfSpeech}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedToken(null)}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-sm font-bold text-[#7A7368] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer shrink-0"
            aria-label="Đóng giải thích từ"
          >
            ✕
          </button>
        </div>

        <div className="p-3 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
            Nghĩa tiếng Việt
          </div>
          <p className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5">
            {tokenState.token.meaning || inlineVocab?.meaning || 'Đang cập nhật'}
          </p>
        </div>

        {inlineVocab && (inlineVocab.radicalsNote || inlineVocab.mnemonic) && (
          <div className="space-y-2 text-xs">
            {inlineVocab.radicalsNote && (
              <div className="px-3 py-2.5 rounded-xl bg-[#F4EFE6]/90 dark:bg-[#1C1A17] text-[#4A453E] dark:text-[#D5CEC3]">
                <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Chiết tự:</strong>{' '}
                {inlineVocab.radicalsNote}
              </div>
            )}
            {inlineVocab.mnemonic && (
              <div className="px-3 py-2.5 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] text-[#6E4B12] dark:text-[#FDE68A]">
                <strong className="text-[#9A630E] dark:text-[#FBBF24]">Mẹo nhớ:</strong>{' '}
                {inlineVocab.mnemonic}
              </div>
            )}
          </div>
        )}

        <div className="pt-2 border-t border-[#EAE3D5] dark:border-[#342F29] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <SpeakButton
              text={tokenState.token.hanzi}
              rate={progress.preferences.speechRate}
              size="md"
              label="Nghe từ"
            />
            {inlineChars.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => onOpenWritingChar(ch)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/45 dark:hover:border-[#F87171]/45 cursor-pointer transition-colors"
                title={`Tập viết chữ ${ch}`}
              >
                <PenTool className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                <span>Tập viết {ch}</span>
              </button>
            ))}
          </div>

          {inlineVocab && (
            <button
              type="button"
              onClick={() => onToggleMasteredVocab(inlineVocab.id)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                inlineMastered
                  ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                  : 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] border-transparent hover:opacity-90'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{inlineMastered ? '✓ Đã thuộc' : '+ Thuộc'}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderSentenceTokens = (sentence: ReadingSentence, isCompact: boolean) => (
    <div className="flex flex-wrap items-end gap-x-1.5 gap-y-2 leading-relaxed">
      {sentence.tokens.map((tok, tIdx) => {
        if (tok.isPunctuation) {
          return (
            <span
              key={`${sentence.id}-p-${tIdx}`}
              className={`font-hanzi select-none text-[#5C574F] dark:text-[#B8B0A4] ${
                isCompact ? 'text-xl sm:text-2xl pb-0.5' : 'text-2xl sm:text-3xl pb-1'
              }`}
            >
              {tok.hanzi}
            </span>
          );
        }

        const isSelected =
          selectedToken?.sentenceId === sentence.id && selectedToken?.tokenIndex === tIdx;

        return (
          <button
            key={`${sentence.id}-t-${tIdx}`}
            type="button"
            onClick={() => handleSelectToken(sentence.id, tIdx, tok)}
            title={`Tra từ: ${tok.hanzi}${tok.meaning ? ` (${tok.meaning})` : ''}`}
            className={`group inline-flex flex-col items-center justify-center min-h-[44px] min-w-[40px] px-2 py-1.5 rounded-xl transition-all cursor-pointer ${
              isSelected
                ? 'bg-[#C9372C]/12 dark:bg-[#F87171]/20 ring-2 ring-[#C9372C] dark:ring-[#F87171] shadow-2xs'
                : 'hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
            }`}
          >
            {showPinyin && (
              <span
                className={`font-mono leading-tight mb-0.5 ${
                  isCompact ? 'text-[11px]' : 'text-xs'
                } text-[#5C574F] dark:text-[#B8B0A4]`}
              >
                <TonePinyin pinyin={tok.pinyin} enabled={progress.preferences.toneColors} />
              </span>
            )}
            <span
              className={`font-hanzi font-bold leading-snug text-[#1C1B18] dark:text-[#F3EFE8] ${
                isCompact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              <ToneHanzi
                hanzi={tok.hanzi}
                tones={tok.tones}
                enabled={progress.preferences.toneColors}
              />
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Sticky Top BackBar */}
      {backAction ? (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel ?? selectedPassage.title}
          onBack={backAction.onBack}
          rightSlot={
            <button
              type="button"
              onClick={() => handleOpenPassage(null)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/45 dark:hover:border-[#F87171]/45 text-xs font-bold text-[#3A3731] dark:text-[#E5DFD5] cursor-pointer transition-colors"
            >
              <span>Danh sách bài đọc</span>
            </button>
          }
        />
      ) : (
        <BackBar
          label="Danh sách bài đọc"
          contextTag={selectedPassage.title}
          onBack={() => handleOpenPassage(null)}
          rightSlot={
            (prevPassage || nextPassage) ? (
              <div className="flex items-center gap-2">
                {prevPassage && (
                  <button
                    type="button"
                    onClick={() => handleOpenPassage(prevPassage.id)}
                    className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
                    aria-label="Bài trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Bài trước</span>
                  </button>
                )}
                {nextPassage && (
                  <button
                    type="button"
                    onClick={() => handleOpenPassage(nextPassage.id)}
                    className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
                    aria-label="Bài tiếp"
                  >
                    <span className="hidden sm:inline">Bài tiếp</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : undefined
          }
        />
      )}

      {/* Passage Header Card */}
      <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171]">
                {selectedPassage.level}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                {selectedPassage.topic}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#6B655D] dark:text-[#B8B0A4]">
                <Clock className="w-3.5 h-3.5" />
                {selectedPassage.estimatedMinutes} phút
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  ✓ Đã đọc
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
              <h2 className="font-hanzi text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                {selectedPassage.chineseTitle}
              </h2>
              {showPinyin && (
                <span className="font-mono text-sm text-[#6B655D] dark:text-[#B8B0A4]">
                  {selectedPassage.pinyinTitle}
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#3A3731] dark:text-[#E5DFD5]">
              {selectedPassage.title}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {playingSentenceIdx === null ? (
              <button
                type="button"
                onClick={() => playPassageSequentially(selectedPassage, 0)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] dark:hover:bg-[#E05C52] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Nghe toàn bài</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopPassageAudio}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Dừng phát</span>
              </button>
            )}

            <ViewModeSwitcher
              mode={progress.preferences.readingViewMode}
              onChange={handleViewModeChange}
              listLabel="Đọc cả bài"
              flashcardLabel="Từng câu"
            />
          </div>
        </div>

        {/* Reading Toggles + Tone Legend */}
        <div className="pt-3 border-t border-[#F1EAE0] dark:border-[#2B2621] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPinyinOverride({
                  pref: progress.preferences.showPinyin,
                  value: !showPinyin,
                })
              }
              aria-pressed={showPinyin}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showPinyin
                  ? 'bg-[#1D7A67]/10 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#34D399] border-[#1D7A67]/30 dark:border-[#34D399]/35'
                  : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{showPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              aria-pressed={showTranslation}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showTranslation
                  ? 'bg-[#2B5EB8]/10 dark:bg-[#60A5FA]/15 text-[#2B5EB8] dark:text-[#60A5FA] border-[#2B5EB8]/30 dark:border-[#60A5FA]/35'
                  : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
              }`}
            >
              {showTranslation ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showTranslation ? 'Ẩn dịch nghĩa' : 'Hiện dịch nghĩa'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrammarNotes((v) => !v)}
              aria-pressed={showGrammarNotes}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showGrammarNotes
                  ? 'bg-[#FEF9EC] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border-[#F5DFA6] dark:border-[#6B501B]'
                  : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Ghi chú ngữ pháp</span>
            </button>
          </div>

          {progress.preferences.toneColors && <ToneLegendBar />}
        </div>
      </div>

      {/* Main Split: Passage Content + Interactive Word Inspector */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Reading Content */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          {progress.preferences.readingViewMode === 'list' ? (
            <div className="space-y-3">
              {selectedPassage.sentences.map((sentence, idx) => {
                const isActiveAudio = playingSentenceIdx === idx;
                const sentenceText = getSentenceText(sentence);

                return (
                  <div
                    key={sentence.id}
                    data-reading-sentence-idx={idx}
                    className={`scroll-mt-24 rounded-2xl border p-4 sm:p-5 transition-all space-y-2.5 ${
                      isActiveAudio
                        ? 'bg-[#FEF9EC] dark:bg-[#2A2216] border-[#C9372C] dark:border-[#F87171] shadow-sm'
                        : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            isActiveAudio
                              ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white'
                              : 'bg-[#F4EFE6] dark:bg-[#26221D] text-[#6B655D] dark:text-[#B8B0A4]'
                          }`}
                        >
                          Câu {idx + 1}
                        </span>
                      </div>

                      <div
                        onClickCapture={() => {
                          if (playingSentenceIdx !== null) stopPassageAudio();
                        }}
                      >
                        <SpeakButton
                          text={sentenceText}
                          rate={progress.preferences.speechRate}
                          size="sm"
                          label="Nghe câu"
                        />
                      </div>
                    </div>

                    {renderSentenceTokens(sentence, true)}

                    {selectedToken &&
                      selectedToken.sentenceId === sentence.id &&
                      renderInlineWordInspector(selectedToken)}

                    {showTranslation && (
                      <p className="text-sm text-[#3A3731] dark:text-[#E5DFD5] pt-1 border-t border-[#F4EFE6] dark:border-[#2B2621]">
                        {sentence.translation}
                      </p>
                    )}

                    {showGrammarNotes && sentence.grammarNote && (
                      <div className="text-xs px-3 py-2 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] text-[#6E4B12] dark:text-[#FDE68A]">
                        <strong className="font-bold text-[#9A630E] dark:text-[#FBBF24]">Ngữ pháp:</strong>{' '}
                        {sentence.grammarNote}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            /* FLASHCARD / SENTENCE-BY-SENTENCE FOCUS MODE */
            currentSentence && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5C574F] dark:text-[#B8B0A4]">
                  <span className="font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                    Câu {safeFlashcardIdx + 1} / {selectedPassage.sentences.length}
                  </span>
                  <span className="lg:hidden">Nhấn vào từng từ để tra nghĩa ngay bên dưới</span>
                  <span className="hidden lg:inline">Nhấn vào từng từ để tra nghĩa chi tiết bên cạnh</span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-[#EAE3D5] dark:bg-[#2A2621] overflow-hidden">
                  <div
                    className="h-full bg-[#C9372C] dark:bg-[#F87171] rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        ((safeFlashcardIdx + 1) / Math.max(1, selectedPassage.sentences.length)) * 100
                      )}%`,
                    }}
                  />
                </div>

                <div
                  className={`rounded-3xl border-2 p-6 sm:p-7 space-y-5 transition-all ${
                    playingSentenceIdx === safeFlashcardIdx
                      ? 'bg-[#FEF9EC] dark:bg-[#2A2216] border-[#C9372C] dark:border-[#F87171]'
                      : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                      Câu {safeFlashcardIdx + 1} · {selectedPassage.level}
                    </span>

                    <div
                      onClickCapture={() => {
                        if (playingSentenceIdx !== null) stopPassageAudio();
                      }}
                    >
                      <SpeakButton
                        text={getSentenceText(currentSentence)}
                        rate={progress.preferences.speechRate}
                        size="md"
                        label="Nghe câu này"
                      />
                    </div>
                  </div>

                  <div className="py-2">{renderSentenceTokens(currentSentence, false)}</div>

                  {showTranslation ? (
                    <div className="p-3.5 rounded-2xl bg-[#FCFBF8] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] space-y-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                        Dịch nghĩa tiếng Việt
                      </div>
                      <p className="text-base font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                        {currentSentence.translation}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowTranslation(true)}
                      className="inline-flex items-center min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#2B5EB8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                    >
                      👁️ Hiện dịch nghĩa để kiểm tra
                    </button>
                  )}

                  {showGrammarNotes && currentSentence.grammarNote && (
                    <div className="text-xs px-3.5 py-2.5 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] text-[#6E4B12] dark:text-[#FDE68A]">
                      <strong className="font-bold text-[#9A630E] dark:text-[#FBBF24]">Ghi chú ngữ pháp:</strong>{' '}
                      {currentSentence.grammarNote}
                    </div>
                  )}
                </div>

                {selectedToken &&
                  selectedToken.sentenceId === currentSentence.id &&
                  renderInlineWordInspector(selectedToken)}

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={safeFlashcardIdx === 0}
                    onClick={() => setFlashcardIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Trước</span>
                  </button>

                  <button
                    type="button"
                    disabled={safeFlashcardIdx >= selectedPassage.sentences.length - 1}
                    onClick={() =>
                      setFlashcardIdx((i) => Math.min(selectedPassage.sentences.length - 1, i + 1))
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>Sau</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {/* RIGHT: Pleco/DuChinese-style Word Inspector (lg+ sidebar) */}
        <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
          {selectedToken ? (
            <div
              data-testid="word-inspector"
              className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#F1EAE0] dark:border-[#2B2621]">
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
                    Tra từ tại chỗ
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-4xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      <ToneHanzi
                        hanzi={selectedToken.token.hanzi}
                        tones={selectedToken.token.tones}
                        enabled={progress.preferences.toneColors}
                      />
                    </span>
                    <span className="font-mono text-base font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                      <TonePinyin
                        pinyin={selectedToken.token.pinyin}
                        enabled={progress.preferences.toneColors}
                      />
                    </span>
                  </div>
                </div>

                <SpeakButton
                  text={selectedToken.token.hanzi}
                  rate={progress.preferences.speechRate}
                  size="md"
                />
              </div>

              {/* Vietnamese Reading & Core/Extended Badge */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedToken.token.pinyin && (
                  <span className="text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] border border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]">
                    Đọc: {getVietnameseReading(selectedToken.token.pinyin, inspectedVocab?.id)}
                  </span>
                )}
                {progress.preferences.showHanViet && (selectedToken.token.hanViet || inspectedVocab?.hanViet) && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#5C574F] dark:text-[#D5CEC3]">
                    Hán-Việt: {selectedToken.token.hanViet || inspectedVocab?.hanViet}
                  </span>
                )}

                {inspectedVocab ? (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                    {inspectedVocab.level} · {inspectedVocab.partOfSpeech}
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EAF0FB] dark:bg-[#17243A] border border-[#C1D3F5] dark:border-[#2B4670] text-[#224A94] dark:text-[#93C5FD]">
                    Từ mở rộng ngoài HSK cốt lõi
                  </span>
                )}
              </div>

              {/* Meaning */}
              <div className="p-3.5 rounded-2xl bg-[#FCFBF8] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                  Nghĩa tiếng Việt
                </div>
                <p className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5">
                  {selectedToken.token.meaning || inspectedVocab?.meaning || 'Đang cập nhật'}
                </p>
              </div>

              {/* Radicals & Mnemonic when linked to VOCAB_BY_ID */}
              {inspectedVocab && (inspectedVocab.radicalsNote || inspectedVocab.mnemonic) && (
                <div className="space-y-2 text-xs">
                  {inspectedVocab.radicalsNote && (
                    <div className="px-3 py-2.5 rounded-xl bg-[#F4EFE6]/80 dark:bg-[#25221E] text-[#4A453E] dark:text-[#D5CEC3]">
                      <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Chiết tự:</strong>{' '}
                      {inspectedVocab.radicalsNote}
                    </div>
                  )}
                  {inspectedVocab.mnemonic && (
                    <div className="px-3 py-2.5 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] text-[#6E4B12] dark:text-[#FDE68A]">
                      <strong className="text-[#9A630E] dark:text-[#FBBF24]">Mẹo nhớ:</strong>{' '}
                      {inspectedVocab.mnemonic}
                    </div>
                  )}
                </div>
              )}

              {/* Writing buttons & Mastery Toggle */}
              <div className="pt-2 border-t border-[#F1EAE0] dark:border-[#2B2621] space-y-3">
                {inspectedChars.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {inspectedChars.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => onOpenWritingChar(ch)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/45 dark:hover:border-[#F87171]/45 cursor-pointer transition-colors"
                      >
                        <PenTool className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171]" />
                        <span>Tập viết {ch}</span>
                      </button>
                    ))}
                  </div>
                )}

                {inspectedVocab && (
                  <button
                    type="button"
                    onClick={() => onToggleMasteredVocab(inspectedVocab.id)}
                    className={`w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      isInspectedMastered
                        ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                        : 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] border-transparent hover:opacity-90'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isInspectedMastered ? '✓ Đã thuộc' : '+ Thuộc'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-dashed border-[#DCD2C0] dark:border-[#3A352E] p-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#C9372C] dark:text-[#F87171] mx-auto flex items-center justify-center">
                <BookOpenText className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Tra từ thông minh tại chỗ
                </h3>
                <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4] leading-relaxed">
                  Nhấn vào bất kỳ từ chữ Hán nào trong bài đọc để xem Pinyin, âm Hán-Việt, nghĩa tiếng Việt, chiết tự và luyện viết nét chữ.
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom Comprehension Quiz & Completion */}
      <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 space-y-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
              Củng cố bài đọc
            </span>
            <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#C9372C] dark:text-[#F87171]" />
              <span>Kiểm tra đọc hiểu (+15 XP / câu đúng)</span>
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onMarkReadingCompleted(selectedPassage.id)}
            disabled={isCompleted}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isCompleted
                ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F] cursor-default'
                : 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] hover:opacity-90 shadow-xs cursor-pointer'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>✓ Đã hoàn thành bài đọc</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Đánh dấu đã đọc (+30 XP)</span>
              </>
            )}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {selectedPassage.quiz.map((q, qIdx) => {
            const chosen = quizAnswers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#25221E] p-4 space-y-3"
              >
                <div className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                  Câu {qIdx + 1}: {q.prompt}
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isThisChosen = chosen === optIdx;
                    const isThisRight = optIdx === q.correctIndex;

                    let optionStyle =
                      'bg-white dark:bg-[#1C1A17] border-[#E5DDD0] dark:border-[#342F29] text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50';

                    if (isAnswered) {
                      if (isThisRight) {
                        optionStyle =
                          'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] font-semibold';
                      } else if (isThisChosen) {
                        optionStyle =
                          'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                      } else {
                        optionStyle =
                          'bg-white/60 dark:bg-[#1C1A17]/60 border-[#EAE3D5] dark:border-[#342F29] text-[#7A7368] dark:text-[#7E766B]';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() =>
                          handleAnswerQuiz(
                            q.id,
                            optIdx,
                            q.correctIndex,
                            q.prompt,
                            q.options[q.correctIndex] ?? '',
                          )
                        }
                        className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${optionStyle} ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`text-xs px-3 py-2 rounded-xl border ${
                      isCorrect
                        ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]'
                        : 'bg-[#FDECEC] dark:bg-[#331817] border-[#F5C2BE] dark:border-[#6E2823] text-[#B42318] dark:text-[#FCA5A5]'
                    }`}
                  >
                    <strong>{isCorrect ? 'Chính xác (+15 XP)!' : 'Chưa đúng rồi:'}</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Reading Navigation */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleOpenPassage(null)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] text-sm font-semibold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Về danh sách bài đọc
        </button>

        <div className="flex items-center gap-2">
          {prevPassage && (
            <button
              type="button"
              onClick={() => handleOpenPassage(prevPassage.id)}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Bài trước</span>
            </button>
          )}
          {nextPassage && (
            <button
              type="button"
              onClick={() => handleOpenPassage(nextPassage.id)}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
            >
              <span>Bài tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
