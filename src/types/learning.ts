export type NavTab =
  | 'dashboard'
  | 'pinyin'
  | 'radicals'
  | 'grammar'
  | 'lessons'
  | 'reading'
  | 'writing'
  | 'practice'
  | 'hsktest'
  | 'dictionary'
  | 'quests'
  | 'more';

export type ThemeMode = 'light' | 'dark';
export type ReadingViewMode = 'list' | 'flashcard';

export type HskLevel = 'HSK 1' | 'HSK 2' | 'HSK 3';

export type ToneNumber = 1 | 2 | 3 | 4 | 5;

export interface ToneInfo {
  tone: ToneNumber;
  name: string;
  chineseName: string;
  mark: string;
  pitchScale: string; // e.g., "5 → 5"
  vietnameseAnalogy: string;
  description: string;
  tip: string;
  colorClass: string;
  badgeBg: string;
  hexColor: string;
  svgPath: string;
  exampleChar: string;
  examplePinyin: string;
  exampleMeaning: string;
  exampleHanViet: string;
}

export interface PinyinSound {
  symbol: string;
  group: string;
  sampleChar: string;
  samplePinyin: string;
  vietnameseTip: string;
  mouthTip: string;
  ipa: string;
}

export interface SandhiRule {
  id: string;
  title: string;
  formula: string;
  explanation: string;
  examples: {
    hanzi: string;
    writtenPinyin: string;
    spokenPinyin: string;
    meaning: string;
  }[];
}

export interface RadicalItem {
  id: string;
  radical: string;
  variant?: string;
  pinyin: string;
  hanViet: string;
  meaning: string;
  strokes: number;
  category: 'Con người' | 'Tự nhiên' | 'Đời sống' | 'Hành động';
  pictographStory: string;
  mnemonic: string;
  examples: {
    hanzi: string;
    pinyin: string;
    hanViet: string;
    meaning: string;
    breakdown: string;
  }[];
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  tones: ToneNumber[];
  hanViet: string;
  meaning: string;
  partOfSpeech: string;
  level: HskLevel;
  lessonId: string;
  radicalsNote?: string;
  mnemonic?: string;
  example: {
    hanzi: string;
    pinyin: string;
    meaning: string;
  };
}

export interface DialogueLine {
  speaker: string;
  role: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  note?: string;
  audioClipUrl?: string;
  imageUrl?: string;
  illustrationCaption?: string;
  inlineGrammarIds?: string[];
}

export interface GrammarPoint {
  id: string;
  title: string;
  pattern: {
    label: string;
    chinese?: string;
    color: 'vermilion' | 'jade' | 'gold' | 'indigo' | 'neutral';
  }[];
  explanation: string;
  vietnameseComparison: string;
  examples: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    highlight?: string;
  }[];
}

export interface SentenceExercise {
  id: string;
  vietnamesePrompt: string;
  tokens: string[]; // in correct order
  pinyinFull: string;
  hint: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  audioText?: string;
  hanziDisplay?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  chineseTitle: string;
  pinyinTitle: string;
  level: HskLevel;
  estimatedMinutes: number;
  summary: string;
  objectives: string[];
  culturalTip: {
    title: string;
    content: string;
  };
  vocabIds: string[];
  dialogue: DialogueLine[];
  grammar: GrammarPoint[];
  sentenceExercises: SentenceExercise[];
  quiz: QuizQuestion[];
}

export interface SrsCardState {
  vocabId: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number; // timestamp ms
  lastRating?: 'again' | 'hard' | 'good' | 'easy';
}

export interface ReadingToken {
  hanzi: string;
  pinyin: string;
  tones: ToneNumber[];
  hanViet?: string;
  meaning?: string;
  vocabId?: string;
  isPunctuation?: boolean;
}

export interface ReadingSentence {
  id: string;
  tokens: ReadingToken[];
  pinyinFull: string;
  translation: string;
  grammarNote?: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  chineseTitle: string;
  pinyinTitle: string;
  level: HskLevel;
  topic: string;
  estimatedMinutes: number;
  summary: string;
  sentences: ReadingSentence[];
  quiz: QuizQuestion[];
}

export interface UserPreferences {
  showPinyin: boolean;
  toneColors: boolean;
  speechRate: number; // 0.65 | 0.85 | 1.0
  showHanViet: boolean;
  theme: ThemeMode;
  readingViewMode: ReadingViewMode;
}

export type QuestMetric =
  | 'xp'
  | 'srs_reviews'
  | 'vocab_mastered'
  | 'lessons_completed'
  | 'readings_completed'
  | 'hanzi_practiced'
  | 'pinyin_drills'
  | 'quiz_correct'
  | 'mock_tests'
  | 'dict_lookups';

export type QuestScope = 'daily' | 'weekly';

export interface QuestTemplate {
  id: string;
  scope: QuestScope;
  category: string;
  metric: QuestMetric;
  title: string;
  description: string;
  target: number;
  rewardXp: number;
  targetTab: NavTab;
}

export interface QuestProgressItem extends QuestTemplate {
  current: number;
  completed: boolean;
  claimed: boolean;
}

export interface QuestPeriodState {
  periodKey: string;
  counters: Partial<Record<QuestMetric, number>>;
  claimedIds: string[];
  rewardedVocabIds?: string[];
}

export interface QuestState {
  daily: QuestPeriodState;
  weekly: QuestPeriodState;
}

export type MistakeKind = 'vocab' | 'quiz' | 'pinyin';

export interface MistakeInput {
  kind: MistakeKind;
  key: string;
  hanzi?: string;
  pinyin?: string;
  meaning?: string;
  prompt: string;
  correctAnswer: string;
}

export interface MistakeEntry {
  id: string;
  kind: MistakeKind;
  hanzi?: string;
  pinyin?: string;
  meaning?: string;
  prompt: string;
  correctAnswer: string;
  wrongCount: number;
  lastMissedAt: number;
}

export interface LearningProgress {
  curriculumSchemaVersion?: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyGoalXp: number; // 50 | 100 | 150
  dailyXp: number;
  dailyXpDate: string; // YYYY-MM-DD
  totalReviews: number;
  completedLessonIds: string[];
  completedReadingIds: string[];
  masteredVocabIds: string[];
  savedVocabIds: string[];
  hskBestScores: Partial<Record<HskLevel, number>>;
  dailyQuests?: {
    date: string;
    reviewsToday: number;
    readingsToday: number;
    practiceToday: number;
  };
  questState?: QuestState;
  mistakes?: MistakeEntry[];
  practicedHanzi: string[];
  srs: Record<string, SrsCardState>;
  lessonNotes?: Record<string, string>;
  preferences: UserPreferences;
}
