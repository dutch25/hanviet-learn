import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  HelpCircle,
  Keyboard,
  Layers,
  PenTool,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
} from 'lucide-react';
import { LESSONS_DATA } from '../data/lessonsData';
import { TONES_DATA } from '../data/pinyinData';
import { VOCAB_DATA } from '../data/vocabData';
import { getSrsIntervalPreviews, type SrsRating } from '../hooks/useLearningProgress';
import type { HskLevel, ToneNumber, VocabItem } from '../types/learning';
import type { PracticeArenaProps, PracticeViewContext } from '../types/navigation';
import { playFeedbackSound } from '../utils/soundFeedback';
import { extractUniqueHanzi, speakChinese, stripDiacritics, TONE_COLORS } from '../utils/speech';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { BackBar } from './BackBar';
import { SpeakButton, ToneHanzi, TonePinyin } from './ToneText';

type PracticeMode = PracticeViewContext['mode'];

const TONE_CONTOUR_PATHS = new Map<ToneNumber, string>(TONES_DATA.map((t) => [t.tone, t.svgPath]));

function normalizePinyinInput(value: string): string {
  return stripDiacritics(value).replace(/['’\s-]+/g, '').replace(/v/g, 'u');
}

function formatToneLabel(tone: ToneNumber): string {
  return tone === 5 ? 'Thanh nhẹ' : `Thanh ${tone}`;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  progress,
  onReviewSrsCard,
  onAddXp,
  onOpenWritingChar,
  backAction,
  preservedContext,
  onContextChange,
  restoreToken,
  onTrackActivity,
  onLogMistake,
  onClearMistake,
  onClearAllMistakes,
}) => {
  const [prevRestoreToken, setPrevRestoreToken] = useState(restoreToken);
  const [mode, setMode] = useState<PracticeMode>(preservedContext?.mode ?? 'flashcards');
  const [levelFilter, setLevelFilter] = useState<'ALL' | HskLevel>(
    preservedContext?.levelFilter ?? 'ALL'
  );

  // ==================== FLASHCARD SRS STATE ====================
  const [queueFilter, setQueueFilter] = useState<'due' | 'all'>(
    preservedContext?.queueFilter ?? 'due'
  );
  const [cardIndex, setCardIndex] = useState(preservedContext?.cardIndex ?? 0);
  const [flipped, setFlipped] = useState(preservedContext?.flipped ?? false);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [sessionNow] = useState(() => Date.now());
  const onContextChangeRef = useRef(onContextChange);

  if (restoreToken !== prevRestoreToken) {
    setPrevRestoreToken(restoreToken);
    if (preservedContext) {
      setMode(preservedContext.mode);
      setLevelFilter(preservedContext.levelFilter);
      setQueueFilter(preservedContext.queueFilter);
      setCardIndex(preservedContext.cardIndex);
      setFlipped(preservedContext.flipped);
    }
  }

  useEffect(() => {
    onContextChangeRef.current = onContextChange;
  }, [onContextChange]);

  const levelVocab = useMemo(
    () => (levelFilter === 'ALL' ? VOCAB_DATA : VOCAB_DATA.filter((v) => v.level === levelFilter)),
    [levelFilter]
  );

  const activeLessonVocabIds = useMemo(() => {
    const unlockedIds = new Set<string>();
    const completedSet = new Set(progress.completedLessonIds);
    const nextLesson = LESSONS_DATA.find((l) => !completedSet.has(l.id)) ?? LESSONS_DATA[0];
    LESSONS_DATA.forEach((l) => {
      if (completedSet.has(l.id) || (nextLesson && l.id === nextLesson.id)) {
        l.vocabIds.forEach((id) => unlockedIds.add(id));
      }
    });
    return unlockedIds;
  }, [progress.completedLessonIds]);

  const dueCards = useMemo(
    () =>
      levelVocab.filter((v) => {
        if (!activeLessonVocabIds.has(v.id) && !progress.srs[v.id]) return false;
        const s = progress.srs[v.id];
        return !s || s.nextReviewAt <= sessionNow;
      }),
    [activeLessonVocabIds, levelVocab, progress.srs, sessionNow]
  );

  const allSortedCards = useMemo(() => {
    return [...levelVocab].sort((a, b) => {
      const sa = progress.srs[a.id];
      const sb = progress.srs[b.id];
      const dueA = !sa || sa.nextReviewAt <= sessionNow ? 0 : 1;
      const dueB = !sb || sb.nextReviewAt <= sessionNow ? 0 : 1;
      return dueA - dueB;
    });
  }, [levelVocab, progress.srs, sessionNow]);

  const deck = queueFilter === 'due' ? dueCards : allSortedCards;
  const safeCardIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;

  useEffect(() => {
    onContextChangeRef.current?.({
      mode,
      levelFilter,
      queueFilter,
      cardIndex: safeCardIndex,
      flipped,
    });
  }, [mode, levelFilter, queueFilter, safeCardIndex, flipped]);
  const currentCard: VocabItem | undefined = deck[safeCardIndex];
  const intervalPreviews = useMemo(
    () => getSrsIntervalPreviews(currentCard ? progress.srs[currentCard.id] : undefined),
    [currentCard, progress.srs]
  );

  const handleQueueFilterChange = (nextFilter: 'due' | 'all') => {
    setQueueFilter(nextFilter);
    setCardIndex(0);
    setFlipped(false);
  };

  const handleRateCard = (rating: SrsRating) => {
    if (!currentCard) return;
    playFeedbackSound(rating === 'again' ? 'wrong' : rating === 'hard' ? 'tap' : 'correct');
    const srsEntry = progress.srs[currentCard.id];
    const wasDue = !srsEntry || srsEntry.nextReviewAt <= sessionNow;
    onReviewSrsCard(currentCard.id, rating);
    setReviewedInSession((c) => c + 1);
    setFlipped(false);
    if (queueFilter === 'due') {
      const remainingAfter = Math.max(0, deck.length - 1);
      setCardIndex((i) => (remainingAfter === 0 || i >= remainingAfter ? 0 : i));
    } else if (wasDue) {
      setCardIndex((i) => Math.min(i, Math.max(0, deck.length - 1)));
    } else {
      setCardIndex((i) => (i + 1) % Math.max(1, deck.length));
    }
  };

  // ==================== LISTENING QUIZ STATE ====================
  const [listenSeed, setListenSeed] = useState(0);
  const [listenChoice, setListenChoice] = useState<string | null>(null);
  const [listenScore, setListenScore] = useState(0);
  const [listenStreak, setListenStreak] = useState(0);

  const listeningRound = useMemo(() => {
    const pool = levelVocab.length > 0 ? levelVocab : VOCAB_DATA;
    const targetIdx = (listenSeed * 13 + 5) % pool.length;
    const target = pool[targetIdx];
    const distractors: VocabItem[] = [];
    for (let offset = 1; distractors.length < 3 && offset < pool.length; offset++) {
      const candidate = pool[(targetIdx + offset * 7) % pool.length];
      if (candidate.id !== target.id && !distractors.some((d) => d.id === candidate.id)) {
        distractors.push(candidate);
      }
    }
    const options = [target, ...distractors].sort(
      (a, b) => ((a.id.charCodeAt(2) + listenSeed) % 11) - ((b.id.charCodeAt(2) + listenSeed) % 11)
    );
    return { target, options };
  }, [levelVocab, listenSeed]);

  const handlePickListening = (chosenId: string) => {
    if (listenChoice !== null) return;
    setListenChoice(chosenId);
    if (chosenId === listeningRound.target.id) {
      setListenScore((s) => s + 1);
      setListenStreak((st) => st + 1);
      playFeedbackSound('correct');
      onAddXp(12);
      onTrackActivity?.('quiz_correct', 1);
    } else {
      setListenStreak(0);
      playFeedbackSound('wrong');
      onLogMistake?.({
        kind: 'vocab',
        key: listeningRound.target.id,
        hanzi: listeningRound.target.hanzi,
        pinyin: listeningRound.target.pinyin,
        meaning: listeningRound.target.meaning,
        prompt: `Nghe chọn nghĩa: ${listeningRound.target.hanzi}`,
        correctAnswer: `${listeningRound.target.hanzi} (${listeningRound.target.pinyin}) — ${listeningRound.target.meaning}`,
      });
    }
  };

  const nextListeningQuestion = () => {
    const nextSeed = listenSeed + 1;
    const pool = levelVocab.length > 0 ? levelVocab : VOCAB_DATA;
    const nextTarget = pool[(nextSeed * 13 + 5) % pool.length];
    speakChinese(nextTarget.hanzi, progress.preferences.speechRate);
    setListenChoice(null);
    setListenSeed(nextSeed);
  };

  // ==================== TONE PAIR TRAINER STATE ====================
  const [tonePairSeed, setTonePairSeed] = useState(0);
  const [selTone1, setSelTone1] = useState<ToneNumber | null>(null);
  const [selTone2, setSelTone2] = useState<ToneNumber | null>(null);
  const [tonePairSubmitted, setTonePairSubmitted] = useState(false);
  const [hideToneHanzi, setHideToneHanzi] = useState(true);
  const [tonePairScore, setTonePairScore] = useState(0);
  const [tonePairStreak, setTonePairStreak] = useState(0);

  const tonePairPool = useMemo(() => {
    const filtered = levelVocab.filter((v) => v.tones.length === 2);
    return filtered.length > 0 ? filtered : VOCAB_DATA.filter((v) => v.tones.length === 2);
  }, [levelVocab]);

  const tonePairTarget = tonePairPool[(tonePairSeed * 7 + 3) % tonePairPool.length];
  const isSandhi33 = tonePairTarget.tones[0] === 3 && tonePairTarget.tones[1] === 3;
  const isTonePairCorrect =
    tonePairSubmitted &&
    selTone1 !== null &&
    selTone2 !== null &&
    ((selTone1 === tonePairTarget.tones[0] && selTone2 === tonePairTarget.tones[1]) ||
      (isSandhi33 && selTone1 === 2 && selTone2 === 3));

  const handleSubmitTonePair = () => {
    if (tonePairSubmitted || selTone1 === null || selTone2 === null) return;
    setTonePairSubmitted(true);
    const matched =
      (selTone1 === tonePairTarget.tones[0] && selTone2 === tonePairTarget.tones[1]) ||
      (isSandhi33 && selTone1 === 2 && selTone2 === 3);
    if (matched) {
      setTonePairScore((s) => s + 1);
      setTonePairStreak((st) => st + 1);
      playFeedbackSound('correct');
      onAddXp(15);
      onTrackActivity?.('pinyin_drills', 1);
    } else {
      setTonePairStreak(0);
      playFeedbackSound('wrong');
      onLogMistake?.({
        kind: 'pinyin',
        key: `tonepair-${tonePairTarget.id}`,
        hanzi: tonePairTarget.hanzi,
        pinyin: tonePairTarget.pinyin,
        meaning: tonePairTarget.meaning,
        prompt: `Cặp thanh điệu: ${tonePairTarget.hanzi} (${tonePairTarget.meaning})`,
        correctAnswer: `${formatToneLabel(tonePairTarget.tones[0])} + ${formatToneLabel(tonePairTarget.tones[1])}`,
      });
    }
  };

  const nextTonePairQuestion = () => {
    const nextSeed = tonePairSeed + 1;
    const nextTarget = tonePairPool[(nextSeed * 7 + 3) % tonePairPool.length];
    speakChinese(nextTarget.hanzi, progress.preferences.speechRate);
    setTonePairSeed(nextSeed);
    setSelTone1(null);
    setSelTone2(null);
    setTonePairSubmitted(false);
  };

  // ==================== PINYIN DICTATION STATE ====================
  const [dictationSeed, setDictationSeed] = useState(0);
  const [dictationInput, setDictationInput] = useState('');
  const [dictationResult, setDictationResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [dictationScore, setDictationScore] = useState(0);
  const [dictationStreak, setDictationStreak] = useState(0);
  const [showHanVietHint, setShowHanVietHint] = useState(false);

  const dictationPool = levelVocab.length > 0 ? levelVocab : VOCAB_DATA;
  const dictationTarget = dictationPool[(dictationSeed * 11 + 2) % dictationPool.length];

  const handleSubmitDictation = (e: React.FormEvent) => {
    e.preventDefault();
    if (dictationResult !== 'idle' || !dictationInput.trim()) return;
    const normalizedUser = normalizePinyinInput(dictationInput);
    const normalizedTarget = normalizePinyinInput(dictationTarget.pinyin);
    if (normalizedUser === normalizedTarget) {
      setDictationResult('correct');
      setDictationScore((s) => s + 1);
      setDictationStreak((st) => st + 1);
      playFeedbackSound('correct');
      onAddXp(15);
      onTrackActivity?.('quiz_correct', 1);
    } else {
      setDictationResult('wrong');
      setDictationStreak(0);
      playFeedbackSound('wrong');
      onLogMistake?.({
        kind: 'pinyin',
        key: `dictation-${dictationTarget.id}`,
        hanzi: dictationTarget.hanzi,
        pinyin: dictationTarget.pinyin,
        meaning: dictationTarget.meaning,
        prompt: `Nghe chép Pinyin: ${dictationTarget.meaning}`,
        correctAnswer: `${dictationTarget.pinyin} (${dictationTarget.hanzi})`,
      });
    }
  };

  const nextDictationQuestion = () => {
    const nextSeed = dictationSeed + 1;
    const nextTarget = dictationPool[(nextSeed * 11 + 2) % dictationPool.length];
    speakChinese(nextTarget.hanzi, progress.preferences.speechRate);
    setDictationSeed(nextSeed);
    setDictationInput('');
    setDictationResult('idle');
  };

  // ==================== SENTENCE ARENA STATE ====================
  const allSentenceExercises = useMemo(
    () =>
      LESSONS_DATA.flatMap((l) =>
        l.sentenceExercises.map((ex) => ({ ...ex, lessonTitle: l.title, level: l.level }))
      ),
    []
  );
  const filteredSentenceExercises = useMemo(() => {
    if (levelFilter === 'ALL') return allSentenceExercises;
    const matched = allSentenceExercises.filter((ex) => ex.level === levelFilter);
    return matched.length > 0 ? matched : allSentenceExercises;
  }, [allSentenceExercises, levelFilter]);

  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [pickedTokenIds, setPickedTokenIds] = useState<string[]>([]);
  const [sentenceResult, setSentenceResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const activeSentence = filteredSentenceExercises[sentenceIdx % filteredSentenceExercises.length];
  const shuffledSentenceTokens = useMemo(() => {
    const arr = activeSentence.tokens.map((text, idx) => ({ id: `${activeSentence.id}-${idx}`, text }));
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 5 + sentenceIdx + 3) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.map((c) => c.text).join('') === activeSentence.tokens.join('') && copy.length > 1) {
      [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
    }
    return copy;
  }, [activeSentence, sentenceIdx]);

  const pickedTokens = pickedTokenIds
    .map((id) => shuffledSentenceTokens.find((t) => t.id === id))
    .filter((x): x is { id: string; text: string } => Boolean(x));

  const remainingTokens = shuffledSentenceTokens.filter((t) => !pickedTokenIds.includes(t.id));

  const checkSentence = () => {
    const built = pickedTokens.map((t) => t.text).join('');
    const target = activeSentence.tokens.join('');
    if (built === target) {
      setSentenceResult('correct');
      playFeedbackSound('correct');
      speakChinese(target, progress.preferences.speechRate);
      onAddXp(15);
      onTrackActivity?.('quiz_correct', 1);
    } else {
      setSentenceResult('wrong');
      playFeedbackSound('wrong');
      onLogMistake?.({
        kind: 'quiz',
        key: `sentence-${activeSentence.id}`,
        hanzi: target,
        pinyin: activeSentence.pinyinFull,
        meaning: activeSentence.vietnamesePrompt,
        prompt: `Ghép câu: "${activeSentence.vietnamesePrompt}"`,
        correctAnswer: target,
      });
    }
  };

  const nextSentence = () => {
    setPickedTokenIds([]);
    setSentenceResult('idle');
    setSentenceIdx((i) => (i + 1) % filteredSentenceExercises.length);
  };

  // ==================== CONTEXTUAL CLOZE DRILL STATE ====================
  const [clozeSeed, setClozeSeed] = useState(0);
  const [clozeChoice, setClozeChoice] = useState<string | null>(null);
  const [clozeScore, setClozeScore] = useState(0);
  const [clozeStreak, setClozeStreak] = useState(0);

  const allClozeVocab = useMemo(
    () => VOCAB_DATA.filter((item) => item.example.hanzi.includes(item.hanzi)),
    []
  );

  const clozePool = useMemo(() => {
    const inLevel = levelVocab.filter((item) => item.example.hanzi.includes(item.hanzi));
    return inLevel.length > 0 ? inLevel : allClozeVocab;
  }, [allClozeVocab, levelVocab]);

  const clozeRound = useMemo(() => {
    if (clozePool.length === 0) return null;
    const targetIdx = (clozeSeed * 11 + 3) % clozePool.length;
    const target = clozePool[targetIdx];
    const promptSentence = target.example.hanzi.replace(target.hanzi, '____');

    const distractors: VocabItem[] = [];
    for (let offset = 1; distractors.length < 3 && offset <= clozePool.length; offset++) {
      const candidate = clozePool[(targetIdx + offset * 5) % clozePool.length];
      if (
        candidate.id !== target.id &&
        candidate.hanzi !== target.hanzi &&
        !distractors.some((d) => d.id === candidate.id || d.hanzi === candidate.hanzi)
      ) {
        distractors.push(candidate);
      }
    }

    if (distractors.length < 3) {
      const fallbackPool = allClozeVocab.length >= 4 ? allClozeVocab : VOCAB_DATA;
      for (let offset = 0; distractors.length < 3 && offset < fallbackPool.length; offset++) {
        const candidate = fallbackPool[(targetIdx + offset * 7) % fallbackPool.length];
        if (
          candidate.id !== target.id &&
          candidate.hanzi !== target.hanzi &&
          !distractors.some((d) => d.id === candidate.id || d.hanzi === candidate.hanzi)
        ) {
          distractors.push(candidate);
        }
      }
    }

    const options = [target, ...distractors].sort(
      (a, b) =>
        ((a.id.charCodeAt(2) + clozeSeed * 3) % 19) -
        ((b.id.charCodeAt(2) + clozeSeed * 3) % 19)
    );
    return { target, promptSentence, options };
  }, [allClozeVocab, clozePool, clozeSeed]);

  const handlePickCloze = (chosenId: string) => {
    if (clozeChoice !== null || !clozeRound) return;
    setClozeChoice(chosenId);
    if (chosenId === clozeRound.target.id) {
      setClozeScore((s) => s + 1);
      setClozeStreak((st) => st + 1);
      playFeedbackSound('correct');
      onAddXp(10);
      onTrackActivity?.('quiz_correct', 1);
    } else {
      setClozeStreak(0);
      playFeedbackSound('wrong');
      onLogMistake?.({
        kind: 'vocab',
        key: clozeRound.target.id,
        hanzi: clozeRound.target.hanzi,
        pinyin: clozeRound.target.pinyin,
        meaning: clozeRound.target.meaning,
        prompt: clozeRound.promptSentence,
        correctAnswer: clozeRound.target.hanzi,
      });
    }
  };

  const nextClozeQuestion = () => {
    setClozeChoice(null);
    setClozeSeed((s) => s + 1);
  };

  const handleLevelChange = (lvl: 'ALL' | HskLevel) => {
    setLevelFilter(lvl);
    setCardIndex(0);
    setFlipped(false);
    setListenChoice(null);
    setListenSeed(0);
    setSelTone1(null);
    setSelTone2(null);
    setTonePairSubmitted(false);
    setTonePairSeed(0);
    setDictationInput('');
    setDictationResult('idle');
    setDictationSeed(0);
    setPickedTokenIds([]);
    setSentenceResult('idle');
    setSentenceIdx(0);
    setClozeChoice(null);
    setClozeSeed(0);
  };

  const mistakes = progress.mistakes ?? [];

  const modeItems: {
    id: PracticeMode;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    {
      id: 'flashcards',
      title: 'Ôn SRS',
      desc: 'Flashcard 3D lặp lại ngắt quãng',
      icon: Layers,
    },
    {
      id: 'listening',
      title: 'Nghe chọn từ',
      desc: 'Nghe phát âm tiếng Trung chọn nghĩa',
      icon: Headphones,
    },
    {
      id: 'tonePairs',
      title: 'Cặp thanh điệu',
      desc: 'Nghe từ 2 âm tiết & nhận diện thanh',
      icon: Activity,
    },
    {
      id: 'dictation',
      title: 'Nghe chép',
      desc: 'Nghe âm thanh & gõ lại Pinyin',
      icon: Keyboard,
    },
    {
      id: 'sentences',
      title: 'Ghép câu',
      desc: 'Luyện trật tự từ chuẩn ngữ pháp',
      icon: Shuffle,
    },
    {
      id: 'cloze',
      title: 'Điền từ vào câu',
      desc: 'Chọn từ đúng theo ngữ cảnh câu ví dụ',
      icon: HelpCircle,
    },
    {
      id: 'mistakes',
      title: 'Sổ tay lỗi sai',
      desc: 'Ôn lại từ & câu đã từng trả lời nhầm',
      icon: BookOpen,
      badge: mistakes.length,
    },
  ];

  return (
    <div className="space-y-6">
      {backAction && (
        <BackBar
          label={backAction.label}
          contextTag={backAction.sublabel}
          onBack={backAction.onBack}
        />
      )}

      {/* Header & Level Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
            Đấu trường phản xạ & Trí nhớ dài hạn
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
            Ôn tập Flashcard SRS & Trò chơi Luyện tập
          </h2>
          <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
            Củng cố từ vựng bằng thuật toán lặp lại ngắt quãng (SRS), luyện nghe cặp thanh điệu, gõ Pinyin và xếp câu chuẩn ngữ pháp.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29]">
            {(['ALL', 'HSK 1', 'HSK 2', 'HSK 3'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => handleLevelChange(lvl)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  levelFilter === lvl
                    ? 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] shadow-xs'
                    : 'text-[#6B655D] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                }`}
              >
                {lvl === 'ALL' ? 'Tất cả' : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mode Switcher: Responsive wrapping pill grid on mobile, 7 cards on desktop (UX-08a) */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:grid lg:grid-cols-4 xl:grid-cols-7 gap-2 lg:gap-2.5">
        {modeItems.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`practice-mode-${item.id}`}
              onClick={() => setMode(item.id)}
              className={`min-h-[44px] min-w-0 px-3 py-2.5 lg:p-3 rounded-xl lg:rounded-2xl border text-left transition-all cursor-pointer flex items-center lg:items-start gap-2 lg:gap-2.5 ${
                active
                  ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-md'
                  : 'bg-white dark:bg-[#1C1A17] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/45 text-[#1C1B18] dark:text-[#F3EFE8]'
              }`}
            >
              <div
                className={`p-1.5 lg:p-2 rounded-lg lg:rounded-xl shrink-0 ${
                  active ? 'bg-white/15' : 'bg-[#F4EFE6] dark:bg-[#26221D] text-[#C9372C] dark:text-[#F87171]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-xs sm:text-sm leading-snug flex items-center justify-between gap-1.5">
                  <span className="truncate sm:whitespace-normal">{item.title}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active
                          ? 'bg-white/25 text-white'
                          : 'bg-[#C9372C]/12 dark:bg-[#F87171]/20 text-[#C9372C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <div
                  className={`hidden lg:block text-[11px] mt-0.5 leading-snug ${
                    active ? 'text-white/85' : 'text-[#6B655D] dark:text-[#B8B0A4]'
                  }`}
                >
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* MODE 1: 3D FLASHCARD SRS */}
      {mode === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-5">
          {/* Queue Filter & Session Stats */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29]">
              <button
                type="button"
                data-testid="srs-filter-due"
                onClick={() => handleQueueFilterChange('due')}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  queueFilter === 'due'
                    ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                    : 'text-[#6B655D] dark:text-[#B8B0A4]'
                }`}
              >
                Đến hạn ôn (Due: {dueCards.length})
              </button>
              <button
                type="button"
                data-testid="srs-filter-all"
                onClick={() => handleQueueFilterChange('all')}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  queueFilter === 'all'
                    ? 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] shadow-xs'
                    : 'text-[#6B655D] dark:text-[#B8B0A4]'
                }`}
              >
                Tất cả ({allSortedCards.length})
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#6B655D] dark:text-[#B8B0A4]">
              {currentCard && (
                <span>
                  Thẻ <strong>{safeCardIndex + 1}</strong> / {deck.length} ({currentCard.level})
                </span>
              )}
              <span className="font-semibold text-[#1D7A67] dark:text-[#34D399]">
                Đã ôn phiên này: {reviewedInSession} thẻ
              </span>
            </div>
          </div>

          {/* Empty Due State (Audit H1) */}
          {queueFilter === 'due' && deck.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-8 sm:p-10 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#1D7A67] dark:text-[#34D399] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Bạn đã ôn hết tất cả thẻ đến hạn hôm nay!
              </h3>
              <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] max-w-md mx-auto">
                Tuyệt vời! Hệ thống SRS đã ghi nhận toàn bộ lịch ôn tiếp theo. Bạn đã ôn{' '}
                <strong>{reviewedInSession}</strong> thẻ trong phiên này.
              </p>
              <button
                type="button"
                data-testid="srs-switch-all"
                onClick={() => handleQueueFilterChange('all')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] text-white text-sm font-bold cursor-pointer transition-colors"
              >
                Xem Tất cả ({allSortedCards.length} thẻ)
              </button>
            </div>
          ) : (
            currentCard && (
              <>
                {/* 3D Flip Card */}
                <div
                  onClick={() => {
                    const next = !flipped;
                    setFlipped(next);
                    if (next) speakChinese(currentCard.hanzi, progress.preferences.speechRate);
                  }}
                  className="perspective-1000 cursor-pointer select-none"
                >
                  <div
                    className={`relative w-full min-h-[360px] transition-transform duration-500 transform-style-3d ${
                      flipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* FRONT */}
                    <div
                      className={`absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-[#1C1A17] border-2 border-[#EAE3D5] dark:border-[#342F29] shadow-md p-7 flex flex-col items-center justify-between text-center ${
                        flipped ? 'pointer-events-none' : ''
                      }`}
                    >
                      <div className="w-full flex items-center justify-between">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                          {currentCard.level} · {currentCard.partOfSpeech}
                        </span>
                        <SpeakButton text={currentCard.hanzi} rate={progress.preferences.speechRate} size="md" />
                      </div>

                      <div className="space-y-3 my-auto">
                        <div className="text-6xl sm:text-7xl font-bold tracking-wider">
                          <ToneHanzi
                            hanzi={currentCard.hanzi}
                            tones={currentCard.tones}
                            enabled={progress.preferences.toneColors}
                          />
                        </div>
                        {progress.preferences.showPinyin && (
                          <div className="font-mono text-xl font-bold">
                            <TonePinyin pinyin={currentCard.pinyin} enabled={progress.preferences.toneColors} />
                          </div>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E675C] dark:text-[#A8A095]">
                        <RotateCw className="w-4 h-4" />
                        <span>Nhấn vào thẻ để lật xem nghĩa, cách đọc & ví dụ</span>
                      </div>
                    </div>

                    {/* BACK */}
                    <div
                      className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[#FCFBF8] dark:bg-[#25221E] border-2 border-[#C9372C]/45 dark:border-[#F87171]/45 shadow-md p-5 sm:p-7 flex flex-col justify-between overflow-y-auto ${
                        !flipped ? 'pointer-events-none' : ''
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2.5">
                          <div>
                            <div className="flex items-baseline gap-2.5 flex-wrap">
                              <span className="text-4xl font-bold">
                                <ToneHanzi
                                  hanzi={currentCard.hanzi}
                                  tones={currentCard.tones}
                                  enabled={progress.preferences.toneColors}
                                />
                              </span>
                              <span className="font-mono text-lg font-bold">
                                <TonePinyin
                                  pinyin={currentCard.pinyin}
                                  enabled={progress.preferences.toneColors}
                                />
                              </span>
                              {progress.preferences.showHanViet && currentCard.hanViet && (
                                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-[#FEF3C7] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A]">
                                  {currentCard.hanViet}
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 inline-block text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-lg bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5]/70 dark:border-[#245E4F]">
                              Đọc: {getVietnameseReading(currentCard.pinyin, currentCard.id)}
                            </div>
                          </div>
                          <div
                            className="flex flex-wrap items-center gap-2.5 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <SpeakButton
                              text={currentCard.hanzi}
                              rate={progress.preferences.speechRate}
                              size="sm"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenWritingChar(extractUniqueHanzi(currentCard.hanzi)[0]);
                              }}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] hover:border-[#C9372C]/45 cursor-pointer transition-colors"
                              title="Tập viết chữ này"
                            >
                              <PenTool className="w-4 h-4 shrink-0" />
                              <span>Tập viết</span>
                            </button>
                          </div>
                        </div>

                        <div className="text-xl font-extrabold text-[#1D7A67] dark:text-[#34D399]">
                          {currentCard.meaning}
                        </div>

                        {currentCard.mnemonic && (
                          <div className="text-xs text-[#4A3A15] dark:text-[#FDE68A] bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] rounded-xl p-3 leading-relaxed">
                            💡 {currentCard.mnemonic}
                          </div>
                        )}

                        <div
                          className="rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-3 flex items-center justify-between gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div>
                            <div className="font-hanzi-sans text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                              {currentCard.example.hanzi}
                            </div>
                            <div className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
                              {currentCard.example.meaning}
                            </div>
                          </div>
                          <SpeakButton
                            text={currentCard.example.hanzi}
                            rate={progress.preferences.speechRate}
                            size="sm"
                            variant="ghost"
                          />
                        </div>
                      </div>

                      <div className="text-[11px] text-center text-[#6E675C] dark:text-[#A8A095] pt-2">
                        Đánh giá mức độ ghi nhớ bên dưới để hệ thống SRS hẹn lịch ôn lại!
                      </div>
                    </div>
                  </div>
                </div>

                {/* Clear Flip Helper Button when not flipped (UX-08d) */}
                {!flipped && (
                  <button
                    type="button"
                    data-testid="srs-flip-btn"
                    onClick={() => {
                      setFlipped(true);
                      speakChinese(currentCard.hanzi, progress.preferences.speechRate);
                    }}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-xs sm:text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <RotateCw className="w-4 h-4 text-[#C9372C] dark:text-[#F87171]" />
                    <span>Lật thẻ xem đáp án</span>
                  </button>
                )}

                {/* SRS Rating Buttons with Dynamic Interval Previews */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      rating: 'again' as const,
                      label: 'Quên',
                      sub: intervalPreviews.again,
                      style:
                        'bg-[#FDECEC] dark:bg-[#331817] text-[#B42318] dark:text-[#FCA5A5] border-[#F5C2BE] dark:border-[#6E2823] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] hover:text-white',
                    },
                    {
                      rating: 'hard' as const,
                      label: 'Hơi khó',
                      sub: intervalPreviews.hard,
                      style:
                        'bg-[#FEF6E4] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FBBF24] border-[#F3D89B] dark:border-[#6B501B] hover:bg-[#C4871D] dark:hover:bg-[#D97706] hover:text-white',
                    },
                    {
                      rating: 'good' as const,
                      label: 'Nhớ tốt',
                      sub: intervalPreviews.good,
                      style:
                        'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F] hover:bg-[#1D7A67] dark:hover:bg-[#059669] hover:text-white',
                    },
                    {
                      rating: 'easy' as const,
                      label: 'Quá dễ!',
                      sub: intervalPreviews.easy,
                      style:
                        'bg-[#EAF0FB] dark:bg-[#162544] text-[#224A94] dark:text-[#93C5FD] border-[#C1D3F5] dark:border-[#2B4C8C] hover:bg-[#2B5EB8] dark:hover:bg-[#2563EB] hover:text-white',
                    },
                  ].map((btn) => (
                    <button
                      key={btn.rating}
                      type="button"
                      data-testid={`srs-rate-${btn.rating}`}
                      onClick={() => handleRateCard(btn.rating)}
                      className={`btn-3d min-h-[48px] p-3 rounded-2xl border text-center cursor-pointer ${btn.style}`}
                    >
                      <div className="font-bold text-xs sm:text-sm">{btn.label}</div>
                      <div className="text-[11px] opacity-85 mt-0.5">{btn.sub}</div>
                    </button>
                  ))}
                </div>
              </>
            )
          )}
        </div>
      )}

      {/* MODE 2: LISTENING CHALLENGE */}
      {mode === 'listening' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#1D7A67] dark:text-[#34D399]">
              <Trophy className="w-4 h-4" /> Điểm: {listenScore}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#C4871D] dark:text-[#FBBF24]">
              <Sparkles className="w-4 h-4" /> Chuỗi đúng: {listenStreak}
            </span>
          </div>

          <div className="text-center space-y-4 py-3">
            <div className="text-sm font-semibold text-[#5C574F] dark:text-[#B8B0A4]">
              Nhấn nút loa bên dưới, lắng nghe kỹ thanh điệu và chọn đúng nghĩa tiếng Việt!
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakChinese(listeningRound.target.hanzi, progress.preferences.speechRate)}
                className="w-20 h-20 rounded-full bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] text-white shadow-lg flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                title="Nghe phát âm"
              >
                <Volume2 className="w-9 h-9" />
              </button>
              <button
                type="button"
                onClick={() => speakChinese(listeningRound.target.hanzi, 0.6)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#3A3731] dark:text-[#F3EFE8] hover:border-[#C9372C] dark:hover:border-[#F87171] cursor-pointer"
              >
                🐢 Nghe chậm
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {listeningRound.options.map((opt) => {
              const answered = listenChoice !== null;
              const isCorrect = opt.id === listeningRound.target.id;
              const isPicked = opt.id === listenChoice;
              let cls =
                'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C] dark:hover:border-[#F87171] text-[#1C1B18] dark:text-[#F3EFE8]';
              if (answered) {
                if (isCorrect)
                  cls =
                    'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] ring-2 ring-[#1D7A67]/20 dark:ring-[#34D399]/25';
                else if (isPicked)
                  cls =
                    'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                else cls = 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#EAE3D5] dark:border-[#342F29] opacity-55';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  onClick={() => handlePickListening(opt.id)}
                  className={`min-h-[44px] p-4 rounded-2xl border text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <div className="font-bold text-base">{opt.meaning}</div>
                  {answered && (
                    <div className="mt-1.5 flex items-center gap-2 text-xs">
                      <span className="font-hanzi text-lg font-bold">{opt.hanzi}</span>
                      <span className="font-mono font-semibold">{opt.pinyin}</span>
                      <span className="opacity-75">({opt.hanViet})</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {listenChoice !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1EAE0] dark:border-[#342F29]">
              <div className="text-sm font-bold">
                {listenChoice === listeningRound.target.id ? (
                  <span className="text-[#1D7A67] dark:text-[#34D399]">✓ Chính xác! (+12 XP)</span>
                ) : (
                  <span className="text-[#C9372C] dark:text-[#F87171]">
                    Đáp án đúng: {listeningRound.target.hanzi} ({listeningRound.target.pinyin}) —{' '}
                    {listeningRound.target.meaning}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={nextListeningQuestion}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-white text-xs font-bold cursor-pointer border border-transparent dark:border-[#342F29]"
              >
                Câu tiếp theo →
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: TONE PAIR TRAINER */}
      {mode === 'tonePairs' && tonePairTarget && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#1D7A67] dark:text-[#34D399]">
                <Trophy className="w-4 h-4" /> Điểm: {tonePairScore}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#C4871D] dark:text-[#FBBF24]">
                <Sparkles className="w-4 h-4" /> Chuỗi đúng: {tonePairStreak}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setHideToneHanzi((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
            >
              {hideToneHanzi ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{hideToneHanzi ? 'Ẩn chữ Hán (Đang bật)' : 'Hiện chữ Hán'}</span>
            </button>
          </div>

          {/* Audio + Target Prompt */}
          <div className="text-center space-y-4">
            <div className="text-sm font-semibold text-[#5C574F] dark:text-[#B8B0A4]">
              Nghe từ 2 âm tiết và chọn đúng cặp thanh điệu bên dưới
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakChinese(tonePairTarget.hanzi, progress.preferences.speechRate)}
                className="w-18 h-18 rounded-full bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] text-white shadow-lg flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                title="Nghe phát âm"
              >
                <Volume2 className="w-8 h-8" />
              </button>
              <button
                type="button"
                onClick={() => speakChinese(tonePairTarget.hanzi, 0.6)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#3A3731] dark:text-[#F3EFE8] hover:border-[#C9372C] dark:hover:border-[#F87171] cursor-pointer"
              >
                🐢 Nghe chậm (0.6x)
              </button>
            </div>

            <div className="inline-flex flex-col items-center gap-1 px-4 py-2.5 rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29]">
              {!hideToneHanzi || tonePairSubmitted ? (
                <>
                  <div className="text-3xl font-bold">
                    <ToneHanzi
                      hanzi={tonePairTarget.hanzi}
                      tones={tonePairTarget.tones}
                      enabled={tonePairSubmitted && progress.preferences.toneColors}
                    />
                  </div>
                  <div className="text-xs text-[#5C574F] dark:text-[#B8B0A4]">
                    Nghĩa: <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">{tonePairTarget.meaning}</strong>
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#5C574F] dark:text-[#B8B0A4]">
                  Chữ Hán đang ẩn để luyện tai · Nghĩa:{' '}
                  <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">{tonePairTarget.meaning}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Visual Tone Contour Preview */}
          <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B655D] dark:text-[#B8B0A4] mb-2.5">
              Mô phỏng đường nét thanh điệu đã chọn
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Âm tiết 1', tone: selTone1 },
                { label: 'Âm tiết 2', tone: selTone2 },
              ].map((slot) => {
                const path = slot.tone ? TONE_CONTOUR_PATHS.get(slot.tone) : undefined;
                return (
                  <div
                    key={slot.label}
                    className="rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[#6B655D] dark:text-[#B8B0A4]">{slot.label}</div>
                      <div
                        className={`text-xs font-bold mt-0.5 ${
                          slot.tone ? TONE_COLORS[slot.tone].text : 'text-[#6E675C] dark:text-[#A8A095]'
                        }`}
                      >
                        {slot.tone ? formatToneLabel(slot.tone) : 'Chưa chọn'}
                      </div>
                    </div>
                    <svg viewBox="0 0 200 130" className="w-20 h-12 shrink-0">
                      <line x1="15" y1="26" x2="185" y2="26" stroke="var(--color-border-subtle)" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="15" y1="68" x2="185" y2="68" stroke="var(--color-border-subtle)" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="15" y1="110" x2="185" y2="110" stroke="var(--color-border-subtle)" strokeWidth="2" strokeDasharray="4 4" />
                      {path && slot.tone && (
                        <path
                          d={path}
                          fill="none"
                          stroke={TONE_COLORS[slot.tone].cssVar}
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                    </svg>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Two Explicit Tone Selector Rows */}
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] mb-2">Âm tiết 1</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {([1, 2, 3, 4] as ToneNumber[]).map((tone) => {
                  const selected = selTone1 === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      disabled={tonePairSubmitted}
                      data-testid={`tone1-opt-${tone}`}
                      onClick={() => setSelTone1(tone)}
                      className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                        selected
                          ? `${TONE_COLORS[tone].bg} ${TONE_COLORS[tone].text} ${TONE_COLORS[tone].border} ring-2 ring-current/25`
                          : 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E5DDD0] dark:border-[#342F29] text-[#3A3731] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50'
                      }`}
                    >
                      {formatToneLabel(tone)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] mb-2">Âm tiết 2</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as ToneNumber[]).map((tone) => {
                  const selected = selTone2 === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      disabled={tonePairSubmitted}
                      data-testid={`tone2-opt-${tone}`}
                      onClick={() => setSelTone2(tone)}
                      className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                        selected
                          ? `${TONE_COLORS[tone].bg} ${TONE_COLORS[tone].text} ${TONE_COLORS[tone].border} ring-2 ring-current/25`
                          : 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E5DDD0] dark:border-[#342F29] text-[#3A3731] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50'
                      }`}
                    >
                      {formatToneLabel(tone)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Submit / Feedback Footer */}
          {!tonePairSubmitted ? (
            <div className="flex items-center justify-between pt-3 border-t border-[#F1EAE0] dark:border-[#342F29]">
              <span className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">
                Chọn đủ 2 thanh điệu để kiểm tra (+15 XP)
              </span>
              <button
                type="button"
                data-testid="tone-pair-submit"
                disabled={selTone1 === null || selTone2 === null}
                onClick={handleSubmitTonePair}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] disabled:bg-[#D8CFC0] dark:disabled:bg-[#342F29] text-white disabled:text-white/60 text-xs font-bold cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                Kiểm tra
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-3 border-t border-[#F1EAE0] dark:border-[#342F29]">
              <div
                className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                  isTonePairCorrect
                    ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]'
                    : 'bg-[#FDECEC] dark:bg-[#331817] border-[#F5C2BE] dark:border-[#6E2823] text-[#B42318] dark:text-[#FCA5A5]'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold">
                    {isTonePairCorrect
                      ? '✓ Chính xác! (+15 XP)'
                      : `Chưa đúng — Đáp án chuẩn: ${formatToneLabel(tonePairTarget.tones[0])} + ${formatToneLabel(tonePairTarget.tones[1])}`}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-xl font-bold">
                      <ToneHanzi
                        hanzi={tonePairTarget.hanzi}
                        tones={tonePairTarget.tones}
                        enabled={progress.preferences.toneColors}
                      />
                    </span>
                    <span className="font-mono font-bold text-sm">
                      <TonePinyin pinyin={tonePairTarget.pinyin} enabled={progress.preferences.toneColors} />
                    </span>
                    <span className="opacity-85">
                      · {tonePairTarget.hanViet} — {tonePairTarget.meaning}
                    </span>
                  </div>
                </div>
                <SpeakButton text={tonePairTarget.hanzi} rate={progress.preferences.speechRate} size="sm" />
              </div>

              {isSandhi33 && (
                <div className="p-3.5 rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] text-xs text-[#4A3A15] dark:text-[#FDE68A] leading-relaxed">
                  <strong>Quy tắc biến điệu:</strong>{' '}
                  {tonePairTarget.hanzi === '你好'
                    ? 'Biến điệu thanh 3: viết nǐ hǎo (3+3), đọc ní hǎo (2+3)'
                    : `Biến điệu thanh 3: viết ${tonePairTarget.pinyin} (3+3), đọc biến điệu thành (2+3) — tương tự nǐ hǎo (3+3) → ní hǎo (2+3)`}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={nextTonePairQuestion}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-white text-xs font-bold cursor-pointer border border-transparent dark:border-[#342F29]"
                >
                  Câu tiếp theo →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: PINYIN DICTATION */}
      {mode === 'dictation' && dictationTarget && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#1D7A67] dark:text-[#34D399]">
              <Trophy className="w-4 h-4" /> Điểm: {dictationScore}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#C4871D] dark:text-[#FBBF24]">
              <Sparkles className="w-4 h-4" /> Chuỗi đúng: {dictationStreak}
            </span>
          </div>

          <div className="text-center space-y-4">
            <div className="text-sm font-semibold text-[#5C574F] dark:text-[#B8B0A4]">
              Nghe phát âm và gõ lại Pinyin tương ứng (có dấu hoặc không dấu đều được chấp nhận)
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakChinese(dictationTarget.hanzi, progress.preferences.speechRate)}
                className="w-18 h-18 rounded-full bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] text-white shadow-lg flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                title="Nghe phát âm"
              >
                <Volume2 className="w-8 h-8" />
              </button>
              <button
                type="button"
                onClick={() => speakChinese(dictationTarget.hanzi, 0.6)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#3A3731] dark:text-[#F3EFE8] hover:border-[#C9372C] dark:hover:border-[#F87171] cursor-pointer"
              >
                🐢 Nghe chậm (0.6x)
              </button>
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29]">
              <span className="text-xs text-[#6B655D] dark:text-[#B8B0A4]">Nghĩa:</span>
              <span className="text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                {dictationTarget.meaning}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                {dictationTarget.level}
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowHanVietHint((v) => !v)}
                className="inline-flex items-center min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#C4871D] dark:text-[#FBBF24] hover:underline cursor-pointer"
              >
                {showHanVietHint
                  ? `Gợi ý Hán-Việt: ${dictationTarget.hanViet} (Ẩn)`
                  : '💡 Hiện gợi ý Hán-Việt'}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmitDictation} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                data-testid="dictation-input"
                value={dictationInput}
                onChange={(e) => setDictationInput(e.target.value)}
                disabled={dictationResult !== 'idle'}
                placeholder="Nhập Pinyin (vd: nihao, nǐ hǎo, lvyou)..."
                className="flex-1 min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] placeholder:text-[#6E675C] dark:placeholder:text-[#A8A095] border border-[#DCD2C0] dark:border-[#3A352E] focus:outline-none focus:ring-2 focus:ring-[#C9372C]/30 dark:focus:ring-[#F87171]/35 font-mono text-base sm:text-sm"
              />
              {dictationResult === 'idle' && (
                <button
                  type="submit"
                  data-testid="dictation-submit"
                  disabled={!dictationInput.trim()}
                  className="min-h-[44px] px-5 py-3 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] disabled:bg-[#D8CFC0] dark:disabled:bg-[#342F29] text-white disabled:text-white/60 text-xs font-bold cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  Kiểm tra
                </button>
              )}
            </div>
          </form>

          {dictationResult !== 'idle' && (
            <div className="space-y-3 pt-2 border-t border-[#F1EAE0] dark:border-[#342F29]">
              <div
                className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                  dictationResult === 'correct'
                    ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]'
                    : 'bg-[#FDECEC] dark:bg-[#331817] border-[#F5C2BE] dark:border-[#6E2823] text-[#B42318] dark:text-[#FCA5A5]'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold">
                    {dictationResult === 'correct'
                      ? '✓ Chính xác! (+15 XP)'
                      : `Chưa khớp (bạn gõ: "${dictationInput.trim()}")`}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-2xl font-bold">
                      <ToneHanzi
                        hanzi={dictationTarget.hanzi}
                        tones={dictationTarget.tones}
                        enabled={progress.preferences.toneColors}
                      />
                    </span>
                    <span className="font-mono text-base font-bold">
                      <TonePinyin pinyin={dictationTarget.pinyin} enabled={progress.preferences.toneColors} />
                    </span>
                    <span className="text-xs opacity-85">
                      ({dictationTarget.hanViet}) — {dictationTarget.meaning}
                    </span>
                  </div>
                </div>
                <SpeakButton text={dictationTarget.hanzi} rate={progress.preferences.speechRate} size="sm" />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={nextDictationQuestion}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-white text-xs font-bold cursor-pointer border border-transparent dark:border-[#342F29]"
                >
                  Câu tiếp theo →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 5: SENTENCE BUILDER ARENA */}
      {mode === 'sentences' && activeSentence && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between text-xs text-[#6B655D] dark:text-[#B8B0A4]">
            <span className="font-bold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
              {activeSentence.level} · {activeSentence.lessonTitle}
            </span>
            <span>
              Câu {(sentenceIdx % filteredSentenceExercises.length) + 1} / {filteredSentenceExercises.length}
            </span>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
              Dịch câu sau sang tiếng Trung
            </div>
            <h3 className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
              “{activeSentence.vietnamesePrompt}”
            </h3>
            <p className="text-xs text-[#8C6214] dark:text-[#FBBF24] mt-1">💡 Gợi ý: {activeSentence.hint}</p>
          </div>

          <div
            className={`min-h-16 rounded-2xl border-2 border-dashed p-3 flex flex-wrap items-center gap-2 ${
              sentenceResult === 'correct'
                ? 'border-[#1D7A67] dark:border-[#34D399] bg-[#E6F4F1]/50 dark:bg-[#132E27]/60'
                : sentenceResult === 'wrong'
                  ? 'border-[#C9372C] dark:border-[#F87171] bg-[#FDECEC]/50 dark:bg-[#331817]/60'
                  : 'border-[#DDD3C2] dark:border-[#3A352E] bg-[#FBF9F5] dark:bg-[#25221E]'
            }`}
          >
            {pickedTokens.length === 0 ? (
              <span className="text-xs text-[#6E675C] dark:text-[#A8A095]">
                Chọn các từ bên dưới theo đúng trật tự tiếng Trung...
              </span>
            ) : (
              pickedTokens.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  onClick={() => {
                    if (sentenceResult === 'correct') return;
                    setPickedTokenIds((prev) => prev.filter((id) => id !== tok.id));
                    setSentenceResult('idle');
                  }}
                  className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl bg-[#1C1B18] dark:bg-[#DC4B40] text-white font-hanzi text-xl font-bold hover:bg-[#C9372C] dark:hover:bg-[#E05C52] cursor-pointer"
                >
                  {tok.text}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {remainingTokens.map((tok) => (
              <button
                key={tok.id}
                type="button"
                onClick={() => {
                  setPickedTokenIds((prev) => [...prev, tok.id]);
                  setSentenceResult('idle');
                }}
                className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#25221E] border border-[#DCD2C0] dark:border-[#342F29] hover:border-[#C9372C] dark:hover:border-[#F87171] text-[#1C1B18] dark:text-[#F3EFE8] font-hanzi text-xl font-bold shadow-2xs active:scale-95 cursor-pointer"
              >
                {tok.text}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1EAE0] dark:border-[#342F29]">
            {sentenceResult === 'correct' ? (
              <div className="flex items-center gap-2 text-sm font-bold text-[#1D7A67] dark:text-[#34D399]">
                <CheckCircle2 className="w-5 h-5" />
                <span>Chính xác! {activeSentence.pinyinFull}</span>
              </div>
            ) : sentenceResult === 'wrong' ? (
              <span className="text-xs font-bold text-[#C9372C] dark:text-[#F87171]">
                Chưa đúng trật tự rồi, bấm vào mảnh chữ để xếp lại nhé!
              </span>
            ) : (
              <span className="text-xs text-[#6E675C] dark:text-[#A8A095]">Hoàn thành đúng thưởng +15 XP</span>
            )}

            <div className="flex items-center gap-2">
              {sentenceResult !== 'correct' ? (
                <button
                  type="button"
                  disabled={pickedTokens.length !== activeSentence.tokens.length}
                  onClick={checkSentence}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] disabled:bg-[#D8CFC0] dark:disabled:bg-[#342F29] text-white disabled:text-white/60 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
                >
                  Kiểm tra đáp án
                </button>
              ) : (
                <button
                  type="button"
                  onClick={nextSentence}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-white text-xs font-bold cursor-pointer border border-transparent dark:border-[#342F29]"
                >
                  Câu tiếp theo →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* MODE 6: CONTEXTUAL CLOZE DRILL (R3) */}
      {mode === 'cloze' && clozeRound && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#1D7A67] dark:text-[#34D399]">
              <Trophy className="w-4 h-4" /> Điểm: {clozeScore}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#C4871D] dark:text-[#FBBF24]">
              <Sparkles className="w-4 h-4" /> Chuỗi đúng: {clozeStreak}
            </span>
          </div>

          <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
                Điền từ thích hợp vào chỗ trống
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                {clozeRound.target.level}
              </span>
            </div>

            <div className="font-hanzi-sans text-2xl sm:text-3xl font-bold text-[#1C1B18] dark:text-[#F3EFE8] leading-relaxed">
              {clozeChoice !== null ? (
                <span>
                  {clozeRound.target.example.hanzi}
                </span>
              ) : (
                <span>{clozeRound.promptSentence}</span>
              )}
            </div>

            <div className="text-sm text-[#5C574F] dark:text-[#B8B0A4]">
              Nghĩa câu: <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">{clozeRound.target.example.meaning}</strong>
            </div>

            {clozeChoice !== null && (
              <div className="pt-2 border-t border-[#EAE3D5] dark:border-[#342F29] flex items-center justify-between gap-2">
                <span className="font-mono text-xs sm:text-sm font-semibold text-[#1D7A67] dark:text-[#34D399]">
                  {clozeRound.target.example.pinyin}
                </span>
                <SpeakButton text={clozeRound.target.example.hanzi} rate={progress.preferences.speechRate} size="sm" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {clozeRound.options.map((opt) => {
              const answered = clozeChoice !== null;
              const isCorrect = opt.id === clozeRound.target.id;
              const isPicked = opt.id === clozeChoice;
              let cls =
                'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C] dark:hover:border-[#F87171] text-[#1C1B18] dark:text-[#F3EFE8]';
              if (answered) {
                if (isCorrect) {
                  cls =
                    'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] ring-2 ring-[#1D7A67]/20 dark:ring-[#34D399]/25';
                } else if (isPicked) {
                  cls =
                    'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                } else {
                  cls = 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#EAE3D5] dark:border-[#342F29] opacity-55';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`cloze-opt-${opt.id}`}
                  disabled={answered}
                  onClick={() => handlePickCloze(opt.id)}
                  className={`min-h-[44px] p-4 rounded-2xl border text-left transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <div className="font-hanzi text-2xl font-bold">{opt.hanzi}</div>
                  {answered && (
                    <div className="mt-1 text-xs space-y-0.5">
                      <div className="font-mono font-semibold">{opt.pinyin}</div>
                      <div className="opacity-85">{opt.meaning}</div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {clozeChoice !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1EAE0] dark:border-[#342F29]">
              <div className="text-sm font-bold">
                {clozeChoice === clozeRound.target.id ? (
                  <span className="text-[#1D7A67] dark:text-[#34D399]">✓ Chính xác! (+10 XP)</span>
                ) : (
                  <span className="text-[#C9372C] dark:text-[#F87171]">
                    Đáp án đúng: {clozeRound.target.hanzi} ({clozeRound.target.pinyin}) — {clozeRound.target.meaning}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={nextClozeQuestion}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#26221D] hover:bg-[#C9372C] dark:hover:bg-[#DC4B40] text-white text-xs font-bold cursor-pointer border border-transparent dark:border-[#342F29]"
              >
                Câu tiếp theo →
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 7: MISTAKE NOTEBOOK (R3) */}
      {mode === 'mistakes' && (
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div>
              <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Sổ tay Lỗi sai ({mistakes.length})
              </h3>
              <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-0.5">
                Tự động ghi lại những câu và từ vựng bạn từng trả lời nhầm để ôn tập có trọng tâm.
              </p>
            </div>
            {mistakes.length > 0 && onClearAllMistakes && (
              <button
                type="button"
                data-testid="clear-all-mistakes-btn"
                onClick={onClearAllMistakes}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#FDECEC] dark:bg-[#331817] border border-[#F5C2BE] dark:border-[#6E2823] text-[#B42318] dark:text-[#FCA5A5] hover:bg-[#C9372C] hover:text-white text-xs font-bold cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Xóa tất cả</span>
              </button>
            )}
          </div>

          {mistakes.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-8 sm:p-10 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#E6F4F1] dark:bg-[#132E27] text-[#1D7A67] dark:text-[#34D399] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Chưa có lỗi sai nào — hãy tiếp tục phát huy!
              </h4>
              <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] max-w-md mx-auto">
                Khi bạn làm bài nghe, điền từ, luyện thanh điệu hoặc thi thử và có câu chưa chính xác, hệ thống sẽ lưu vào đây để bạn ôn lại.
              </p>
              <button
                type="button"
                onClick={() => setMode('cloze')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                Thử Điền từ vào câu →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {mistakes.map((m) => (
                <div
                  key={m.id}
                  data-testid={`mistake-item-${m.id}`}
                  className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                        {m.kind === 'vocab' ? 'Từ vựng' : m.kind === 'pinyin' ? 'Pinyin & Thanh điệu' : 'Ngữ pháp & Câu'}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDECEC] dark:bg-[#331817] text-[#B42318] dark:text-[#FCA5A5] border border-[#F5C2BE] dark:border-[#6E2823]">
                        Sai {m.wrongCount} lần
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm text-[#5C574F] dark:text-[#B8B0A4]">
                      <span className="font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">Đề bài:</span> {m.prompt}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-2.5">
                      {m.hanzi && (
                        <span className="text-2xl font-bold">
                          <ToneHanzi hanzi={m.hanzi} enabled={progress.preferences.toneColors} />
                        </span>
                      )}
                      {m.pinyin && (
                        <span className="font-mono text-sm font-bold">
                          <TonePinyin pinyin={m.pinyin} enabled={progress.preferences.toneColors} />
                        </span>
                      )}
                      {m.meaning && (
                        <span className="text-sm font-semibold text-[#1D7A67] dark:text-[#34D399]">
                          — {m.meaning}
                        </span>
                      )}
                    </div>

                    <div className="text-xs sm:text-sm font-bold text-[#1D7A67] dark:text-[#34D399]">
                      Đáp án đúng: {m.correctAnswer}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(m.hanzi || /[\u4e00-\u9fff]/.test(m.correctAnswer)) && (
                      <SpeakButton
                        text={m.hanzi ?? m.correctAnswer}
                        rate={progress.preferences.speechRate}
                        size="sm"
                      />
                    )}
                    {onClearMistake && (
                      <button
                        type="button"
                        data-testid={`clear-mistake-${m.id}`}
                        onClick={() => onClearMistake(m.id)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#E6F4F1] dark:bg-[#132E27] border border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7] hover:bg-[#1D7A67] hover:text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Đã nhớ / Xóa lỗi</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
