import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  PenTool,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { CHARACTER_FORMATION_TYPES, RADICALS_DATA, STROKE_ORDER_RULES } from '../data/radicalsData';
import { VOCAB_DATA } from '../data/vocabData';
import type { RadicalItem, ReadingViewMode, UserPreferences, VocabItem } from '../types/learning';
import type { PreservedViewProps, RadicalsViewContext } from '../types/navigation';
import { extractUniqueHanzi, speakChinese } from '../utils/speech';
import { BackBar } from './BackBar';
import { SpeakButton } from './ToneText';
import { ViewModeSwitcher } from './ViewModeSwitcher';

interface RadicalsViewProps extends PreservedViewProps<RadicalsViewContext> {
  speechRate: number;
  onOpenWritingChar: (char: string) => void;
  readingViewMode?: ReadingViewMode;
  onUpdatePreferences?: (patch: Partial<UserPreferences>) => void;
}

const CATEGORIES = ['Tất cả', 'Con người', 'Tự nhiên', 'Đời sống', 'Hành động'] as const;

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getMatchingVocabsForRadical(radical: RadicalItem): VocabItem[] {
  const rad = radical.radical;
  const variant = radical.variant;
  const escapedUpper = escapeRegExp(radical.hanViet.toUpperCase());
  const titleCase =
    radical.hanViet.charAt(0).toUpperCase() + radical.hanViet.slice(1).toLowerCase();
  const escapedTitle = escapeRegExp(titleCase);
  const structuralHanVietRegex = new RegExp(
    `(?:(?:^|[^\\p{L}])${escapedUpper}(?=$|[^\\p{L}])|(?:[Bb]ộ\\s+)${escapedTitle}(?=$|[^\\p{L}]))`,
    'u'
  );

  return VOCAB_DATA.filter((v) => {
    if (v.hanzi.includes(rad) || (variant && v.hanzi.includes(variant))) {
      return true;
    }
    const note = v.radicalsNote ?? '';
    if (!note) return false;
    if (note.includes(rad) || (variant && note.includes(variant))) {
      return true;
    }
    return structuralHanVietRegex.test(note);
  });
}

interface RadicalFlashcardDeckProps {
  items: RadicalItem[];
  initialRadicalId?: string;
  speechRate: number;
  onOpenWritingChar: (char: string) => void;
  onSelectRadical: (item: RadicalItem) => void;
}

const RadicalFlashcardDeck: React.FC<RadicalFlashcardDeckProps> = ({
  items,
  initialRadicalId,
  speechRate,
  onOpenWritingChar,
  onSelectRadical,
}) => {
  const itemsSignature = useMemo(() => items.map((item) => item.id).join('|'), [items]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-10 text-center space-y-2">
        <p className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
          Chưa có bộ thủ nào trong nhóm này
        </p>
        <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
          Hãy chọn danh mục khác để tiếp tục ôn tập bộ thủ.
        </p>
      </div>
    );
  }

  return (
    <RadicalFlashcardDeckInner
      key={itemsSignature}
      items={items}
      initialRadicalId={initialRadicalId}
      speechRate={speechRate}
      onOpenWritingChar={onOpenWritingChar}
      onSelectRadical={onSelectRadical}
    />
  );
};

