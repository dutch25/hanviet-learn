import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  List,
  PenTool,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import type { ReadingViewMode, UserPreferences, VocabItem } from '../types/learning';
import { extractUniqueHanzi, speakChinese } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';

interface ViewModeSwitcherProps {
  mode: ReadingViewMode;
  onChange: (mode: ReadingViewMode) => void;
  listLabel?: string;
  flashcardLabel?: string;
}

export const ViewModeSwitcher: React.FC<ViewModeSwitcherProps> = ({
  mode,
  onChange,
  listLabel = 'Danh sách gọn',
  flashcardLabel = 'Thẻ Flashcard',
}) => {
  return (
    <div
      className="inline-flex items-center p-1 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29]"
      role="group"
      aria-label="Chế độ hiển thị"
    >
      <button
        type="button"
        data-testid="view-mode-list"
        aria-pressed={mode === 'list'}
        onClick={() => onChange('list')}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          mode === 'list'
            ? 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] shadow-xs'
            : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
        }`}
      >
        <List className="w-4 h-4 shrink-0" />
        <span>{listLabel}</span>
      </button>
      <button
        type="button"
        data-testid="view-mode-flashcard"
        aria-pressed={mode === 'flashcard'}
        onClick={() => onChange('flashcard')}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          mode === 'flashcard'
            ? 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] shadow-xs'
            : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
        }`}
      >
        <Layers className="w-4 h-4 shrink-0" />
        <span>{flashcardLabel}</span>
      </button>
    </div>
  );
};

interface VocabFlashcardDeckProps {
  items: VocabItem[];
  preferences: UserPreferences;
  showHanViet?: boolean;
  masteredVocabIds: string[];
  onToggleMasteredVocab: (vocabId: string) => void;
  onOpenWritingChar: (char: string) => void;
  onOpenLesson?: (lessonId: string) => void;
  initialIndex?: number;
  initialFlipped?: boolean;
  initialShuffled?: boolean;
  initialShuffleSeed?: number;
  onDeckStateChange?: (state: {
    index: number;
    flipped: boolean;
    shuffled: boolean;
    shuffleSeed: number;
  }) => void;
}

export const VocabFlashcardDeck: React.FC<VocabFlashcardDeckProps> = ({
  items,
  preferences,
  showHanViet,
  masteredVocabIds,
  onToggleMasteredVocab,
  onOpenWritingChar,
  onOpenLesson,
  initialIndex,
  initialFlipped,
  initialShuffled,
  initialShuffleSeed,
  onDeckStateChange,
}) => {
  const itemsSignature = useMemo(() => items.map((item) => item.id).join('|'), [items]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-10 text-center space-y-2">
        <p className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
          Chưa có từ vựng nào để hiển thị
        </p>
        <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
          Hãy điều chỉnh bộ lọc hoặc từ khóa tìm kiếm để xem các thẻ từ vựng.
        </p>
      </div>
    );
  }

  return (
    <VocabFlashcardDeckInner
      key={itemsSignature}
      items={items}
      preferences={preferences}
      showHanViet={showHanViet}
      masteredVocabIds={masteredVocabIds}
      onToggleMasteredVocab={onToggleMasteredVocab}
      onOpenWritingChar={onOpenWritingChar}
      onOpenLesson={onOpenLesson}
      initialIndex={initialIndex}
      initialFlipped={initialFlipped}
      initialShuffled={initialShuffled}
      initialShuffleSeed={initialShuffleSeed}
      onDeckStateChange={onDeckStateChange}
    />
  );
};

