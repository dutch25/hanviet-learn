import type { ReactNode } from 'react';
import type {
  HskLevel,
  LearningProgress,
  MistakeInput,
  NavTab,
  QuestMetric,
  ReadingToken,
  UserPreferences,
} from './learning';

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
  mode: 'flashcards' | 'listening' | 'tonePairs' | 'dictation' | 'sentences' | 'cloze' | 'mistakes';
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
  restoreToken?: number;
}

export interface AppShellProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  xp: number;
  streakDays: number;
  masteredCount: number;
  totalVocab: number;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onOpenQuickLookup?: () => void;
  children: ReactNode;
}

export interface LessonsViewProps extends PreservedViewProps<LessonsViewContext> {
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string | null) => void;
  progress: LearningProgress;
  onToggleMasteredVocab: (vocabId: string) => void;
  onMarkLessonCompleted: (lessonId: string) => void;
  onAddXp: (xp: number) => void;
  onOpenWritingChar: (char: string) => void;
  onUpdatePreferences?: (patch: Partial<UserPreferences>) => void;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
  onLogMistake?: (entry: MistakeInput) => void;
  onSaveLessonNote?: (noteKey: string, content: string) => void;
}

export interface ReadingViewProps extends PreservedViewProps<ReadingViewContext> {
  selectedPassageId?: string | null;
  onSelectPassage?: (passageId: string | null) => void;
  progress: LearningProgress;
  onToggleMasteredVocab: (vocabId: string) => void;
  onMarkReadingCompleted: (readingId: string) => void;
  onAddXp: (xp: number) => void;
  onOpenWritingChar: (char: string) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
  onLogMistake?: (entry: MistakeInput) => void;
  onSaveLessonNote?: (noteKey: string, content: string) => void;
}

export interface PinyinToneLabProps extends PreservedViewProps<PinyinViewContext> {
  speechRate: number;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
  onLogMistake?: (entry: MistakeInput) => void;
  onSaveLessonNote?: (noteKey: string, content: string) => void;
}

export interface DictionaryViewProps extends PreservedViewProps<DictionaryViewContext> {
  progress: LearningProgress;
  onToggleMasteredVocab: (vocabId: string) => void;
  onToggleSavedVocab: (vocabId: string) => void;
  onOpenWritingChar: (char: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onUpdatePreferences?: (patch: Partial<UserPreferences>) => void;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
}

export interface PracticeArenaProps extends PreservedViewProps<PracticeViewContext> {
  progress: LearningProgress;
  onReviewSrsCard: (vocabId: string, rating: 'again' | 'hard' | 'good' | 'easy') => void;
  onAddXp: (xp: number) => void;
  onOpenWritingChar: (char: string) => void;
  onTrackActivity?: (metric: QuestMetric, delta?: number) => void;
  onLogMistake?: (entry: MistakeInput) => void;
  onClearMistake?: (id: string) => void;
  onClearAllMistakes?: () => void;
}

export interface HskMockTestViewProps {
  progress: LearningProgress;
  onRecordHskScore: (level: HskLevel, percentScore: number) => void;
  backAction?: BackBarAction;
  onLogMistake?: (entry: MistakeInput) => void;
}