const RadicalFlashcardDeckInner: React.FC<RadicalFlashcardDeckProps> = ({
  items,
  initialRadicalId,
  speechRate,
  onOpenWritingChar,
  onSelectRadical,
}) => {
  const [cardIndex, setCardIndex] = useState(() => {
    if (!initialRadicalId) return 0;
    const idx = items.findIndex((item) => item.id === initialRadicalId);
    return idx >= 0 ? idx : 0;
  });
  const [flipped, setFlipped] = useState(false);

  const total = items.length;
  const safeIndex = Math.min(cardIndex, total - 1);
  const current = items[safeIndex];

  const matchingVocabs = useMemo(
    () => (current ? getMatchingVocabsForRadical(current) : []),
    [current]
  );

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    const nextIdx = (safeIndex - 1 + total) % total;
    setFlipped(false);
    setCardIndex(nextIdx);
    onSelectRadical(items[nextIdx]);
  }, [items, onSelectRadical, safeIndex, total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    const nextIdx = (safeIndex + 1) % total;
    setFlipped(false);
    setCardIndex(nextIdx);
    onSelectRadical(items[nextIdx]);
  }, [items, onSelectRadical, safeIndex, total]);

  const toggleFlip = useCallback(() => {
    setFlipped((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!current) return;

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
        speakChinese(current.radical, speechRate);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [current, goNext, goPrev, speechRate, toggleFlip]);

  if (!current) return null;

  const progressPct = Math.round(((safeIndex + 1) / total) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Counter & Flip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C574F] dark:text-[#B8B0A4]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
            Thẻ {safeIndex + 1} / {total}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#EAE3D5] dark:border-[#342F29] font-medium">
            {current.category}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleFlip}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 font-semibold transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Lật thẻ</span>
        </button>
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
          className={`relative w-full min-h-[430px] sm:min-h-[410px] transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT */}
          <div
            className={`absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-[#1C1A17] border-2 border-[#EAE3D5] dark:border-[#342F29] shadow-md p-6 sm:p-7 flex flex-col items-center justify-between text-center ${
              flipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                  {current.strokes} nét
                </span>
                {current.variant && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FDECEC] dark:bg-[#331817] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F5C2BE] dark:border-[#6E2823]">
                    Biến thể: {current.variant}
                  </span>
                )}
              </div>
              <SpeakButton text={current.radical} rate={speechRate} size="md" />
            </div>

            <div className="my-auto flex flex-col items-center gap-3 py-4">
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl mizige-grid border-2 border-[#C9372C]/45 dark:border-[#F87171]/45 flex items-center justify-center font-hanzi text-6xl sm:text-7xl font-bold text-[#1C1B18] dark:text-[#F3EFE8] shadow-inner">
                {current.radical}
              </div>
              {current.variant && (
                <div className="text-xs font-medium text-[#7A7368] dark:text-[#B8B0A4]">
                  Dạng ghép bên cạnh:{' '}
                  <span className="font-hanzi text-lg font-bold text-[#C9372C] dark:text-[#F87171]">
                    {current.variant}
                  </span>
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A7368] dark:text-[#B8B0A4]">
              <RotateCw className="w-3.5 h-3.5" />
              <span>Nhấn vào thẻ để lật xem Hán-Việt, câu chuyện & ví dụ LEGO</span>
            </div>
          </div>

          {/* BACK */}
          <div
            className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[#FCFBF8] dark:bg-[#1C1A17] border-2 border-[#C9372C]/30 dark:border-[#F87171]/35 shadow-md p-5 sm:p-6 flex flex-col justify-between overflow-y-auto text-left ${
              !flipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EAE3D5] dark:border-[#342F29]">
                <div className="flex items-center gap-3">
                  <span className="font-hanzi text-4xl font-bold text-[#C9372C] dark:text-[#F87171]">
                    {current.radical}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#FEF3C7] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border border-transparent dark:border-[#6B501B]">
                        BỘ {current.hanViet}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#1D7A67] dark:text-[#34D399]">
                        {current.pinyin}
                      </span>
                      <span className="text-xs text-[#7A7368] dark:text-[#B8B0A4]">{current.strokes} nét</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-0.5">
                      {current.meaning}
                    </h3>
                  </div>
                </div>
                <SpeakButton text={current.radical} rate={speechRate} size="sm" />
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-3">
                  <div className="text-xs font-bold text-[#5C574F] dark:text-[#B8B0A4] mb-0.5">
                    🖼️ Nguồn gốc tượng hình
                  </div>
                  <p className="text-[#3A3731] dark:text-[#E5DFD5] leading-relaxed">{current.pictographStory}</p>
                </div>

                <div className="rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-3 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
                  <p className="text-[#4A3A15] dark:text-[#FDE68A] leading-relaxed">
                    <strong>Mẹo nhận diện:</strong> {current.mnemonic}
                  </p>
                </div>
              </div>

              {/* LEGO Examples */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                  Chữ Hán lắp ghép từ bộ {current.radical}
                </div>
                <div className="space-y-1.5">
                  {current.examples.map((ex) => (
                    <div
                      key={ex.hanzi}
                      className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#25221E] px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="font-hanzi text-2xl font-bold text-[#C9372C] dark:text-[#F87171] shrink-0">
                          {ex.hanzi}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap text-xs">
                            <span className="font-mono font-bold text-[#1C1B18] dark:text-[#F3EFE8]">{ex.pinyin}</span>
                            <span className="font-bold text-[#9A630E] dark:text-[#FBBF24]">({ex.hanViet})</span>
                            <span className="font-semibold text-[#1D7A67] dark:text-[#34D399]">— {ex.meaning}</span>
                          </div>
                          <p className="text-[11px] text-[#5C574F] dark:text-[#B8B0A4] truncate">{ex.breakdown}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <SpeakButton text={ex.hanzi} rate={speechRate} size="sm" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWritingChar(ex.hanzi);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 transition-colors cursor-pointer"
                          title={`Tập viết chữ ${ex.hanzi}`}
                          aria-label={`Tập viết chữ ${ex.hanzi}`}
                        >
                          <PenTool className="w-3.5 h-3.5 shrink-0" />
                          <span>Viết</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {matchingVocabs.length > 0 && (
                <div className="text-[11px] text-[#6B655D] dark:text-[#B8B0A4] flex items-center gap-1.5 pt-1">
                  <BookOpen className="w-3.5 h-3.5 text-[#1D7A67] dark:text-[#34D399]" />
                  <span>
                    Có <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">{matchingVocabs.length}</strong> từ vựng
                    HSK liên quan trong giáo trình (xem chi tiết ở chế độ Danh sách gọn).
                  </span>
                </div>
              )}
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
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Trước</span>
        </button>

        <div className="hidden sm:block text-[11px] text-[#7A7368] dark:text-[#B8B0A4] text-center">
          Phím tắt:{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">
            ←
          </kbd>{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">
            →
          </kbd>{' '}
          chuyển ·{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">
            Space
          </kbd>{' '}
          lật ·{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono">
            S
          </kbd>{' '}
          phát âm
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={total <= 1}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <span>Sau</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const RadicalsView: React.FC<RadicalsViewProps> = ({
  speechRate,
  onOpenWritingChar,
  readingViewMode,
  onUpdatePreferences,
  backAction,
  preservedContext,
  onContextChange,
  restoreToken,
}) => {
  const [prevRestoreToken, setPrevRestoreToken] = useState(restoreToken);
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>(
    preservedContext?.selectedCategory ?? 'Tất cả'
  );
  const [selectedRadical, setSelectedRadical] = useState<RadicalItem>(
    () =>
      RADICALS_DATA.find((r) => r.id === preservedContext?.selectedRadicalId) ?? RADICALS_DATA[0]
  );
  const [activeSection, setActiveSection] = useState<'radicals' | 'rules'>(
    preservedContext?.activeSection ?? 'radicals'
  );
  const [localViewMode, setLocalViewMode] = useState<ReadingViewMode>('list');

  if (restoreToken !== prevRestoreToken) {
    setPrevRestoreToken(restoreToken);
    if (preservedContext) {
      setSelectedCategory(preservedContext.selectedCategory);
      setSelectedRadical(
        RADICALS_DATA.find((r) => r.id === preservedContext.selectedRadicalId) ?? RADICALS_DATA[0]
      );
      setActiveSection(preservedContext.activeSection);
    }
  }

  const listTopRef = useRef<HTMLDivElement>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const onContextChangeRef = useRef(onContextChange);

  useEffect(() => {
    onContextChangeRef.current = onContextChange;
  }, [onContextChange]);

  const currentViewMode = readingViewMode ?? localViewMode;

  const handleViewModeChange = (nextMode: ReadingViewMode) => {
    setLocalViewMode(nextMode);
    onUpdatePreferences?.({ readingViewMode: nextMode });
  };

  const filteredRadicals = useMemo(() => {
    if (selectedCategory === 'Tất cả') return RADICALS_DATA;
    return RADICALS_DATA.filter((r) => r.category === selectedCategory);
  }, [selectedCategory]);

  const activeRadical = useMemo(
    () =>
      filteredRadicals.find((r) => r.id === selectedRadical.id) ??
      filteredRadicals[0] ??
      selectedRadical,
    [filteredRadicals, selectedRadical]
  );

  useEffect(() => {
    onContextChangeRef.current?.({
      selectedCategory,
      selectedRadicalId: activeRadical.id,
      activeSection,
    });
  }, [selectedCategory, activeRadical.id, activeSection]);

  const handleSelectRadicalFromList = (item: RadicalItem) => {
    setSelectedRadical(item);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.requestAnimationFrame(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const matchingVocabs = useMemo(
    () => getMatchingVocabsForRadical(activeRadical),
    [activeRadical]
  );

  return (
    <div className="space-y-6">
      {backAction && (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel}
          onBack={backAction.onBack}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C4871D] dark:text-[#FBBF24]">
            Bước 2 · Giải mã chữ Hán
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
            Bộ thủ cốt lõi & Cấu tạo Chữ Hán
          </h2>
          <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
            Chữ Hán không phải là những nét vẽ ngẫu nhiên — chúng được lắp ghép như LEGO từ các bộ thủ mang nghĩa!
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] self-start max-w-full">
          <button
            type="button"
            onClick={() => setActiveSection('radicals')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeSection === 'radicals'
                ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
            }`}
          >
            18 Bộ thủ vàng
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('rules')}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeSection === 'rules'
                ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
            }`}
          >
            Lục Thư & 7 Quy tắc viết
          </button>
        </div>
      </div>

      {activeSection === 'radicals' ? (
        <div className="space-y-5">
          {/* Category Filters & ViewModeSwitcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] border-[#1C1B18] dark:border-[#F3EFE8]'
                      : 'bg-white dark:bg-[#1C1A17] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#1C1B18]/40 dark:hover:border-[#F3EFE8]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#7A7368] dark:text-[#B8B0A4]">
                {filteredRadicals.length} bộ thủ
              </span>
              <ViewModeSwitcher
                mode={currentViewMode}
                onChange={handleViewModeChange}
                listLabel="Danh sách gọn"
                flashcardLabel="Thẻ Bộ thủ"
              />
            </div>
          </div>

          {currentViewMode === 'flashcard' ? (
            <RadicalFlashcardDeck
              items={filteredRadicals}
              initialRadicalId={activeRadical.id}
              speechRate={speechRate}
              onOpenWritingChar={onOpenWritingChar}
              onSelectRadical={setSelectedRadical}
            />
          ) : (
            <div className="grid lg:grid-cols-12 gap-5 items-start">
              {/* Compact Radical List (~52px per row) */}
              <div ref={listTopRef} className="min-w-0 lg:col-span-5 space-y-1.5 scroll-mt-24">
                {filteredRadicals.map((item) => {
                  const active = activeRadical.id === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`min-h-[52px] min-w-0 px-3 py-1.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-sm'
                          : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#1C1B18] dark:text-[#F3EFE8]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectRadicalFromList(item)}
                        className="flex-1 min-w-0 min-h-[44px] flex items-center gap-2.5 text-left cursor-pointer py-0.5"
                      >
                        <div className="w-12 shrink-0 font-hanzi text-xl font-bold leading-none text-center">
                          {item.radical}
                          {item.variant && (
                            <span
                              className={`text-sm ml-0.5 ${
                                active ? 'text-white/85' : 'text-[#C9372C] dark:text-[#F87171]'
                              }`}
                            >
                              /{item.variant}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`text-xs font-bold tracking-wide shrink-0 ${
                                active ? 'text-[#FDE68A]' : 'text-[#9A630E] dark:text-[#FBBF24]'
                              }`}
                            >
                              {item.hanViet}
                            </span>
                            <span
                              className={`text-xs sm:text-sm font-medium truncate min-w-0 ${
                                active ? 'text-white' : 'text-[#1C1B18] dark:text-[#F3EFE8]'
                              }`}
                            >
                              {item.meaning}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${
                            active
                              ? 'bg-white/15 text-white'
                              : 'bg-[#F4EFE6] dark:bg-[#26221D] text-[#6B655D] dark:text-[#B8B0A4]'
                          }`}
                        >
                          {item.strokes} nét
                        </span>
                        <SpeakButton
                          text={item.radical}
                          rate={speechRate}
                          size="sm"
                          variant={active ? 'ghost' : 'subtle'}
                          className={
                            active
                              ? 'text-white! dark:text-white! hover:text-white! dark:hover:text-white! hover:bg-white/15! dark:hover:bg-white/15!'
                              : ''
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Radical Anatomy Detail Panel */}
              <div
                ref={detailPanelRef}
                className="min-w-0 lg:col-span-7 lg:sticky lg:top-20 scroll-mt-24 bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 shadow-xs space-y-5"
              >
                <div className="lg:hidden flex items-center justify-between gap-2 pb-3 border-b border-[#EAE3D5] dark:border-[#342F29]">
                  <button
                    type="button"
                    onClick={() =>
                      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/45 cursor-pointer transition-colors"
                  >
                    <span>↑ Chọn bộ thủ khác</span>
                  </button>
                  <span className="text-xs font-semibold text-[#7A7368] dark:text-[#B8B0A4]">
                    Đang xem bộ {activeRadical.radical}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl mizige-grid border-2 border-[#C9372C]/40 dark:border-[#F87171]/45 flex items-center justify-center font-hanzi text-4xl sm:text-5xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {activeRadical.radical}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#FEF3C7] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border border-transparent dark:border-[#6B501B]">
                          BỘ {activeRadical.hanViet}
                        </span>
                        <span className="text-xs text-[#7A7368] dark:text-[#B8B0A4]">
                          {activeRadical.strokes} nét
                        </span>
                        {activeRadical.variant && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FDECEC] dark:bg-[#331817] text-[#C9372C] dark:text-[#FCA5A5] border border-transparent dark:border-[#6E2823]">
                            Biến thể: {activeRadical.variant}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
                        {activeRadical.meaning}
                      </h3>
                      <div className="text-sm font-mono text-[#1D7A67] dark:text-[#34D399] font-semibold">
                        {activeRadical.pinyin}
                      </div>
                    </div>
                  </div>
                  <SpeakButton text={activeRadical.radical} rate={speechRate} size="md" variant="solid" className="shrink-0" />
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4">
                    <div className="text-xs font-bold text-[#5C574F] dark:text-[#B8B0A4] mb-1">
                      🖼️ Nguồn gốc tượng hình
                    </div>
                    <p className="text-sm text-[#3A3731] dark:text-[#E5DFD5] leading-relaxed">
                      {activeRadical.pictographStory}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-4 flex items-start gap-2.5">
                    <Lightbulb className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#4A3A15] dark:text-[#FDE68A] leading-relaxed">
                      <strong>Mẹo nhận diện nhanh:</strong> {activeRadical.mnemonic}
                    </p>
                  </div>
                </div>

                {/* Character LEGO Breakdown */}
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                    Chữ Hán lắp ghép từ bộ {activeRadical.radical}
                  </div>
                  {activeRadical.examples.map((ex) => (
                    <div
                      key={ex.hanzi}
                      className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#25221E] p-3.5 flex items-center justify-between gap-2 sm:gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className="font-hanzi text-3xl font-bold text-[#C9372C] dark:text-[#F87171] shrink-0">
                          {ex.hanzi}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                              {ex.pinyin}
                            </span>
                            <span className="text-[11px] font-bold text-[#9A630E] dark:text-[#FBBF24]">
                              ({ex.hanViet})
                            </span>
                            <span className="text-sm font-semibold text-[#1D7A67] dark:text-[#34D399]">
                              — {ex.meaning}
                            </span>
                          </div>
                          <p className="text-xs text-[#5C574F] dark:text-[#B8B0A4] mt-0.5 break-words">{ex.breakdown}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <SpeakButton text={ex.hanzi} rate={speechRate} size="sm" />
                        <button
                          type="button"
                          onClick={() => onOpenWritingChar(ex.hanzi)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 transition-colors cursor-pointer"
                          title={`Tập viết chữ ${ex.hanzi}`}
                          aria-label={`Tập viết chữ ${ex.hanzi}`}
                        >
                          <PenTool className="w-3.5 h-3.5 shrink-0" />
                          <span>Tập viết</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* R3: Radical-to-Vocab Cross-Links */}
                <div className="pt-4 border-t border-[#EAE3D5] dark:border-[#342F29] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#1D7A67] dark:text-[#34D399]" />
                      <span className="truncate">Từ vựng HSK chứa bộ {activeRadical.radical}</span>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F]">
                      {matchingVocabs.length} từ
                    </span>
                  </div>

                  {matchingVocabs.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                      {matchingVocabs.map((vocab) => {
                        const chars = extractUniqueHanzi(vocab.hanzi);
                        return (
                          <div
                            key={vocab.id}
                            className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#25221E] px-3 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-hanzi text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                                  {vocab.hanzi}
                                </span>
                                <span className="font-mono text-xs font-semibold text-[#1D7A67] dark:text-[#34D399]">
                                  {vocab.pinyin}
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A]">
                                  {vocab.hanViet}
                                </span>
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F4EFE6] dark:bg-[#1C1A17] text-[#6B655D] dark:text-[#B8B0A4]">
                                  {vocab.level}
                                </span>
                              </div>
                              <div className="text-xs text-[#4A463F] dark:text-[#D5CEC3] truncate mt-0.5">
                                {vocab.meaning}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
                              <SpeakButton text={vocab.hanzi} rate={speechRate} size="sm" />
                              {chars.slice(0, 2).map((ch) => (
                                <button
                                  key={ch}
                                  type="button"
                                  onClick={() => onOpenWritingChar(ch)}
                                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/40 transition-colors cursor-pointer"
                                  title={`Tập viết chữ ${ch}`}
                                >
                                  <PenTool className="w-3.5 h-3.5 shrink-0" />
                                  <span>{chars.length > 1 ? ch : 'Tập viết'}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-[#7A7368] dark:text-[#B8B0A4] italic">
                      Chưa có từ vựng bổ sung nào trong giáo trình chứa trực tiếp bộ này.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* SECTION 2: CHARACTER FORMATION & 7 STROKE RULES */
        <div className="space-y-6">
          {/* 4 Main Types of Hanzi Formation */}
          <section className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C9372C] dark:text-[#F87171]" />
              <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                4 Cách tạo chữ Hán cốt lõi (Bí mật nhớ 80% từ vựng)
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {CHARACTER_FORMATION_TYPES.map((type) => (
                <div
                  key={type.name}
                  className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8]">{type.name}</h4>
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171]">
                        {type.ratio}
                      </span>
                    </div>
                    <p className="text-sm text-[#4A463F] dark:text-[#D5CEC3] mt-1.5 leading-relaxed">
                      {type.description}
                    </p>
                  </div>
                  <div className="text-xs text-[#1D7A67] dark:text-[#34D399] font-medium pt-2 border-t border-[#EAE3D5] dark:border-[#342F29]">
                    Ví dụ: {type.examples}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 7 Golden Stroke Order Rules */}
          <section className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                7 Quy tắc vàng về Thứ tự nét bút (Bút thuận · 笔顺)
              </h3>
              <p className="text-xs sm:text-sm text-[#6B655D] dark:text-[#B8B0A4] mt-0.5">
                Viết đúng thứ tự nét giúp chữ cân đối đẹp mắt và gõ/viết tay trên điện thoại nhận diện chính xác 100%.
                Nhấn vào chữ mẫu để xem mô phỏng viết từng nét!
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {STROKE_ORDER_RULES.map((rule) => (
                <div
                  key={rule.step}
                  className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#25221E] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#C9372C] dark:text-[#F87171]">
                        QUY TẮC #{rule.step}
                      </span>
                      <span className="font-hanzi-sans text-xs text-[#7A7368] dark:text-[#B8B0A4]">
                        {rule.chinese}
                      </span>
                    </div>
                    <h4 className="font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8] mt-1">{rule.rule}</h4>
                    <p className="text-xs text-[#5C574F] dark:text-[#B8B0A4] mt-1.5 leading-relaxed">
                      {rule.detail}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-[#EAE3D5] dark:border-[#342F29]">
                    <div className="w-12 h-12 rounded-xl mizige-grid border border-[#C9372C]/35 dark:border-[#F87171]/40 flex items-center justify-center font-hanzi text-2xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {rule.example}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenWritingChar(rule.example)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] hover:text-white dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <PenTool className="w-3.5 h-3.5 shrink-0" />
                      Xem mô phỏng
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
