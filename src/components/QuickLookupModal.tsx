import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, PenTool, Search, X } from 'lucide-react';
import { LESSONS_DATA } from '../data/lessonsData';
import { VOCAB_DATA } from '../data/vocabData';
import type { Lesson, UserPreferences, VocabItem } from '../types/learning';
import { stripDiacritics } from '../utils/speech';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';

export interface QuickLookupModalProps {
  open: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onOpenWritingChar: (char: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onTrackLookup?: () => void;
}

const SUGGESTED_QUERIES = ['你好', 'xiexie', 'học sinh', 'cà phê', 'tiến bộ'];

function findLessonForVocab(item: VocabItem): Lesson | undefined {
  return (
    LESSONS_DATA.find((l) => l.vocabIds.includes(item.id)) ??
    LESSONS_DATA.find((l) => l.id === item.lessonId)
  );
}

const QuickLookupDialogContent: React.FC<Omit<QuickLookupModalProps, 'open'>> = ({
  onClose,
  preferences,
  onOpenWritingChar,
  onOpenLesson,
  onTrackLookup,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trackedQueryRef = useRef<string>('');

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed || !onTrackLookup) return;
    const normalized = stripDiacritics(trimmed);
    if (normalized === trackedQueryRef.current) return;

    const timer = window.setTimeout(() => {
      trackedQueryRef.current = normalized;
      onTrackLookup();
    }, 400);

    return () => window.clearTimeout(timer);
  }, [trimmed, onTrackLookup]);

  const results = useMemo(() => {
    if (!trimmed) return [];
    const lowerRaw = trimmed.toLowerCase();
    const norm = stripDiacritics(trimmed);
    const normCompact = norm.replace(/\s+/g, '');

    const scored: { item: VocabItem; score: number }[] = [];

    for (const item of VOCAB_DATA) {
      const pinyinNorm = stripDiacritics(item.pinyin);
      const pinyinCompact = pinyinNorm.replace(/\s+/g, '');
      const hanVietNorm = stripDiacritics(item.hanViet);
      const meaningNorm = stripDiacritics(item.meaning);

      let score = 0;
      if (item.hanzi === trimmed) {
        score = 100;
      } else if (item.hanzi.includes(trimmed)) {
        score = 80;
      } else if (pinyinCompact === normCompact || pinyinNorm === norm) {
        score = 75;
      } else if (pinyinCompact.startsWith(normCompact) || pinyinNorm.startsWith(norm)) {
        score = 60;
      } else if (
        pinyinNorm.includes(norm) ||
        pinyinCompact.includes(normCompact) ||
        item.pinyin.toLowerCase().includes(lowerRaw)
      ) {
        score = 45;
      } else if (hanVietNorm.includes(norm)) {
        score = 40;
      } else if (meaningNorm.includes(norm) || item.meaning.toLowerCase().includes(lowerRaw)) {
        score = 30;
      }

      if (score > 0) {
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 30).map((entry) => entry.item);
  }, [trimmed]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label="Tra cứu nhanh từ vựng HSK 1–3"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-2xl bg-[#FBF9F5] dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] shadow-2xl overflow-hidden">
        {/* Header & Search Input */}
        <div className="p-3.5 sm:p-4 border-b border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#181613] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Search className="w-4 h-4 shrink-0 text-[#C9372C] dark:text-[#F87171]" />
              <h2 className="text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                Tra cứu nhanh từ vựng ({VOCAB_DATA.length} từ HSK 1–3)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng tra cứu nhanh"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#6E675C] dark:text-[#A8A095] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#6E675C] dark:text-[#A8A095] absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập Hán tự, Pinyin không dấu (nihao), Hán-Việt hoặc nghĩa Việt..."
              aria-label="Tìm kiếm từ vựng nhanh"
              className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#25221E] border border-[#E5DDD0] dark:border-[#342F29] focus:border-[#C9372C] dark:focus:border-[#F87171] focus:outline-none text-sm text-[#1C1B18] dark:text-[#F3EFE8] placeholder:text-[#6E675C] dark:placeholder:text-[#A8A095]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Xóa từ khóa"
                className="absolute right-0 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#6E675C] dark:text-[#A8A095] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Results / Empty Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-2.5">
          {!trimmed ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-[#6E675C] dark:text-[#A8A095]">
                Gõ bất kỳ từ nào bằng chữ Hán, Pinyin không dấu, âm Hán-Việt hoặc nghĩa tiếng Việt.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {SUGGESTED_QUERIES.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setQuery(sample)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#25221E] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-semibold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Không tìm thấy từ nào khớp với &ldquo;{trimmed}&rdquo;
              </p>
              <p className="text-xs text-[#6E675C] dark:text-[#A8A095]">
                Thử tìm bằng Pinyin không dấu (vd: <span className="font-mono">xiexie</span>) hoặc nghĩa ngắn gọn hơn.
              </p>
            </div>
          ) : (
            results.map((item) => {
              const lesson = findLessonForVocab(item);
              const firstChar = Array.from(item.hanzi)[0] ?? item.hanzi;

              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-white dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-2xl font-bold leading-none">
                        <ToneHanzi
                          hanzi={item.hanzi}
                          tones={item.tones}
                          enabled={preferences.toneColors}
                        />
                      </span>
                      <span className="text-sm font-semibold">
                        <TonePinyin pinyin={item.pinyin} enabled={preferences.toneColors} />
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F4EFE6] dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] border border-[#EAE3D5] dark:border-[#342F29]">
                        {item.hanViet}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7]">
                        {item.level}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {item.meaning}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <SpeakButton
                      text={item.hanzi}
                      rate={preferences.speechRate}
                      size="sm"
                      ariaLabel={`Nghe phát âm ${item.hanzi}`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onOpenWritingChar(firstChar);
                        onClose();
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF6EE] dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PenTool className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                      <span>Viết</span>
                    </button>
                    {lesson && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenLesson(lesson.id);
                          onClose();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>Mở Bài {lesson.number}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export const QuickLookupModal: React.FC<QuickLookupModalProps> = ({
  open,
  onClose,
  preferences,
  onOpenWritingChar,
  onOpenLesson,
  onTrackLookup,
}) => {
  if (!open) return null;

  return (
    <QuickLookupDialogContent
      onClose={onClose}
      preferences={preferences}
      onOpenWritingChar={onOpenWritingChar}
      onOpenLesson={onOpenLesson}
      onTrackLookup={onTrackLookup}
    />
  );
};
