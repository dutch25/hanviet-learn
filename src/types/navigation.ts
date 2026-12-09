import type { HskLevel, NavTab, ReadingToken } from './learning';

export interface BackBarAction {
  label: string;       // Ví dụ: "Quay lại Bài 1 · Từ vựng" hoặc "Danh sách bài học"
  sublabel?: string;   // Tùy chọn ngữ cảnh ngắn, vd: "Đã cuộn tới danh sách từ"
  onBack: () => void;
}

export interface LessonsViewContext {
  levelFilter: 'ALL' | HskLevel;
  selectedLessonId: string | null;
  activeLessonTab: 'vocab' | 'dialogue' | 'grammar' | 'practice';
  expandedVocabIds: Record<string, boolean>;
  quizAnswers: Record<string, number>;
  flashcardIndex: number;
  flashcardFlipped: boolean;
  flashcardShuffled?: boolean;
  flashcardShuffleSeed?: number;
  catalogScrollTop?: number;
}

export interface DictionaryViewContext {
  query: string;
  levelFilter: 'ALL' | HskLevel;
  savedOnly: boolean;
  selectedRadical: string | null;
  showRadicalPicker: boolean;
  expandedIds: Record<string, boolean>;
  flashcardIndex: number;
  flashcardFlipped: boolean;
  flashcardShuffled?: boolean;
  flashcardShuffleSeed?: number;
}

export interface ReadingViewContext {
  levelFilter: 'ALL' | HskLevel;
  selectedPassageId: string | null;
  flashcardIdx: number;
  pinyinOverride: { pref: boolean; value: boolean } | null;
  showTranslation: boolean;
  showGrammarNotes: boolean;
  selectedToken: {
    sentenceId: string;
    tokenIndex: number;
    token: ReadingToken;
  } | null;
  quizAnswers: Record<string, number>;
}

export interface RadicalsViewContext {
  selectedCategory: 'Tất cả' | 'Con người' | 'Tự nhiên' | 'Đời sống' | 'Hành động';
  selectedRadicalId: string;
  activeSection: 'radicals' | 'rules';
}

export interface PinyinViewContext {
  activeSubTab: 'tones' | 'initials' | 'finals' | 'sandhi' | 'drill';
  selectedTone: 1 | 2 | 3 | 4 | 5;
  activeSoundSymbol: string;
  drillFilter: 'all' | 'tone-pair' | 'minimal-pair';
  drillIndex: number;
}

export interface PracticeViewContext {
  mode: 'flashcards' | 'listening' | 'tonePairs' | 'dictation' | 'sentences';
  levelFilter: 'ALL' | HskLevel;
  queueFilter: 'due' | 'all';
  cardIndex: number;
  flipped: boolean;
}

export interface ViewContextStore {
  lessons?: LessonsViewContext;
  dictionary?: DictionaryViewContext;
  reading?: ReadingViewContext;
  radicals?: RadicalsViewContext;
  pinyin?: PinyinViewContext;
  practice?: PracticeViewContext;
}

export interface NavStackEntry {
  tab: NavTab;
  label: string;        // Tên hiển thị thân thiện cho nút Back của trang kế tiếp
  scrollTop: number;    // getScrollTop() tại thời điểm rời màn hình
  lessonId?: string | null;
  readingId?: string | null;
  char?: string | null;
  snapshot?: ViewContextStore;
  pushedToHistory?: boolean;
}

/** Hợp đồng props chuẩn cho mọi màn hình (M2, M3, M4 khớp chữ ký 100%) */
export interface PreservedViewProps<TContext> {
  backAction?: BackBarAction;
  preservedContext?: TContext;
  onContextChange?: (ctx: TContext) => void;
}
