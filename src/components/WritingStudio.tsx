import React, { useEffect, useMemo, useRef, useState } from 'react';
import HanziWriter, { type CharacterJson } from 'hanzi-writer';
import {
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  PenTool,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { RADICALS_DATA } from '../data/radicalsData';
import { VOCAB_DATA } from '../data/vocabData';
import type { NavTab, ThemeMode } from '../types/learning';
import type { BackBarAction } from '../types/navigation';
import { extractUniqueHanzi, speakChinese } from '../utils/speech';
import { playFeedbackSound } from '../utils/soundFeedback';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { BackBar } from './BackBar';
import { SpeakButton } from './ToneText';

const STROKE_CACHE_KEY = 'hanngu_stroke_cache_v1';
const STROKE_CACHE_MAX = 60;
const STROKE_FETCH_TIMEOUT_MS = 5000;

interface StrokeCacheStore {
  order: string[];
  entries: Record<string, CharacterJson>;
}

function readStrokeCache(): StrokeCacheStore {
  try {
    if (typeof localStorage === 'undefined') return { order: [], entries: {} };
    const raw = localStorage.getItem(STROKE_CACHE_KEY);
    if (!raw) return { order: [], entries: {} };
    const parsed = JSON.parse(raw) as Partial<StrokeCacheStore>;
    if (
      !parsed ||
      !Array.isArray(parsed.order) ||
      !parsed.entries ||
      typeof parsed.entries !== 'object'
    ) {
      return { order: [], entries: {} };
    }
    const entries = parsed.entries as Record<string, CharacterJson>;
    const order = parsed.order.filter((ch): ch is string => typeof ch === 'string' && ch in entries);
    return { order, entries: { ...entries } };
  } catch {
    return { order: [], entries: {} };
  }
}

function writeStrokeCache(store: StrokeCacheStore): void {
  if (typeof localStorage === 'undefined') return;
  const nextOrder = [...store.order];
  const nextEntries: Record<string, CharacterJson> = { ...store.entries };

  while (nextOrder.length > STROKE_CACHE_MAX) {
    const oldest = nextOrder.shift();
    if (oldest) delete nextEntries[oldest];
  }

  while (nextOrder.length > 0) {
    try {
      localStorage.setItem(
        STROKE_CACHE_KEY,
        JSON.stringify({ order: nextOrder, entries: nextEntries })
      );
      return;
    } catch {
      // Handle QuotaExceededError by evicting oldest cached stroke entry only (never touch hanngu_studio_progress_v1)
      const evicted = nextOrder.shift();
      if (evicted) delete nextEntries[evicted];
    }
  }
}

function getCachedStrokeData(char: string): CharacterJson | null {
  const store = readStrokeCache();
  if (!(char in store.entries)) return null;
  const data = store.entries[char];
  const nextOrder = [...store.order.filter((c) => c !== char), char];
  writeStrokeCache({ order: nextOrder, entries: store.entries });
  return data;
}

function setCachedStrokeData(char: string, data: CharacterJson): void {
  const store = readStrokeCache();
  const nextOrder = [...store.order.filter((c) => c !== char), char];
  const nextEntries = { ...store.entries, [char]: data };
  writeStrokeCache({ order: nextOrder, entries: nextEntries });
}

interface WritingStudioProps {
  initialChar: string;
  speechRate: number;
  practicedHanzi: string[];
  onMarkHanziPracticed: (char: string) => void;
  theme?: ThemeMode;
  backAction?: BackBarAction;
  onNavigate?: (tab: NavTab) => void;
}

const DEFAULT_ANIMATE_MSG =
  'Đang mô phỏng thứ tự nét chuẩn (Bút thuận). Nhấn "Tự viết kiểm tra" để luyện tay!';
const DEFAULT_QUIZ_MSG = 'Hãy dùng chuột hoặc ngón tay vẽ từng nét theo đúng thứ tự!';

const PRESET_GROUPS = [
  {
    label: 'Cơ bản & Số đếm',
    chars: ['一', '二', '三', '十', '人', '大', '小', '中', '国', '天'],
  },
  {
    label: 'Chào hỏi & Giao tiếp',
    chars: ['你', '好', '我', '是', '叫', '谢', '请', '问', '再', '见'],
  },
  {
    label: 'Gia đình & Đời sống',
    chars: ['家', '爸', '妈', '学', '生', '老', '师', '吃', '喝', '茶'],
  },
  {
    label: 'Hành động & Ngữ pháp',
    chars: ['在', '有', '没', '想', '买', '钱', '坐', '把', '爱', '明'],
  },
];

export const WritingStudio: React.FC<WritingStudioProps> = ({
  initialChar,
  speechRate,
  practicedHanzi,
  onMarkHanziPracticed,
  theme = 'light',
  backAction,
  onNavigate,
}) => {
  const isDark = theme === 'dark';

  const [prevInitialChar, setPrevInitialChar] = useState(initialChar);
  const [activeChar, setActiveChar] = useState<string>(initialChar || '好');
  const [customInput, setCustomInput] = useState<string>('');
  const [customInputError, setCustomInputError] = useState<string | null>(null);
  const [preferredMode, setPreferredMode] = useState<'animate' | 'quiz' | 'freehand'>('animate');
  const [mode, setMode] = useState<'animate' | 'quiz' | 'freehand'>('animate');
  const [showOutline, setShowOutline] = useState(true);
  const [writerError, setWriterError] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  if (initialChar !== prevInitialChar) {
    setPrevInitialChar(initialChar);
    setActiveChar(initialChar || '好');
    setWriterError(false);
    setMode(preferredMode);
    setCustomInputError(null);
  }

  const [boardSize, setBoardSize] = useState<number>(() => {
    if (typeof window === 'undefined') return 280;
    return Math.max(200, Math.min(280, window.innerWidth - 96));
  });

  const boardWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const computeSize = () => {
      const wrapperWidth = boardWrapperRef.current?.clientWidth;
      const viewportCap = typeof window !== 'undefined' ? window.innerWidth - 72 : 280;
      const available = wrapperWidth ? Math.min(wrapperWidth, viewportCap) : viewportCap;
      const clamped = Math.max(200, Math.min(280, Math.floor(available)));
      setBoardSize((prev) => (prev === clamped ? prev : clamped));
    };

    computeSize();

    if (typeof ResizeObserver !== 'undefined' && boardWrapperRef.current) {
      const observer = new ResizeObserver(computeSize);
      observer.observe(boardWrapperRef.current);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', computeSize);
    return () => window.removeEventListener('resize', computeSize);
  }, []);

  const writerResetKey = `${activeChar}|${mode}|${showOutline}|${theme}|${retryNonce}`;
  const [quizStatus, setQuizStatus] = useState<{
    key: string;
    completed: boolean;
    message: string;
  }>({
    key: writerResetKey,
    completed: false,
    message: DEFAULT_ANIMATE_MSG,
  });

  const isQuizStatusStale = quizStatus.key !== writerResetKey;
  const quizCompleted = isQuizStatusStale ? false : quizStatus.completed;
  const quizMessage = isQuizStatusStale
    ? mode === 'quiz'
      ? DEFAULT_QUIZ_MSG
      : DEFAULT_ANIMATE_MSG
    : quizStatus.message;

  const writerContainerRef = useRef<HTMLDivElement | null>(null);
  const writerInstanceRef = useRef<HanziWriter | null>(null);
  const callbacksRef = useRef({ onMarkHanziPracticed, speechRate });

  useEffect(() => {
    callbacksRef.current = { onMarkHanziPracticed, speechRate };
  }, [onMarkHanziPracticed, speechRate]);

  // Freehand fallback canvas refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const selectCharacter = (char: string) => {
    setActiveChar(char);
    setWriterError(false);
    setMode(preferredMode);
    setCustomInputError(null);
    setQuizStatus({
      key: `${char}|${preferredMode}|${showOutline}|${theme}|${retryNonce}`,
      completed: false,
      message: preferredMode === 'quiz' ? DEFAULT_QUIZ_MSG : DEFAULT_ANIMATE_MSG,
    });
  };

  const selectMode = (nextMode: 'animate' | 'quiz' | 'freehand') => {
    setPreferredMode(nextMode);
    setMode(nextMode);
    setWriterError(false);
    setQuizStatus({
      key: `${activeChar}|${nextMode}|${showOutline}|${theme}|${retryNonce}`,
      completed: false,
      message: nextMode === 'quiz' ? DEFAULT_QUIZ_MSG : DEFAULT_ANIMATE_MSG,
    });
  };

  const handleRetryLoad = () => {
    const targetMode = preferredMode === 'freehand' ? 'animate' : preferredMode;
    const nextNonce = retryNonce + 1;
    setWriterError(false);
    setPreferredMode(targetMode);
    setMode(targetMode);
    setRetryNonce(nextNonce);
    setQuizStatus({
      key: `${activeChar}|${targetMode}|${showOutline}|${theme}|${nextNonce}`,
      completed: false,
      message: targetMode === 'quiz' ? DEFAULT_QUIZ_MSG : DEFAULT_ANIMATE_MSG,
    });
  };

  const relatedVocabs = useMemo(() => {
    return VOCAB_DATA.filter((v) => v.hanzi.includes(activeChar)).slice(0, 4);
  }, [activeChar]);

  const charSummary = useMemo(() => {
    const exactVocab = VOCAB_DATA.find((v) => v.hanzi === activeChar);
    if (exactVocab) {
      return {
        pinyin: exactVocab.pinyin,
        vnReading: getVietnameseReading(exactVocab.pinyin, exactVocab.id),
        meaning: exactVocab.meaning,
        hanViet: exactVocab.hanViet,
        subtitle: null as string | null,
      };
    }

    const exactRadical = RADICALS_DATA.find((r) => r.radical === activeChar || r.variant === activeChar);
    if (exactRadical) {
      return {
        pinyin: exactRadical.pinyin,
        vnReading: null as string | null,
        meaning: `Bộ thủ: ${exactRadical.meaning}`,
        hanViet: exactRadical.hanViet,
        subtitle: null as string | null,
      };
    }

    const firstVocab = relatedVocabs[0];
    if (firstVocab) {
      return {
        pinyin: firstVocab.pinyin,
        vnReading: getVietnameseReading(firstVocab.pinyin, firstVocab.id),
        meaning: firstVocab.meaning,
        hanViet: firstVocab.hanViet,
        subtitle: `Xuất hiện trong từ “${firstVocab.hanzi}”`,
      };
    }

    return {
      pinyin: '',
      vnReading: null as string | null,
      meaning: 'Chữ Hán tự chọn',
      hanViet: '',
      subtitle: null as string | null,
    };
  }, [activeChar, relatedVocabs]);

  const startQuizOnWriter = (writer: HanziWriter, targetChar: string, statusKey: string) => {
    writer.quiz({
      onMistake: () => {
        setQuizStatus({
          key: statusKey,
          completed: false,
          message:
            'Nét vừa rồi chưa đúng thứ tự hoặc hướng — thử lại nhé (sai 2 lần sẽ hiện gợi ý màu đỏ)!',
        });
      },
      onCorrectStroke: (data) => {
        setQuizStatus({
          key: statusKey,
          completed: false,
          message: `Tuyệt vời! Đúng nét ${data.strokeNum + 1} (còn ${data.strokesRemaining} nét).`,
        });
      },
      onComplete: (summary) => {
        setQuizStatus({
          key: statusKey,
          completed: true,
          message: `Hoàn hảo! Bạn đã viết xong chữ "${targetChar}" với ${summary.totalMistakes} lỗi (+15 XP).`,
        });
        callbacksRef.current.onMarkHanziPracticed(targetChar);
        playFeedbackSound('complete');
        speakChinese(targetChar, callbacksRef.current.speechRate);
      },
    });
  };

  // Initialize HanziWriter whenever activeChar, mode, showOutline, or theme changes (for animate/quiz)
  useEffect(() => {
    if (mode === 'freehand') return;
    const container = writerContainerRef.current;
    if (!container) return;

    let cancelled = false;
    const activeControllers = new Set<AbortController>();
    container.innerHTML = '';

    const palette =
      theme === 'dark'
        ? {
            strokeColor: '#F3EFE8',
            radicalColor: '#F87171',
            outlineColor: '#4A443C',
            drawingColor: '#34D399',
            highlightColor: '#F87171',
          }
        : {
            strokeColor: '#1C1B18',
            radicalColor: '#C9372C',
            outlineColor: '#D6CCBC',
            drawingColor: '#1D7A67',
            highlightColor: '#C9372C',
          };

    try {
      const writer = HanziWriter.create(container, activeChar, {
        width: boardSize,
        height: boardSize,
        padding: Math.max(12, Math.round(boardSize * 0.065)),
        showOutline,
        strokeAnimationSpeed: 1.1,
        delayBetweenStrokes: 260,
        strokeColor: palette.strokeColor,
        radicalColor: palette.radicalColor,
        outlineColor: palette.outlineColor,
        drawingColor: palette.drawingColor,
        drawingWidth: Math.max(16, Math.round(boardSize * 0.078)),
        highlightColor: palette.highlightColor,
        showHintAfterMisses: 2,
        charDataLoader: (char, onLoad, onError) => {
          const cached = getCachedStrokeData(char);
          if (cached) {
            onLoad(cached);
            return;
          }

          const controller = new AbortController();
          activeControllers.add(controller);
          const timeoutId = window.setTimeout(() => controller.abort(), STROKE_FETCH_TIMEOUT_MS);

          fetch(
            `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${encodeURIComponent(char)}.json`,
            { signal: controller.signal }
          )
            .then((res) => {
              if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
              }
              return res.json() as Promise<CharacterJson>;
            })
            .then((data) => {
              if (cancelled) return;
              setCachedStrokeData(char, data);
              onLoad(data);
            })
            .catch((err) => {
              if (cancelled) return;
              onError(err);
            })
            .finally(() => {
              window.clearTimeout(timeoutId);
              activeControllers.delete(controller);
            });
        },
        onLoadCharDataError: () => {
          if (cancelled) return;
          setWriterError(true);
          setMode('freehand');
        },
      });

      writerInstanceRef.current = writer;

      if (mode === 'animate') {
        writer.animateCharacter();
      } else if (mode === 'quiz') {
        startQuizOnWriter(writer, activeChar, writerResetKey);
      }
    } catch {
      queueMicrotask(() => {
        if (!cancelled) {
          setWriterError(true);
          setMode('freehand');
        }
      });
    }

    return () => {
      cancelled = true;
      for (const controller of activeControllers) {
        controller.abort();
      }
      activeControllers.clear();
      if (container) container.innerHTML = '';
      writerInstanceRef.current = null;
    };
  }, [activeChar, boardSize, mode, showOutline, theme, writerResetKey]);

  // Freehand canvas handlers
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.strokeStyle = isDark ? '#F3EFE8' : '#1C1B18';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/[\u4e00-\u9fff]/.test(customInput)) {
      setCustomInputError('Vui lòng nhập ít nhất 1 chữ Hán (ví dụ: 好, 学, 汉)');
      return;
    }
    const chars = extractUniqueHanzi(customInput);
    if (chars.length > 0) {
      setCustomInputError(null);
      selectCharacter(chars[0]);
      setCustomInput('');
    }
  };

  const handleReplay = () => {
    if (mode === 'animate' && writerInstanceRef.current) {
      writerInstanceRef.current.animateCharacter();
    } else {
      selectMode('animate');
    }
  };

  const resolvedBackAction: BackBarAction = backAction ?? {
    label: 'Về Trang chủ',
    sublabel: `Tập viết chữ ${activeChar}`,
    onBack: () => {
      if (onNavigate) {
        onNavigate('dashboard');
      } else if (typeof window !== 'undefined' && window.history.length > 1) {
        window.history.back();
      }
    },
  };

  return (
    <div className="space-y-6">
      <BackBar
        label={resolvedBackAction.label}
        contextTag={resolvedBackAction.sublabel ?? `Tập viết chữ ${activeChar}`}
        onBack={resolvedBackAction.onBack}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2B5EB8] dark:text-[#60A5FA]">
            Phòng tập viết thư pháp số
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
            Tập viết Chữ Hán trên ô Mễ Tự Cách (米字格)
          </h2>
          <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] mt-1">
            Xem hoạt ảnh thứ tự từng nét chuẩn (màu đỏ là bộ thủ chính) và tự tay vẽ kiểm tra độ chính xác ngay trên
            khung lưới.
          </p>
        </div>

        {/* Custom Hanzi Input */}
        <div className="w-full sm:w-auto space-y-1.5">
          <form onSubmit={handleApplyCustom} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              data-testid="custom-hanzi-input"
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                if (customInputError) setCustomInputError(null);
              }}
              placeholder="Nhập chữ Hán bất kỳ (vd: 爱)"
              aria-invalid={customInputError ? 'true' : undefined}
              className="flex-1 min-w-0 min-h-[44px] sm:w-52 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] placeholder:text-[#6E675C] dark:placeholder:text-[#A8A095] border border-[#DCD2C0] dark:border-[#3A352E] text-base sm:text-sm focus:outline-none focus:border-[#C9372C] dark:focus:border-[#F87171]"
            />
            <button
              type="submit"
              data-testid="custom-hanzi-submit"
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] hover:bg-[#C9372C] dark:hover:bg-[#F87171] text-white dark:text-[#1C1B18] dark:hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              Luyện chữ
            </button>
          </form>
          {customInputError && (
            <p
              role="alert"
              data-testid="custom-hanzi-error"
              className="text-xs font-semibold text-[#C9372C] dark:text-[#FCA5A5]"
            >
              {customInputError}
            </p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive Mi Zi Ge Board */}
        <div
          ref={boardWrapperRef}
          className="lg:col-span-7 bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-4 sm:p-6 shadow-xs flex flex-col items-center space-y-4 sm:space-y-5"
        >
          {/* Compact Character Summary Strip */}
          <div className="w-full rounded-2xl bg-[#FAF6EE] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] px-3.5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] flex items-center justify-center font-hanzi text-3xl font-bold text-[#C9372C] dark:text-[#F87171] shrink-0">
                {activeChar}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  {charSummary.pinyin && (
                    <span className="font-mono text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {charSummary.pinyin}
                    </span>
                  )}
                  {charSummary.vnReading && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7]">
                      Đọc: {charSummary.vnReading}
                    </span>
                  )}
                  {charSummary.hanViet && (
                    <span className="text-[11px] font-bold uppercase text-[#6E675C] dark:text-[#A8A095]">
                      {charSummary.hanViet}
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                  {charSummary.meaning}
                </div>
                {charSummary.subtitle && (
                  <div className="text-[11px] text-[#6B655D] dark:text-[#B8B0A4] truncate">
                    {charSummary.subtitle}
                  </div>
                )}
              </div>
            </div>
            <SpeakButton
              text={activeChar}
              rate={speechRate}
              size="md"
              ariaLabel={`Nghe phát âm chữ ${activeChar}`}
            />
          </div>

          {/* Mode Switcher */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#EFE9DD] dark:bg-[#26221D] border border-[#E2D9C8] dark:border-[#342F29]">
              <button
                type="button"
                onClick={() => selectMode('animate')}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  mode === 'animate'
                    ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-xs'
                    : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                }`}
              >
                <Play className="w-3.5 h-3.5 shrink-0" /> Xem nét mẫu
              </button>
              <button
                type="button"
                onClick={() => selectMode('quiz')}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  mode === 'quiz'
                    ? 'bg-white dark:bg-[#1C1A17] text-[#1D7A67] dark:text-[#34D399] shadow-xs'
                    : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 shrink-0" /> Tự viết kiểm tra
              </button>
              <button
                type="button"
                onClick={() => selectMode('freehand')}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  mode === 'freehand'
                    ? 'bg-white dark:bg-[#1C1A17] text-[#2B5EB8] dark:text-[#60A5FA] shadow-xs'
                    : 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" /> Viết tự do
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowOutline((v) => !v)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-transparent dark:border-[#342F29] text-xs font-semibold text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer transition-colors"
              >
                {showOutline ? <Eye className="w-4 h-4 shrink-0" /> : <EyeOff className="w-4 h-4 shrink-0" />}
                <span>{showOutline ? 'Bóng mờ' : 'Ẩn mẫu'}</span>
              </button>
              <SpeakButton text={activeChar} rate={speechRate} size="md" />
            </div>
          </div>

          {/* Mi Zi Ge Practice Square */}
          <div className="w-full flex justify-center py-1">
            <div
              style={{ width: boardSize, height: boardSize }}
              className="relative mx-auto flex items-center justify-center max-w-full aspect-square rounded-3xl mizige-grid border-2 border-[#C9372C]/55 dark:border-[#F87171]/50 shadow-md overflow-hidden select-none touch-none"
            >
            {mode !== 'freehand' ? (
              <div ref={writerContainerRef} className="w-full h-full" />
            ) : (
              <>
                {showOutline && (
                  <div
                    style={{ fontSize: Math.round(boardSize * 0.75) }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center font-hanzi leading-none text-[#1C1B18]/12 dark:text-[#F3EFE8]/15"
                  >
                    {activeChar}
                  </div>
                )}
                <canvas
                  ref={canvasRef}
                  width={boardSize}
                  height={boardSize}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="relative z-10 w-full h-full cursor-crosshair"
                />
              </>
            )}
          </div>
          </div>

          {/* Feedback & Controls */}
          <div
            className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm text-center font-medium ${
              quizCompleted
                ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border border-[#B4DFD5] dark:border-[#245E4F]'
                : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#4A463F] dark:text-[#D5CEC3] border border-[#EAE3D5] dark:border-[#342F29]'
            }`}
          >
            {writerError
              ? 'Không tải được dữ liệu nét trực tuyến — đã tự động chuyển sang bảng viết bút lông tự do!'
              : mode === 'freehand'
                ? `Bảng viết tự do trên ô Mễ Tự Cách — tập tô chữ "${activeChar}" thoải mái!`
                : quizMessage}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {writerError && (
              <button
                type="button"
                data-testid="writing-retry-btn"
                onClick={handleRetryLoad}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] dark:hover:bg-[#E05C52] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" /> Thử tải lại nét mẫu
              </button>
            )}
            {mode === 'freehand' ? (
              <>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] hover:bg-[#EAE1D2] dark:hover:bg-[#342F29] border border-transparent dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer transition-colors"
                >
                  <Eraser className="w-4 h-4 shrink-0" /> Xóa bảng viết
                </button>
                <button
                  type="button"
                  onClick={() => onMarkHanziPracticed(activeChar)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] hover:opacity-90 text-white dark:text-[#08241C] text-xs font-bold cursor-pointer transition-opacity"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> Xác nhận đã luyện (+15 XP)
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] dark:hover:bg-[#E05C52] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" /> Chạy lại nét mẫu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectMode('quiz');
                    if (mode === 'quiz' && writerInstanceRef.current) {
                      startQuizOnWriter(writerInstanceRef.current, activeChar, writerResetKey);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] hover:bg-[#156252] dark:hover:opacity-90 text-white dark:text-[#08241C] text-xs font-bold shadow-xs cursor-pointer transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" /> {mode === 'quiz' ? 'Viết lại từ đầu' : 'Bắt đầu tự viết'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right Side: Character Context & Preset Picker */}
        <div className="lg:col-span-5 space-y-5">
          {/* Character Info from Curriculum */}
          <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-hanzi text-4xl font-bold text-[#C9372C] dark:text-[#F87171]">
                  {activeChar}
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#7A7368] dark:text-[#B8B0A4]">
                    Chữ đang luyện
                  </div>
                  <div className="text-sm font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                    {practicedHanzi.includes(activeChar)
                      ? '✓ Bạn đã hoàn thành chữ này'
                      : 'Chưa hoàn thành bài tập viết'}
                  </div>
                </div>
              </div>
              <SpeakButton text={activeChar} rate={0.7} label="Đọc chậm" size="sm" />
            </div>

            {relatedVocabs.length > 0 && (
              <div className="pt-3 border-t border-[#F1EAE0] dark:border-[#342F29] space-y-2">
                <div className="text-xs font-bold text-[#7A7368] dark:text-[#B8B0A4]">
                  Từ vựng chứa chữ “{activeChar}”
                </div>
                {relatedVocabs.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-hanzi text-xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                          {v.hanzi}
                        </span>
                        <span className="font-mono text-sm text-[#1D7A67] dark:text-[#34D399] font-semibold">
                          {v.pinyin}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7]">
                          Đọc: {getVietnameseReading(v.pinyin, v.id)}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-[#5C574F] dark:text-[#B8B0A4] mt-0.5">{v.meaning}</div>
                    </div>
                    <SpeakButton text={v.hanzi} rate={speechRate} size="sm" variant="ghost" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preset Character Groups */}
          <div className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              Bộ chữ Hán trọng tâm để tập viết
            </h3>
            {PRESET_GROUPS.map((group) => (
              <div key={group.label} className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E675C] dark:text-[#A8A095]">
                  {group.label}
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.chars.map((ch) => {
                    const isSelected = activeChar === ch;
                    const isDone = practicedHanzi.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => selectCharacter(ch)}
                        className={`relative w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl font-hanzi text-xl font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-sm'
                            : isDone
                              ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                              : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C] dark:hover:border-[#F87171]'
                        }`}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
