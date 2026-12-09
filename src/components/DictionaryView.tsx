import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, PenTool, Search, Star, X } from 'lucide-react';
import { VOCAB_DATA } from '../data/vocabData';
import type { HskLevel, LearningProgress, ReadingViewMode, UserPreferences } from '../types/learning';
import { extractUniqueHanzi, stripDiacritics } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';
import { ViewModeSwitcher, VocabFlashcardDeck } from './ViewModeSwitcher';

interface DictionaryViewProps {
  progress: LearningProgress;
  onToggleMasteredVocab: (vocabId: string) => void;
  onToggleSavedVocab?: (vocabId: string) => void;
  onOpenWritingChar: (char: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onUpdatePreferences?: (patch: Partial<UserPreferences>) => void;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  progress,
  onToggleMasteredVocab,
  onToggleSavedVocab,
  onOpenWritingChar,
  onOpenLesson,
  onUpdatePreferences,
}) => {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | HskLevel>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('hanngu_dict_history');
      return raw ? (JSON.parse(raw) as string[]) : ['nihao', 'xiexie', 'kafei'];
    } catch {
      return ['nihao', 'xiexie', 'kafei'];
    }
  });

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean || clean.length < 2) return;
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
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [localViewMode, setLocalViewMode] = useState<ReadingViewMode | null>(null);
  const [selectedRadical, setSelectedRadical] = useState<string | null>(null);
  const [showRadicalPicker, setShowRadicalPicker] = useState(false);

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
    const q = stripDiacritics(query.trim());
    return VOCAB_DATA.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (savedOnly && !progress.savedVocabIds.includes(item.id)) return false;
      if (!q) return true;
      const haystack = [
        item.hanzi,
        stripDiacritics(item.pinyin),
        stripDiacritics(item.pinyin).replace(/\s+/g, ''),
        stripDiacritics(item.hanViet),
        stripDiacritics(item.meaning),
        stripDiacritics(item.partOfSpeech),
      ].join(' ');
      return haystack.includes(q) || item.hanzi.includes(query.trim());
    });
  }, [query, levelFilter, savedOnly, progress.savedVocabIds]);

  return (
    <div className="space-y-6">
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
          <Search className="w-4.5 h-4.5 text-[#8C8478] dark:text-[#9D9589] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={() => recordSearch(query)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') recordSearch(query);
            }}
            placeholder="Tìm theo chữ Hán, Pinyin (vd: xie xie), Hán-Việt hoặc nghĩa tiếng Việt..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#DCD2C0] dark:border-[#3A352E] text-sm text-[#1C1B18] dark:text-[#F3EFE8] placeholder:text-[#8C8478] dark:placeholder:text-[#7E766B] focus:outline-none focus:border-[#C9372C] dark:focus:border-[#F87171] shadow-2xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8C8478] dark:text-[#9D9589] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
              aria-label="Xóa từ khóa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] self-start sm:self-auto">
          {(['ALL', 'HSK 1', 'HSK 2', 'HSK 3'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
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
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[#7A7368] dark:text-[#9D9589] font-medium mr-1">Tìm nhanh:</span>
          {recentQueries.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#3A3731] dark:text-[#E5DFD5] hover:border-[#C9372C]/50 cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-xs text-[#7A7368] dark:text-[#B8B0A4] font-medium">
            Hiển thị <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">{results.length}</strong> /{' '}
            {VOCAB_DATA.length} mục từ
          </div>
          {onToggleSavedVocab && (
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                savedOnly
                  ? 'bg-[#FEF3C7] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border-[#F5DFA6] dark:border-[#6B501B]'
                  : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${savedOnly ? 'fill-current' : ''}`} />
              <span>Sổ tay ({progress.savedVocabIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowRadicalPicker((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              selectedRadical || showRadicalPicker
                ? 'bg-[#C9372C]/10 text-[#C9372C] dark:text-[#F87171] border-[#C9372C]/30'
                : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border-[#E5DDD0] dark:border-[#342F29]'
            }`}
          >
            <span className="font-hanzi">部</span>
            <span>{selectedRadical ? `Bộ: ${selectedRadical}` : 'Tra bộ thủ'}</span>
          </button>
        </div>

        <ViewModeSwitcher mode={readingViewMode} onChange={handleViewModeChange} />
      </div>

      {showRadicalPicker && (
        <div className="bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] rounded-2xl p-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-[#7A7368] dark:text-[#9D9589] mr-1">Chọn bộ thủ:</span>
          {[
            { char: '亻', label: 'Nhân' },
            { char: '女', label: 'Nữ' },
            { char: '口', label: 'Khẩu' },
            { char: '氵', label: 'Thủy' },
            { char: '木', label: 'Mộc' },
            { char: '心', label: 'Tâm' },
            { char: '讠', label: 'Ngôn' },
            { char: '扌', label: 'Thủ' },
            { char: '日', label: 'Nhật' },
            { char: '月', label: 'Nguyệt' },
            { char: '火', label: 'Hỏa' },
            { char: '艹', label: 'Thảo' },
            { char: '宀', label: 'Miên' },
            { char: '辶', label: 'Sước' },
          ].map((rad) => (
            <button
              key={rad.char}
              type="button"
              onClick={() => {
                const next = selectedRadical === rad.char ? null : rad.char;
                setSelectedRadical(next);
                if (next) setQuery(next);
                else setQuery('');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                selectedRadical === rad.char
                  ? 'bg-[#C9372C] text-white border-[#C9372C]'
                  : 'bg-[#FAF6EE] dark:bg-[#26221D] text-[#3A3731] dark:text-[#E5DFD5] border-[#E5DDD0] dark:border-[#342F29]'
              }`}
            >
              <span className="font-hanzi mr-1">{rad.char}</span>
              <span className="text-[10px] opacity-80">{rad.label}</span>
            </button>
          ))}
        </div>
      )}

      {results.length === 0 ? (
        <div
          data-testid="dictionary-empty-state"
          className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-10 text-center space-y-2"
        >
          <div className="font-hanzi text-4xl text-[#C9372C]/40 dark:text-[#F87171]/40">空</div>
          <div className="font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
            Không tìm thấy từ nào khớp với “{query}”
          </div>
          <p className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
            Hãy thử tìm bằng Pinyin không dấu (vd: <em>laoshi</em>, <em>mifan</em>) hoặc xóa bộ lọc cấp độ HSK.
          </p>
        </div>
      ) : readingViewMode === 'flashcard' ? (
        <VocabFlashcardDeck
          items={results}
          preferences={progress.preferences}
          masteredVocabIds={progress.masteredVocabIds}
          onToggleMasteredVocab={onToggleMasteredVocab}
          onOpenWritingChar={onOpenWritingChar}
          onOpenLesson={onOpenLesson}
        />
      ) : (
        <div data-testid="dictionary-list" className="space-y-1.5">
          {results.map((item) => {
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
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                        {item.level}
                      </span>
                      <span className="hidden md:inline text-xs sm:text-sm text-[#7A7368] dark:text-[#9D9589]">
                        {item.partOfSpeech}
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
                      {item.meaning}
                    </div>
                  </div>

                  {/* Right Action Strip */}
                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                    <SpeakButton text={item.hanzi} rate={progress.preferences.speechRate} size="sm" />

                    {onToggleSavedVocab && (
                      <button
                        type="button"
                        onClick={() => onToggleSavedVocab(item.id)}
                        title={
                          progress.savedVocabIds.includes(item.id)
                            ? 'Bỏ khỏi Sổ tay'
                            : 'Lưu vào Sổ tay cá nhân'
                        }
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          progress.savedVocabIds.includes(item.id)
                            ? 'bg-[#FEF3C7] dark:bg-[#2E2513] text-[#D97706] dark:text-[#FBBF24] border-[#F5DFA6] dark:border-[#6B501B]'
                            : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#8C8478] dark:text-[#9D9589] border-[#E5DDD0] dark:border-[#342F29] hover:text-[#D97706]'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            progress.savedVocabIds.includes(item.id) ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenLesson(item.lessonId)}
                      title="Mở bài học chứa từ này"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span className="hidden md:inline">Mở bài học</span>
                    </button>

                    {firstChar && (
                      <button
                        type="button"
                        onClick={() => onOpenWritingChar(firstChar)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F4EFE6] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-[#1C1B18] dark:text-[#F3EFE8] hover:text-white text-xs font-hanzi font-bold border border-[#E5DDD0] dark:border-[#342F29] transition-colors cursor-pointer"
                        title={`Tập viết chữ ${firstChar}`}
                      >
                        {firstChar}
                        <PenTool className="w-2.5 h-2.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => toggleDetail(item.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#B8B0A4] border border-[#E5DDD0] dark:border-[#342F29] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
                    >
                      <span>Chi tiết</span>
                      {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMasteredVocab(item.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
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
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[11px] text-[#7A7368] dark:text-[#9D9589]">Tập viết từng chữ:</span>
                        {chars.map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => onOpenWritingChar(ch)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4EFE6] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-[#1C1B18] dark:text-[#F3EFE8] hover:text-white text-xs font-hanzi font-bold border border-[#E5DDD0] dark:border-[#342F29] transition-colors cursor-pointer"
                          >
                            <span>{ch}</span>
                            <PenTool className="w-2.5 h-2.5" />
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
  );
};