const VocabFlashcardDeckInner: React.FC<VocabFlashcardDeckProps> = ({
  items,
  preferences,
  showHanViet,
  masteredVocabIds,
  onToggleMasteredVocab,
  onOpenWritingChar,
  onOpenLesson,
  initialIndex = 0,
  initialFlipped = false,
  initialShuffled = false,
  initialShuffleSeed = 0,
  onDeckStateChange,
}) => {
  const [cardIndex, setCardIndex] = useState(() =>
    Math.max(0, Math.min(initialIndex, Math.max(0, items.length - 1))),
  );
  const [flipped, setFlipped] = useState(initialFlipped);
  const [shuffled, setShuffled] = useState(initialShuffled);
  const [shuffleSeed, setShuffleSeed] = useState(initialShuffleSeed);
  const onDeckStateChangeRef = useRef(onDeckStateChange);
  const didMountRef = useRef(false);

  useEffect(() => {
    onDeckStateChangeRef.current = onDeckStateChange;
  }, [onDeckStateChange]);

  const deckItems = useMemo(() => {
    if (!shuffled || items.length <= 1) return items;
    const copy = [...items];
    // Deterministic Fisher-Yates seeded by shuffleSeed + item count
    let seed = shuffleSeed + copy.length * 31 + 17;
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }, [items, shuffled, shuffleSeed]);

  const total = deckItems.length;
  const safeIndex = Math.min(cardIndex, total - 1);
  const currentCard = deckItems[safeIndex];

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    onDeckStateChangeRef.current?.({
      index: safeIndex,
      flipped,
      shuffled,
      shuffleSeed,
    });
  }, [safeIndex, flipped, shuffled, shuffleSeed]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setFlipped(false);
    setCardIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % total);
  }, [total]);

  const toggleFlip = useCallback(() => {
    setFlipped((prev) => !prev);
  }, []);

  const toggleShuffle = () => {
    const next = !shuffled;
    setShuffled(next);
    if (next) {
      setShuffleSeed((s) => s + 1);
    }
    setCardIndex(0);
    setFlipped(false);
  };

  useEffect(() => {
    if (!currentCard) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) {
          return;
        }
        if (event.key === ' ' && target.closest('button, a') !== null) {
          return;
        }
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === ' ') {
        event.preventDefault();
        toggleFlip();
      } else if (event.key === 's' || event.key === 'S') {
        event.preventDefault();
        speakChinese(currentCard.hanzi, preferences.speechRate);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentCard, goNext, goPrev, preferences.speechRate, toggleFlip]);

  if (!currentCard) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-10 text-center space-y-2">
        <p className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
          Chưa có từ vựng nào để hiển thị
        </p>
        <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
          Hãy điều chỉnh bộ lọc hoặc từ khóa tìm kiếm để xem các thẻ từ vựng.
        </p>
      </div>
    );
  }

  const isMastered = masteredVocabIds.includes(currentCard.id);
  const chars = extractUniqueHanzi(currentCard.hanzi);
  const progressPct = Math.round(((safeIndex + 1) / total) * 100);
  const shouldShowHanViet = showHanViet ?? preferences.showHanViet;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Counter & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C574F] dark:text-[#B8B0A4]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
            Thẻ {safeIndex + 1} / {total}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#EAE3D5] dark:border-[#342F29] font-medium">
            {currentCard.level}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleShuffle}
            aria-pressed={shuffled}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border font-semibold transition-colors cursor-pointer ${
              shuffled
                ? 'bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] border-[#C9372C]/30 dark:border-[#F87171]/35'
                : 'bg-white dark:bg-[#1C1A17] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
            }`}
          >
            <Shuffle className="w-4 h-4 shrink-0" />
            <span>Trộn thẻ</span>
          </button>

          <button
            type="button"
            onClick={toggleFlip}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 font-semibold transition-colors cursor-pointer"
          >
            <RotateCw className="w-4 h-4 shrink-0" />
            <span>Lật thẻ</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-[#EAE3D5] dark:bg-[#2A2621] overflow-hidden">
        <div
          className="h-full bg-[#C9372C] dark:bg-[#F87171] rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3D Flip Card */}
      <div
        onClick={toggleFlip}
        className="perspective-1000 cursor-pointer select-none"
      >
        <div
          className={`relative w-full min-h-[420px] sm:min-h-[390px] transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT */}
          <div
            className={`absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-[#1C1A17] border-2 border-[#EAE3D5] dark:border-[#342F29] shadow-md p-5 sm:p-7 flex flex-col items-center justify-between text-center ${
              flipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                {currentCard.level} · {currentCard.partOfSpeech}
              </span>

              <div
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMasteredVocab(currentCard.id);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isMastered
                      ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                      : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#1D7A67]/40 dark:hover:border-[#34D399]/40'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{isMastered ? '✓ Đã thuộc' : 'Đánh dấu thuộc'}</span>
                </button>
                <SpeakButton text={currentCard.hanzi} rate={preferences.speechRate} size="md" />
              </div>
            </div>

            <div className="space-y-3 my-auto py-4">
              <div className="text-5xl sm:text-6xl font-bold tracking-wider text-[#1C1B18] dark:text-[#F3EFE8]">
                <ToneHanzi
                  hanzi={currentCard.hanzi}
                  tones={currentCard.tones}
                  enabled={preferences.toneColors}
                />
              </div>
              {preferences.showPinyin && (
                <div className="font-mono text-xl font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                  <TonePinyin pinyin={currentCard.pinyin} enabled={preferences.toneColors} />
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A7368] dark:text-[#B8B0A4]">
              <RotateCw className="w-4 h-4" />
              <span>Nhấn vào thẻ để lật xem nghĩa, cách đọc & ví dụ</span>
            </div>
          </div>

          {/* BACK */}
          <div
            className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[#FCFBF8] dark:bg-[#1C1A17] border-2 border-[#C9372C]/30 dark:border-[#F87171]/35 shadow-md p-5 sm:p-6 flex flex-col justify-between overflow-y-auto ${
              !flipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="space-y-3">
              {/* Top row: Hanzi + Pinyin + Han-Viet + Audio */}
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#EAE3D5] dark:border-[#342F29]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-4xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      <ToneHanzi
                        hanzi={currentCard.hanzi}
                        tones={currentCard.tones}
                        enabled={preferences.toneColors}
                      />
                    </span>
                    {preferences.showPinyin && (
                      <span className="font-mono text-lg font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                        <TonePinyin pinyin={currentCard.pinyin} enabled={preferences.toneColors} />
                      </span>
                    )}
                    <span className="text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] border border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]">
                      Đọc: {getVietnameseReading(currentCard.pinyin, currentCard.id)}
                    </span>
                    {shouldShowHanViet && currentCard.hanViet && (
                      <span
                        data-testid="flashcard-hanviet-badge"
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#5C574F] dark:text-[#D5CEC3]"
                      >
                        Hán-Việt: {currentCard.hanViet}
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{currentCard.meaning}</p>
                </div>

                <SpeakButton text={currentCard.hanzi} rate={preferences.speechRate} size="sm" />
              </div>

              {/* Radicals & Mnemonic */}
              {(currentCard.radicalsNote || currentCard.mnemonic) && (
                <div className="space-y-2 text-sm">
                  {currentCard.radicalsNote && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-[#F4EFE6]/70 dark:bg-[#25221E] text-[#4A453E] dark:text-[#D5CEC3]">
                      <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Cấu tạo chữ:</strong>{' '}
                      {currentCard.radicalsNote}
                    </div>
                  )}
                  {currentCard.mnemonic && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6]/70 dark:border-[#6B501B] text-[#6E4B12] dark:text-[#FDE68A]">
                      <strong>Mẹo nhớ:</strong> {currentCard.mnemonic}
                    </div>
                  )}
                </div>
              )}

              {/* Example sentence */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#7A7368] dark:text-[#B8B0A4]">
                    Câu ví dụ
                  </div>
                  <div className="font-hanzi text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                    {currentCard.example.hanzi}
                  </div>
                  {preferences.showPinyin && (
                    <div className="font-mono text-sm text-[#5C574F] dark:text-[#B8B0A4]">
                      {currentCard.example.pinyin}
                    </div>
                  )}
                  <div className="text-sm sm:text-base font-medium text-[#1D7A67] dark:text-[#34D399]">{currentCard.example.meaning}</div>
                </div>
                <SpeakButton text={currentCard.example.hanzi} rate={preferences.speechRate} size="sm" />
              </div>
            </div>

            {/* Bottom actions */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="pt-3 mt-3 border-t border-[#EAE3D5] dark:border-[#342F29] flex flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {chars.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenWritingChar(ch);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 cursor-pointer"
                  >
                    <PenTool className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                    <span>Tập viết {ch}</span>
                  </button>
                ))}
                {onOpenLesson && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenLesson(currentCard.lessonId);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border border-[#E5DDD0] dark:border-[#342F29] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Mở bài học</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMasteredVocab(currentCard.id);
                }}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  isMastered
                    ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                    : 'bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] border-transparent hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isMastered ? '✓ Đã thuộc' : 'Đánh dấu thuộc'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={total <= 1}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Trước</span>
        </button>

        <div className="hidden sm:block text-[11px] text-[#7A7368] dark:text-[#B8B0A4] text-center">
          Phím tắt: <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">←</kbd>{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">→</kbd> chuyển ·{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">Space</kbd> lật ·{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">S</kbd> phát âm
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={total <= 1}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <span>Sau</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};
