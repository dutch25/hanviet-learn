import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, PenTool, Search, Star, X } from 'lucide-react';
import { VOCAB_DATA } from '../data/vocabData';
import type { HskLevel, ReadingViewMode, VocabItem } from '../types/learning';
import type { DictionaryViewProps } from '../types/navigation';
import { extractUniqueHanzi, stripDiacritics } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { BackBar } from './BackBar';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';
import { ViewModeSwitcher, VocabFlashcardDeck } from './ViewModeSwitcher';

interface RadicalFilterDef {
  char: string;
  label: string;
  glyphs: string[];
  vnNames: string[];
}

const RADICAL_FILTERS: RadicalFilterDef[] = [
  { char: '亻', label: 'Nhân', glyphs: ['亻', '人'], vnNames: ['nhân'] },
  { char: '女', label: 'Nữ', glyphs: ['女'], vnNames: ['nữ'] },
  { char: '口', label: 'Khẩu', glyphs: ['口'], vnNames: ['khẩu'] },
  { char: '氵', label: 'Thủy', glyphs: ['氵', '水'], vnNames: ['thủy'] },
  { char: '木', label: 'Mộc', glyphs: ['木'], vnNames: ['mộc'] },
  { char: '心', label: 'Tâm', glyphs: ['心', '忄'], vnNames: ['tâm'] },
  { char: '讠', label: 'Ngôn', glyphs: ['讠', '言'], vnNames: ['ngôn'] },
  { char: '扌', label: 'Thủ', glyphs: ['扌', '手'], vnNames: ['thủ'] },
  { char: '日', label: 'Nhật', glyphs: ['日'], vnNames: ['nhật'] },
  { char: '月', label: 'Nguyệt', glyphs: ['月'], vnNames: ['nguyệt'] },
  { char: '火', label: 'Hỏa', glyphs: ['火', '灬'], vnNames: ['hỏa'] },
  { char: '艹', label: 'Thảo', glyphs: ['艹', '艸'], vnNames: ['thảo'] },
  { char: '宀', label: 'Miên', glyphs: ['宀'], vnNames: ['miên', 'mái nhà'] },
  { char: '辶', label: 'Sước', glyphs: ['辶', '⻌'], vnNames: ['sước'] },
  { char: '饣', label: 'Thực', glyphs: ['饣', '食'], vnNames: ['thực'] },
  { char: '钅', label: 'Kim', glyphs: ['钅', '金'], vnNames: ['kim'] },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesRadical(item: VocabItem, radicalChar: string): boolean {
  const def = RADICAL_FILTERS.find(
    (r) => r.char === radicalChar || r.glyphs.includes(radicalChar),
  );
  const glyphs = def ? def.glyphs : [radicalChar];
  const vnNames = def ? def.vnNames : [];
  const note = item.radicalsNote ?? '';
  const noteLower = note.toLowerCase();

  if (glyphs.some((g) => item.hanzi.includes(g) || note.includes(g))) {
    return true;
  }

  return vnNames.some((name) => {
    const escaped = escapeRegex(name);
    const contextPattern = new RegExp(
      `(?:bộ\\s+${escaped}(?:$|[^a-zA-ZÀ-ỹ])|\\(${escaped}(?:\\s*[-):])|(?:^|[^a-zA-ZÀ-ỹ])${escaped}(?:\\s+đứng|\\s*:))`,
      'i',
    );
    return contextPattern.test(noteLower);
  });
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  progress,
  onToggleMasteredVocab,
  onToggleSavedVocab,
  onOpenWritingChar,
  onOpenLesson,
  onUpdatePreferences,
  onTrackActivity,
  backAction,
  preservedContext,
  onContextChange,
  restoreToken,
}) => {
  const [query, setQuery] = useState(preservedContext?.query ?? '');
  const [levelFilter, setLevelFilter] = useState<'ALL' | HskLevel>(
    preservedContext?.levelFilter ?? 'ALL',
  );
  const [savedOnly, setSavedOnly] = useState(preservedContext?.savedOnly ?? false);
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('hanngu_dict_history');
      return raw ? (JSON.parse(raw) as string[]) : ['nihao', 'xiexie', 'kafei'];
    } catch {
      return ['nihao', 'xiexie', 'kafei'];
    }
  });

  const lastTrackedQueryRef = useRef<string>((preservedContext?.query ?? '').trim());
  const onTrackActivityRef = useRef(onTrackActivity);
  useEffect(() => {
    onTrackActivityRef.current = onTrackActivity;
  }, [onTrackActivity]);

  const trackLookupTerm = (term: string) => {
    const clean = term.trim();
    if (!clean) {
      lastTrackedQueryRef.current = '';
      return;
    }
    if (clean !== lastTrackedQueryRef.current) {
      lastTrackedQueryRef.current = clean;
      onTrackActivityRef.current?.('dict_lookups', 1);
    }
  };

  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      lastTrackedQueryRef.current = '';
      return;
    }
    const timer = window.setTimeout(() => {
      if (clean !== lastTrackedQueryRef.current) {
        lastTrackedQueryRef.current = clean;
        onTrackActivityRef.current?.('dict_lookups', 1);
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [query]);

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    trackLookupTerm(clean);
    if (clean.length < 2) return;
    setRecentQueries((prev) => {
      const next = [clean, ...prev.filter((x) => x !== clean)].slice(0, 6);
      try {
        localStorage.setItem('hanngu_dict_history', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(
    preservedContext?.expandedIds ?? {},
  );
  const [visibleCount, setVisibleCount] = useState(24);
  const [localViewMode, setLocalViewMode] = useState<ReadingViewMode | null>(null);
  const [selectedRadical, setSelectedRadical] = useState<string | null>(
    preservedContext?.selectedRadical ?? null,
  );
  const [showRadicalPicker, setShowRadicalPicker] = useState(
    preservedContext?.showRadicalPicker ?? false,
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

    const restoredQuery = preservedContext?.query ?? '';
    lastTrackedQueryRef.current = restoredQuery.trim();
    setQuery(restoredQuery);
    setLevelFilter(preservedContext?.levelFilter ?? 'ALL');
    setSavedOnly(preservedContext?.savedOnly ?? false);
    setSelectedRadical(preservedContext?.selectedRadical ?? null);
    setShowRadicalPicker(preservedContext?.showRadicalPicker ?? false);
    setExpandedIds(preservedContext?.expandedIds ?? {});
    setFlashcardState({
      index: preservedContext?.flashcardIndex ?? 0,
      flipped: preservedContext?.flashcardFlipped ?? false,
      shuffled: preservedContext?.flashcardShuffled ?? false,
      shuffleSeed: preservedContext?.flashcardShuffleSeed ?? 0,
    });
  }, [restoreToken, preservedContext]);

  useEffect(() => {
    if (skipNextContextEmitRef.current) {
      skipNextContextEmitRef.current = false;
      return;
    }
    onContextChangeRef.current?.({
      query,
      levelFilter,
      savedOnly,
      selectedRadical,
      showRadicalPicker,
      expandedIds,
      flashcardIndex: flashcardState.index,
      flashcardFlipped: flashcardState.flipped,
      flashcardShuffled: flashcardState.shuffled,
      flashcardShuffleSeed: flashcardState.shuffleSeed,
    });
  }, [
    query,
    levelFilter,
    savedOnly,
    selectedRadical,
    showRadicalPicker,
    expandedIds,
    flashcardState,
  ]);

  const readingViewMode: ReadingViewMode = localViewMode ?? progress.preferences.readingViewMode;

  const handleViewModeChange = (mode: ReadingViewMode) => {
    if (onUpdatePreferences) {
      onUpdatePreferences({ readingViewMode: mode });
    } else {
      setLocalViewMode(mode);
    }
  };

  const toggleDetail = (vocabId: string) => {
    setExpandedIds((prev) => ({ ...prev, [vocabId]: !prev[vocabId] }));
  };

  const results = useMemo(() => {
    const rawQuery = query.trim();
    const q = stripDiacritics(rawQuery);
    return VOCAB_DATA.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (savedOnly && !progress.savedVocabIds.includes(item.id)) return false;
      if (selectedRadical && !matchesRadical(item, selectedRadical)) return false;
      if (!q && !rawQuery) return true;
      const haystack = [
        item.hanzi,
        stripDiacritics(item.pinyin),
        stripDiacritics(item.pinyin).replace(/\s+/g, ''),
        stripDiacritics(item.hanViet),
        stripDiacritics(item.meaning),
        stripDiacritics(item.partOfSpeech),
        stripDiacritics(item.radicalsNote ?? ''),
      ].join(' ');
      return (
        haystack.includes(q) ||
        item.hanzi.includes(rawQuery) ||
        (item.radicalsNote?.includes(rawQuery) ?? false)
      );
    });
  }, [query, levelFilter, savedOnly, selectedRadical, progress.savedVocabIds]);

  const activeRadicalDef = selectedRadical
    ? RADICAL_FILTERS.find((r) => r.char === selectedRadical)
    : null;

  return (
    <div className="space-y-6">
      {backAction && (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel ?? 'Từ điển Tiếng Trung'}
          onBack={backAction.onBack}
        />
      )}

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
          Từ điển tích hợp thông minh
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
          Tra cứu Chữ Hán · Pinyin · Cách đọc Việt · Nghĩa Việt
        </h2>
        <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
          Gõ không dấu cũng ra ngay: ví dụ{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EFE9DD] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8]">
            nihao
          </code>
          ,{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EFE9DD] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8]">
            hoc sinh
          </code>
          ,{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EFE9DD] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8]">
            cà phê
          </code>{' '}
          hoặc chữ Hán{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#EFE9DD] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8]">
            地铁
          </code>
          .
        </p>
      </div>

      {/* Search Bar & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4.5 h-4.5 text-[#6E675C] dark:text-[#A8A095] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={() => recordSearch(query)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') recordSearch(query);
            }}
            placeholder="Tìm theo chữ Hán, Pinyin (vd: xie xie), Hán-Việt hoặc nghĩa tiếng Việt..."
            className="w-full min-h-[44px] pl-11 pr-12 py-3 rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#DCD2C0] dark:border-[#3A352E] text-base sm:text-sm text-[#1C1B18] dark:text-[#F3EFE8] placeholder:text-[#6E675C] dark:placeholder:text-[#A8A095] focus:outline-none focus:border-[#C9372C] dark:focus:border-[#F87171] shadow-2xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#6E675C] dark:text-[#A8A095] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D] cursor-pointer transition-colors"
              aria-label="Xóa từ khóa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 sm:inline-flex gap-1 p-1 rounded-2xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] w-full sm:w-auto self-start sm:self-auto">
          {(['ALL', 'HSK 1', 'HSK 2', 'HSK 3'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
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

      {/* Filter Status & R2 View Switcher */}
      {recentQueries.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#6E675C] dark:text-[#A8A095] font-medium mr-1">Tìm nhanh:</span>
          {recentQueries.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                trackLookupTerm(term);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#3A3731] dark:text-[#E5DFD5] hover:border-[#C9372C]/50 cursor-pointer transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="text-xs text-[#7A7368] dark:text-[#B8B0A4] font-medium">
            Hiển thị <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">{results.length}</strong> /{' '}
            {VOCAB_DATA.length} mục từ
          </div>
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              savedOnly
                ? 'bg-[#FEF3C7] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border-[#F5DFA6] dark:border-[#6B501B]'
                : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 shrink-0 ${savedOnly ? 'fill-current' : ''}`} />
            <span>Sổ tay ({progress.savedVocabIds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRadicalPicker((v) => !v)}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              selectedRadical || showRadicalPicker
                ? 'bg-[#C9372C]/10 text-[#C9372C] dark:text-[#F87171] border-[#C9372C]/30'
                : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
            }`}
          >
            <span className="font-hanzi">部</span>
            <span>
              {activeRadicalDef
                ? `Bộ ${activeRadicalDef.char} (${activeRadicalDef.label})`
                : selectedRadical
                  ? `Bộ: ${selectedRadical}`
                  : 'Tra bộ thủ'}
            </span>
          </button>

          {selectedRadical && (
            <button
              type="button"
              onClick={() => setSelectedRadical(null)}
              aria-label={`Xóa bộ lọc bộ ${selectedRadical}`}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDF2F0] dark:bg-[#2A1C1A] border border-[#F2C9C4] dark:border-[#5C2B27] text-xs font-bold text-[#C9372C] dark:text-[#FCA5A5] hover:bg-[#FCE6E2] dark:hover:bg-[#382320] cursor-pointer transition-colors"
            >
              <span>
                Đang lọc bộ: <span className="font-hanzi">{selectedRadical}</span>
                {activeRadicalDef ? ` (${activeRadicalDef.label})` : ''}
              </span>
              <X className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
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
        </div>

        <ViewModeSwitcher mode={readingViewMode} onChange={handleViewModeChange} />
      </div>

      {showRadicalPicker && (
        <div className="bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] rounded-2xl p-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#6E675C] dark:text-[#A8A095] mr-1">Chọn bộ thủ:</span>
          {RADICAL_FILTERS.map((rad) => (
            <button
              key={rad.char}
              type="button"
              aria-pressed={selectedRadical === rad.char}
              onClick={() => {
                const next = selectedRadical === rad.char ? null : rad.char;
                setSelectedRadical(next);
                if (next !== null) {
                  onTrackActivityRef.current?.('dict_lookups', 1);
                }
              }}
              className={`inline-flex items-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                selectedRadical === rad.char
                  ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40]'
                  : 'bg-[#FAF6EE] dark:bg-[#26221D] text-[#3A3731] dark:text-[#E5DFD5] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50'
              }`}
            >
              <span className="font-hanzi text-sm">{rad.char}</span>
              <span className="text-[11px] opacity-85">{rad.label}</span>
            </button>
          ))}
        </div>
      )}

      {results.length === 0 ? (
        <div
          data-testid="dictionary-empty-state"
          className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-10 text-center space-y-3"
        >
          <div className="font-hanzi text-4xl text-[#C9372C]/40 dark:text-[#F87171]/40">空</div>
          <div className="font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
            {query.trim()
              ? `Không tìm thấy từ nào khớp với “${query}”${selectedRadical ? ` trong bộ ${selectedRadical}` : ''}`
              : selectedRadical
                ? `Chưa có từ nào khớp với bộ “${selectedRadical}” trong bộ lọc hiện tại`
                : 'Chưa có từ vựng nào khớp với bộ lọc hiện tại'}
          </div>
          <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
            Hãy thử tìm bằng Pinyin không dấu (vd: <em>laoshi</em>, <em>mifan</em>) hoặc xóa bộ lọc cấp độ HSK / bộ thủ.
          </p>
          {(query || selectedRadical || levelFilter !== 'ALL' || savedOnly) && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedRadical(null);
                  setLevelFilter('ALL');
                  setSavedOnly(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Xóa tất cả bộ lọc</span>
              </button>
            </div>
          )}
        </div>
      ) : readingViewMode === 'flashcard' ? (
        <VocabFlashcardDeck
          items={results}
          preferences={progress.preferences}
          showHanViet={progress.preferences.showHanViet}
          masteredVocabIds={progress.masteredVocabIds}
          onToggleMasteredVocab={onToggleMasteredVocab}
          onOpenWritingChar={onOpenWritingChar}
          onOpenLesson={onOpenLesson}
          initialIndex={flashcardState.index}
          initialFlipped={flashcardState.flipped}
          initialShuffled={flashcardState.shuffled}
          initialShuffleSeed={flashcardState.shuffleSeed}
          onDeckStateChange={setFlashcardState}
        />
      ) : (
        <div data-testid="dictionary-list" className="space-y-1.5">
          {results.slice(0, visibleCount).map((item) => {
            const mastered = progress.masteredVocabIds.includes(item.id);
            const chars = extractUniqueHanzi(item.hanzi);
            const firstChar = chars[0];
            const expanded = Boolean(expandedIds[item.id]);
            return (
            <div
                key={item.id}
                data-testid="dictionary-row"
                className={`rounded-2xl border px-4 py-3 transition-colors ${
                  mastered
                    ? 'bg-[#FAFEFC] dark:bg-[#15241F] border-[#1D7A67]/45 dark:border-[#34D399]/40'
                    : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/45'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  {/* Left / Primary Info */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <span className="text-2xl sm:text-3xl font-bold leading-tight text-[#1C1B18] dark:text-[#F3EFE8]">
                        <ToneHanzi
                          hanzi={item.hanzi}
                          tones={item.tones}
                          enabled={progress.preferences.toneColors}
                        />
                      </span>
                      {progress.preferences.showPinyin && (
                        <span className="font-mono text-sm sm:text-base font-bold text-[#3A3731] dark:text-[#E5DFD5]">
                          <TonePinyin pinyin={item.pinyin} enabled={progress.preferences.toneColors} />
                        </span>
                      )}
                      <span className="text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-lg bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5]/70 dark:border-[#245E4F]">
                        Đọc: {getVietnameseReading(item.pinyin, item.id)}
                      </span>
                      {progress.preferences.showHanViet && item.hanViet && (
                        <span
                          data-testid="dictionary-hanviet-badge"
                          className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#D5CEC3] border border-[#E5DDD0] dark:border-[#342F29]"
                        >
                          Hán-Việt: {item.hanViet}
                        </span>
                      )}
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                        {item.level}
                      </span>
                      <span className="hidden md:inline text-xs sm:text-sm text-[#6E675C] dark:text-[#A8A095]">
                        {item.partOfSpeech}
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
                      {item.meaning}
                    </div>
                  </div>

                  {/* Right Action Strip */}
                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                    <SpeakButton text={item.hanzi} rate={progress.preferences.speechRate} size="md" />

                    {firstChar && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenWritingChar(firstChar);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-[#1C1B18] dark:text-[#F3EFE8] hover:text-white text-xs font-bold border border-[#E5DDD0] dark:border-[#342F29] transition-colors cursor-pointer"
                        title={`Tập viết chữ ${firstChar}`}
                      >
                        <PenTool className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Tập viết <span className="font-hanzi">{firstChar}</span>
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleSavedVocab(item.id)}
                      aria-label={
                        progress.savedVocabIds.includes(item.id)
                          ? `Bỏ ${item.hanzi} khỏi Sổ tay`
                          : `Lưu ${item.hanzi} vào Sổ tay`
                      }
                      title={
                        progress.savedVocabIds.includes(item.id)
                          ? 'Bỏ khỏi Sổ tay'
                          : 'Lưu vào Sổ tay cá nhân'
                      }
                      className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-xl border transition-colors cursor-pointer ${
                        progress.savedVocabIds.includes(item.id)
                          ? 'bg-[#FEF3C7] dark:bg-[#2E2513] text-[#D97706] dark:text-[#FBBF24] border-[#F5DFA6] dark:border-[#6B501B]'
                          : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#6E675C] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29] hover:text-[#D97706]'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          progress.savedVocabIds.includes(item.id) ? 'fill-current' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenLesson(item.lessonId)}
                      title="Mở bài học chứa từ này"
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>Bài học</span>
                    </button>

                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => toggleDetail(item.id)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border border-[#E5DDD0] dark:border-[#342F29] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
                    >
                      <span>Chi tiết</span>
                      {expanded ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMasteredVocab(item.id)}
                      className={`inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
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
                    <div className="text-sm text-[#7A7368] dark:text-[#9D9589]">
                      Loại từ: <span className="font-semibold text-[#3A3731] dark:text-[#E5DFD5]">{item.partOfSpeech}</span>
                    </div>

                    {item.radicalsNote && (
                      <div className="text-sm text-[#5C574F] dark:text-[#D5CEC3] leading-relaxed">
                        <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">Cấu tạo chữ:</strong> {item.radicalsNote}
                      </div>
                    )}

                    {item.mnemonic && (
                      <div className="text-sm text-[#4A3A15] dark:text-[#FDE68A] bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6]/80 dark:border-[#6B501B] rounded-xl px-3.5 py-2.5 leading-relaxed">
                        💡 {item.mnemonic}
                      </div>
                    )}

                    <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] px-4 py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="font-hanzi-sans text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          {item.example.hanzi}
                        </div>
                        {progress.preferences.showPinyin && (
                          <div className="text-sm font-mono text-[#6B655D] dark:text-[#B8B0A4]">
                            {item.example.pinyin}
                          </div>
                        )}
                        <div className="text-sm sm:text-base text-[#1D7A67] dark:text-[#34D399] font-semibold">
                          {item.example.meaning}
                        </div>
                      </div>
                      <SpeakButton
                        text={item.example.hanzi}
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
          {results.length > visibleCount && (
            <div className="pt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] text-sm font-bold text-[#C9372C] dark:text-[#F87171] hover:border-[#C9372C] cursor-pointer shadow-2xs"
              >
                Xem thêm 24 từ (còn {results.length - visibleCount} từ)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
