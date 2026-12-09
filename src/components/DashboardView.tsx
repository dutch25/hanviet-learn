import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenText,
  CheckCircle2,
  ClipboardCopy,
  Compass,
  Download,
  FileJson,
  Layers,
  PenTool,
  Sparkles,
  Target,
  Upload,
  Volume2,
} from 'lucide-react';
import { LESSONS_DATA } from '../data/lessonsData';
import { VOCAB_DATA } from '../data/vocabData';
import type {
  HskLevel,
  LearningProgress,
  NavTab,
  QuestProgressItem,
  QuestScope,
} from '../types/learning';
import { getLocalDateKey, getLocalIsoWeekKey } from '../utils/quests';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { SpeakButton, ToneHanzi, ToneLegendBar, TonePinyin } from './ToneText';

interface DashboardViewProps {
  progress: LearningProgress;
  dailyQuests?: QuestProgressItem[];
  weeklyQuests?: QuestProgressItem[];
  onClaimQuest?: (scope: QuestScope, questId: string) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenWritingChar: (char: string) => void;
  onSetDailyGoalXp?: (goal: number) => void;
  onExportProgress?: () => string;
  onImportProgress?: (rawJson: string) => boolean;
}

const DAILY_GOAL_OPTIONS = [50, 100, 150] as const;
const HSK_LEVELS: HskLevel[] = ['HSK 1', 'HSK 2', 'HSK 3'];

function hashDateKey(dateKey: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  dailyQuests: _dailyQuests,
  weeklyQuests: _weeklyQuests,
  onClaimQuest: _onClaimQuest,
  onNavigate,
  onOpenLesson,
  onOpenWritingChar,
  onSetDailyGoalXp,
  onExportProgress,
  onImportProgress,
}) => {
  const [localGoalXp, setLocalGoalXp] = useState<number | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [showPasteRestore, setShowPasteRestore] = useState(false);
  const [pasteJson, setPasteJson] = useState('');

  const nextLesson = useMemo(() => {
    return LESSONS_DATA.find((l) => !progress.completedLessonIds.includes(l.id)) ?? LESSONS_DATA[0];
  }, [progress.completedLessonIds]);

  const [previewLevel, setPreviewLevel] = useState<HskLevel>(() => nextLesson?.level ?? 'HSK 1');

  const [sessionSnapshot] = useState(() => ({
    dateKey: getLocalDateKey(),
    weekKey: getLocalIsoWeekKey(),
    nowMs: Date.now(),
  }));

  const wordOfDay = useMemo(() => {
    const dayIndex = hashDateKey(sessionSnapshot.dateKey) % Math.max(1, VOCAB_DATA.length);
    return VOCAB_DATA[dayIndex];
  }, [sessionSnapshot.dateKey]);

  const dueSrsCount = useMemo(() => {
    return VOCAB_DATA.filter((v) => {
      const state = progress.srs[v.id];
      if (!state) return true;
      return state.nextReviewAt <= sessionSnapshot.nowMs;
    }).length;
  }, [progress.srs, sessionSnapshot.nowMs]);

  const levelLessonStats = useMemo(() => {
    return HSK_LEVELS.map((lvl) => {
      const items = LESSONS_DATA.filter((l) => l.level === lvl);
      const completed = items.filter((l) => progress.completedLessonIds.includes(l.id)).length;
      return {
        level: lvl,
        total: items.length,
        completed,
      };
    });
  }, [progress.completedLessonIds]);

  const previewLessonsForLevel = useMemo(() => {
    return LESSONS_DATA.filter((l) => l.level === previewLevel);
  }, [previewLevel]);

  const featuredLessons = useMemo(() => {
    const firstIncompleteIdx = previewLessonsForLevel.findIndex(
      (l) => !progress.completedLessonIds.includes(l.id),
    );
    const startIdx =
      firstIncompleteIdx > 0
        ? Math.min(firstIncompleteIdx, Math.max(0, previewLessonsForLevel.length - 6))
        : 0;
    return previewLessonsForLevel.slice(startIdx, startIdx + 6);
  }, [previewLessonsForLevel, progress.completedLessonIds]);

  const effectiveDailyGoalXp = Math.max(1, localGoalXp ?? progress.dailyGoalXp ?? 50);
  const dailyXp = Math.max(0, progress.dailyXp ?? 0);
  const dailyPct = Math.min(100, Math.round((dailyXp / effectiveDailyGoalXp) * 100));
  const goalReached = dailyXp >= effectiveDailyGoalXp;

  const handleSelectDailyGoal = (goal: number) => {
    if (onSetDailyGoalXp) {
      onSetDailyGoalXp(goal);
    } else {
      setLocalGoalXp(goal);
    }
  };

  const handleCopyBackupJson = async () => {
    if (!onExportProgress) return;
    const json = onExportProgress();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(json);
        setBackupMessage('Đã sao chép JSON sao lưu vào bộ nhớ tạm!');
        return;
      }
    } catch {
      // Fallback below
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = json;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      setBackupMessage(
        copied
          ? 'Đã sao chép JSON sao lưu vào bộ nhớ tạm!'
          : 'Không thể tự động sao chép, vui lòng dùng nút Xuất dữ liệu.',
      );
    } catch {
      setBackupMessage('Không thể sao chép trên trình duyệt này, vui lòng dùng Xuất dữ liệu.');
    }
  };

  const handlePasteRestoreSubmit = () => {
    if (!onImportProgress) return;
    const trimmed = pasteJson.trim();
    if (!trimmed) {
      setBackupMessage('Vui lòng dán nội dung JSON sao lưu trước khi khôi phục.');
      return;
    }
    const ok = onImportProgress(trimmed);
    if (ok) {
      setBackupMessage('Đã khôi phục tiến độ từ JSON thành công!');
      setPasteJson('');
      setShowPasteRestore(false);
    } else {
      setBackupMessage('JSON không hợp lệ, vui lòng kiểm tra lại dữ liệu sao lưu.');
    }
  };

  const roadmapSteps = [
    {
      step: '01',
      title: 'Phát âm & 4 Thanh điệu',
      desc: 'Đồ thị cao độ 5 bậc, bảng Thanh mẫu – Vận mẫu đối chiếu tiếng Việt, quy tắc biến điệu.',
      action: () => onNavigate('pinyin'),
      cta: 'Vào phòng luyện âm',
      badge: 'Nền tảng bắt buộc',
      accent:
        'bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] border-[#C9372C]/25 dark:border-[#F87171]/35',
    },
    {
      step: '02',
      title: 'Bộ thủ & Tư duy Chữ Hán',
      desc: 'Giải mã 18 bộ thủ cốt lõi, âm Hán-Việt, mẹo nhớ tượng hình và 7 quy tắc thứ tự nét.',
      action: () => onNavigate('radicals'),
      cta: 'Khám phá bộ thủ',
      badge: 'Nhớ nhanh gấp 3 lần',
      accent:
        'bg-[#C4871D]/12 dark:bg-[#FBBF24]/15 text-[#A16207] dark:text-[#FBBF24] border-[#C4871D]/25 dark:border-[#FBBF24]/35',
    },
    {
      step: '03',
      title: 'Khóa học HSK 1 → HSK 3',
      desc: `${progress.completedLessonIds.length}/${LESSONS_DATA.length} bài hoàn thành · Từ vựng, hội thoại thực tế & ngữ pháp so sánh tiếng Việt.`,
      action: () => onOpenLesson(nextLesson.id),
      cta: `Học tiếp Bài ${nextLesson.number}`,
      badge: 'Lộ trình trọng tâm',
      accent:
        'bg-[#1D7A67]/10 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#34D399] border-[#1D7A67]/25 dark:border-[#34D399]/35',
    },
    {
      step: '04',
      title: 'Tập viết 米字格 & Ôn tập SRS',
      desc: 'Viết theo nét động từng stroke chuẩn xác và ôn Flashcard lặp lại ngắt quãng.',
      action: () => onNavigate('writing'),
      cta: 'Mở phòng tập viết',
      badge: `${progress.practicedHanzi.length} chữ đã luyện`,
      accent:
        'bg-[#2B5EB8]/10 dark:bg-[#60A5FA]/15 text-[#2B5EB8] dark:text-[#60A5FA] border-[#2B5EB8]/25 dark:border-[#60A5FA]/35',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#231F1D] via-[#2E2724] to-[#4A1F1B] dark:from-[#1B1815] dark:via-[#261E1B] dark:to-[#3E1916] text-[#FBF9F5] p-6 sm:p-9 shadow-lg border border-transparent dark:border-[#342F29]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-12 font-hanzi text-[220px] leading-none text-white/[0.04] select-none"
        >
          汉语
        </div>

        <div className="relative z-10 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#FDE68A]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Thiết kế riêng cho người Việt · Trực quan · Dễ hiểu</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Học tiếng Trung từ con số 0 theo tư duy{' '}
              <span className="text-[#FCA5A5]">Bộ thủ & Hán-Việt</span>
            </h2>
            <p className="text-sm sm:text-base text-[#E5DDD0] leading-relaxed max-w-xl">
              Không học vẹt máy móc. Mỗi chữ Hán đều được giải nghĩa tượng hình, tô màu thanh điệu, có phát âm chuẩn
              giọng Bắc Kinh, mô phỏng thứ tự nét viết và đối chiếu trực tiếp với ngữ pháp tiếng Việt.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.id)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-xl bg-[#C9372C] hover:bg-[#B22E24] dark:bg-[#DC4B40] dark:hover:bg-[#E05C52] text-white font-semibold text-sm shadow-md transition-all cursor-pointer active:scale-[0.98]"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>
                  {progress.completedLessonIds.length === 0
                    ? 'Bắt đầu Bài 1 ngay'
                    : `Học tiếp Bài ${nextLesson.number}: ${nextLesson.title}`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-3 rounded-xl bg-white/10 hover:bg-white/16 border border-white/20 text-white font-semibold text-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#FDE68A] shrink-0" />
                <span>Ôn nhanh 3 phút</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pinyin')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-3 rounded-xl bg-white/10 hover:bg-white/16 border border-white/20 text-white font-semibold text-sm transition-all cursor-pointer"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>Luyện 4 Thanh điệu</span>
              </button>
            </div>
          </div>

          {/* Word of the Day Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#FBF9F5] dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] p-5 shadow-xl border border-white/20 dark:border-[#342F29]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
                  Từ vựng nổi bật hôm nay
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#A8A095]">
                  {wordOfDay.level}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-4xl font-bold tracking-wide">
                    <ToneHanzi
                      hanzi={wordOfDay.hanzi}
                      tones={wordOfDay.tones}
                      enabled={progress.preferences.toneColors}
                    />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-base font-medium">
                    {progress.preferences.showPinyin && (
                      <>
                        <TonePinyin pinyin={wordOfDay.pinyin} enabled={progress.preferences.toneColors} />
                        <span className="text-[#6E675C] dark:text-[#A8A095]">•</span>
                      </>
                    )}
                    <span className="text-xs sm:text-sm font-semibold text-[#146353] dark:text-[#6EE7B7] bg-[#E6F4F1] dark:bg-[#132E27] border border-[#B4DFD5]/70 dark:border-[#245E4F] px-2.5 py-0.5 rounded-lg">
                      Đọc: {getVietnameseReading(wordOfDay.pinyin, wordOfDay.id)}
                    </span>
                  </div>
                </div>
                <SpeakButton text={wordOfDay.hanzi} rate={progress.preferences.speechRate} size="lg" variant="solid" />
              </div>

              <p className="mt-3 text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{wordOfDay.meaning}</p>
              {wordOfDay.mnemonic && (
                <p className="mt-2 text-sm text-[#5C574F] dark:text-[#A8A095] bg-[#F4EFE6] dark:bg-[#25221E] rounded-xl p-3 leading-relaxed">
                  💡 {wordOfDay.mnemonic}
                </p>
              )}

              {wordOfDay.example && (
                <div className="mt-3 p-3 rounded-xl bg-[#FAF6EE] dark:bg-[#25221E] border border-[#E6DFD1] dark:border-[#342F29] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
                      Ví dụ áp dụng
                    </span>
                    <SpeakButton text={wordOfDay.example.hanzi} rate={progress.preferences.speechRate} size="sm" />
                  </div>
                  <div className="text-base font-bold font-hanzi text-[#1C1B18] dark:text-[#F3EFE8]">
                    {wordOfDay.example.hanzi}
                  </div>
                  <div className="text-xs font-mono text-[#0F766E] dark:text-[#2DD4BF]">
                    {wordOfDay.example.pinyin}
                  </div>
                  <div className="text-xs sm:text-sm text-[#4A453E] dark:text-[#D1C9BE]">
                    {wordOfDay.example.meaning}
                  </div>
                </div>
              )}

              <div className="mt-3.5 pt-3 border-t border-[#EAE3D5] dark:border-[#342F29] flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('dictionary')}
                  className="text-xs font-bold text-[#C9372C] dark:text-[#F87171] hover:underline cursor-pointer"
                >
                  Xem chi tiết trong Từ điển →
                </button>
                <span className="text-xs text-[#6E675C] dark:text-[#A8A095] truncate flex-1 min-w-0">
                  {wordOfDay.example.hanzi}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <SpeakButton
                    text={wordOfDay.example.hanzi}
                    rate={progress.preferences.speechRate}
                    size="sm"
                    variant="ghost"
                    ariaLabel={`Nghe câu ví dụ: ${wordOfDay.example.hanzi}`}
                  />
                  <button
                    type="button"
                    onClick={() => onOpenWritingChar(Array.from(wordOfDay.hanzi)[0])}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#C9372C] dark:text-[#F87171] cursor-pointer transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5 shrink-0" />
                    <span>Tập viết {Array.from(wordOfDay.hanzi)[0]}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Beginner Quick-Start Onboarding Card */}
      <section
        aria-label="Khởi động nhanh cho người mới"
        className="rounded-2xl bg-gradient-to-r from-[#FFFDF9] to-[#F7F1E5] dark:from-[#1E1B17] dark:to-[#26211B] border border-[#E6DEC9] dark:border-[#3A332B] p-4 sm:p-5 shadow-2xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] border border-[#C9372C]/20 dark:border-[#F87171]/30 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
                Người mới? Bắt đầu theo lộ trình chuẩn 3 bước
              </h3>
              <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#A8A095]">
                Chưa biết bắt đầu từ đâu? Chỉ cần chạm theo thứ tự: 1. Nghe 4 Thanh điệu → 2. Xem 18 Bộ thủ → 3. Vào
                Bài 1 Xin chào.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('pinyin')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E2D9C8] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer transition-colors"
            >
              <span className="text-[#C9372C] dark:text-[#F87171]">1.</span>
              <span>Nghe 4 Thanh điệu</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('radicals')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E2D9C8] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer transition-colors"
            >
              <span className="text-[#C4871D] dark:text-[#FBBF24]">2.</span>
              <span>18 Bộ thủ gốc</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLesson('lesson-1')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] hover:opacity-95 text-white dark:text-[#08241C] text-xs font-bold cursor-pointer transition-opacity shadow-2xs"
            >
              <span>3. Bài 1: Xin chào</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Daily Study Goal Banner */}
      <section
        data-testid="daily-goal-card"
        className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-5 shadow-2xs space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`p-2.5 rounded-xl border shrink-0 ${
                goalReached
                  ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]'
                  : 'bg-[#FEF9EC] dark:bg-[#2E2513] border-[#F5DFA6] dark:border-[#6B501B] text-[#9A630E] dark:text-[#FBBF24]'
              }`}
            >
              <Target className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">Mục tiêu hôm nay</h3>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    goalReached
                      ? 'bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7] border-[#B4DFD5] dark:border-[#245E4F]'
                      : 'bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29]'
                  }`}
                >
                  {goalReached ? '✓ Đạt mục tiêu ngày' : `${dailyPct}% hoàn thành`}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-[#2E2513] text-[#9A630E] dark:text-[#FDE68A] border border-[#F5DFA6] dark:border-[#6B501B]">
                  SRS đến hạn: {dueSrsCount}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#A8A095]">
                Đã tích lũy hôm nay:{' '}
                <strong className="font-mono text-[#1C1B18] dark:text-[#F3EFE8]">
                  {dailyXp} / {effectiveDailyGoalXp} XP
                </strong>{' '}
                · Học bài, đọc hiểu hoặc ôn thẻ SRS để duy trì chuỗi {progress.streakDays} ngày.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-[#6E675C] dark:text-[#A8A095] mr-1">Mục tiêu:</span>
            <div
              className="inline-flex p-1 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29]"
              role="group"
              aria-label="Chọn mục tiêu XP mỗi ngày"
            >
              {DAILY_GOAL_OPTIONS.map((goal) => {
                const active = effectiveDailyGoalXp === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectDailyGoal(goal)}
                    className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg text-xs font-bold font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-2xs'
                        : 'text-[#5C574F] dark:text-[#A8A095] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                    }`}
                  >
                    {goal} XP
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('reading')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#C9372C] hover:bg-[#A62920] dark:bg-[#DC4B40] dark:hover:bg-[#E05C52] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <BookOpenText className="w-3.5 h-3.5 shrink-0" />
              <span>Bài đọc phân cấp</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#F1EAE0] dark:bg-[#2A2621] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              goalReached
                ? 'bg-[#1D7A67] dark:bg-[#34D399]'
                : 'bg-gradient-to-r from-[#C9372C] to-[#D97706] dark:from-[#F87171] dark:to-[#FBBF24]'
            }`}
            style={{ width: `${dailyPct}%` }}
          />
        </div>
      </section>

      {/* Tone Legend & Stats Row */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] rounded-2xl px-4 py-3">
          <ToneLegendBar />
          <span className="text-xs text-[#6E675C] dark:text-[#A8A095]">
            Mẹo: Nhấn nút loa bất kỳ đâu để nghe phát âm tiếng phổ thông (普通话)
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#6E675C] dark:text-[#A8A095] text-xs font-medium mb-2">
              <span>Bài học hoàn thành</span>
              <BookOpen className="w-4 h-4 text-[#C9372C] dark:text-[#F87171]" />
            </div>
            <div className="text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              {progress.completedLessonIds.length}
              <span className="text-sm font-medium text-[#6E675C] dark:text-[#A8A095]"> / {LESSONS_DATA.length}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[#F1EAE0] dark:bg-[#2A2621] overflow-hidden">
              <div
                className="h-full bg-[#C9372C] dark:bg-[#F87171] rounded-full"
                style={{
                  width: `${Math.round((progress.completedLessonIds.length / Math.max(1, LESSONS_DATA.length)) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#6E675C] dark:text-[#A8A095] text-xs font-medium mb-2">
              <span>Từ vựng đã thuộc</span>
              <CheckCircle2 className="w-4 h-4 text-[#1D7A67] dark:text-[#34D399]" />
            </div>
            <div className="text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              {progress.masteredVocabIds.length}
              <span className="text-sm font-medium text-[#6E675C] dark:text-[#A8A095]"> / {VOCAB_DATA.length}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[#F1EAE0] dark:bg-[#2A2621] overflow-hidden">
              <div
                className="h-full bg-[#1D7A67] dark:bg-[#34D399] rounded-full"
                style={{
                  width: `${Math.round((progress.masteredVocabIds.length / Math.max(1, VOCAB_DATA.length)) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#6E675C] dark:text-[#A8A095] text-xs font-medium mb-2">
              <span>Chữ Hán đã tập viết</span>
              <PenTool className="w-4 h-4 text-[#2B5EB8] dark:text-[#60A5FA]" />
            </div>
            <div className="text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              {progress.practicedHanzi.length}
            </div>
            <p className="text-[11px] text-[#6E675C] dark:text-[#A8A095] mt-1.5">Có hướng dẫn nét bút thuận chuẩn</p>
          </div>

          <div className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#6E675C] dark:text-[#A8A095] text-xs font-medium mb-2">
              <span>Thẻ SRS cần ôn hôm nay</span>
              <Award className="w-4 h-4 text-[#C4871D] dark:text-[#FBBF24]" />
            </div>
            <div className="text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{dueSrsCount}</div>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="mt-2 min-h-[44px] px-3 py-2 rounded-xl bg-[#FDF2F0] dark:bg-[#2A1C1A] border border-[#F2C9C4] dark:border-[#5C2B27] text-xs font-bold text-[#C9372C] dark:text-[#F87171] hover:bg-[#FCE6E2] dark:hover:bg-[#382320] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Ôn Flashcard ngay</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Visual 4-Step Learning Roadmap */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
              Lộ trình 4 bước chinh phục tiếng Trung
            </h3>
            <p className="text-xs sm:text-sm text-[#6E675C] dark:text-[#A8A095]">
              Đi theo thứ tự bên dưới để xây nền tảng phát âm, chữ viết và phản xạ giao tiếp vững chắc nhất.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {roadmapSteps.map((item) => (
            <div
              key={item.step}
              className="group bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/45 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-[#6E675C] dark:text-[#A8A095]">
                    BƯỚC {item.step}
                  </span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${item.accent}`}>
                    {item.badge}
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8] group-hover:text-[#C9372C] dark:group-hover:text-[#F87171] transition-colors">
                  {item.title}
                </h4>
                <p className="text-sm text-[#5C574F] dark:text-[#A8A095] mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#F1EAE0] dark:border-[#2E2923]">
                <button
                  type="button"
                  onClick={item.action}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] hover:border-[#C9372C]/50 text-sm font-semibold text-[#C9372C] dark:text-[#F87171] hover:gap-2.5 transition-all cursor-pointer"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum Preview Grid (Compact Level Tabs, Max 6 Cards) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
              Lộ trình khóa học HSK 1 – HSK 3 ({LESSONS_DATA.length} bài)
            </h3>
            <p className="text-xs sm:text-sm text-[#6E675C] dark:text-[#A8A095]">
              Chọn cấp độ để xem các bài tiêu biểu hoặc mở toàn bộ giáo trình New HSK 1–3.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('lessons')}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] hover:border-[#C9372C]/50 text-xs sm:text-sm font-semibold text-[#C9372C] dark:text-[#F87171] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <span>Xem tất cả {previewLessonsForLevel.length} bài →</span>
          </button>
        </div>

        {/* Compact Level Tabs */}
        <div
          className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29]"
          role="group"
          aria-label="Chọn cấp độ HSK"
        >
          {levelLessonStats.map((stat) => {
            const active = previewLevel === stat.level;
            return (
              <button
                key={stat.level}
                type="button"
                aria-pressed={active}
                onClick={() => setPreviewLevel(stat.level)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-white dark:bg-[#1C1A17] text-[#C9372C] dark:text-[#F87171] shadow-2xs'
                    : 'text-[#6E675C] dark:text-[#A8A095] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                }`}
              >
                <span>{stat.level}</span>
                <span className="font-mono text-[11px] opacity-85">
                  ({stat.completed}/{stat.total})
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {featuredLessons.map((lesson) => {
            const done = progress.completedLessonIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                className="min-h-[44px] text-left bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 p-4 transition-all hover:shadow-sm cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#A8A095]">
                      {lesson.level}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D7A67] dark:text-[#34D399]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Xong
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#6E675C] dark:text-[#A8A095]">Bài {lesson.number}</span>
                    )}
                  </div>
                  <div className="font-hanzi text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                    {lesson.chineseTitle}
                  </div>
                  <div className="text-sm font-semibold text-[#3A3731] dark:text-[#D5CEC3] mt-0.5 line-clamp-1">
                    {lesson.title}
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#F4EFE6] dark:border-[#2E2923] flex items-center justify-between text-[11px] text-[#6E675C] dark:text-[#A8A095]">
                  <span>{lesson.vocabIds.length} từ cốt lõi</span>
                  <span>~{lesson.estimatedMinutes} phút</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Why this method works */}
      <section className="rounded-2xl bg-[#F4EFE6] dark:bg-[#1F1C18] border border-[#E5DDD0] dark:border-[#342F29] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-[#C9372C] dark:text-[#F87171] shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h4 className="font-bold text-sm sm:text-base text-[#1C1B18] dark:text-[#F3EFE8]">
              Lợi thế đặc biệt của người Việt khi học tiếng Trung
            </h4>
            <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#A8A095] leading-relaxed">
              Hơn <strong>60% từ vựng tiếng Việt</strong> có gốc Hán-Việt (ví dụ:{' '}
              <em>học sinh = 学生, thời gian = 时间, tiến bộ = 进步, bác sĩ/y sinh = 医生</em>). HánNgữ Studio hiển thị âm
              Hán-Việt, giải mã bộ thủ và chỉ rõ những điểm khác biệt về trật tự từ để bạn tiếp thu nhanh hơn gấp nhiều
              lần.
            </p>
          </div>
        </div>
      </section>

      {/* Backup & Restore Progress */}
      {(onExportProgress || onImportProgress) && (
        <section className="rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-sm sm:text-base text-[#1C1B18] dark:text-[#F3EFE8]">
                Sao lưu & Khôi phục tiến độ học tập
              </h4>
              <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#A8A095]">
                Xuất file `.json` hoặc sao chép/dán JSON trực tiếp để giữ nguyên XP, chuỗi ngày, thẻ SRS và Nhiệm vụ khi đổi máy hoặc cài lại `.ipa`.
              </p>
              {backupMessage && (
                <p role="status" aria-live="polite" className="text-xs font-semibold text-[#1D7A67] dark:text-[#34D399] pt-1">
                  {backupMessage}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onExportProgress && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const json = onExportProgress();
                      const blob = new Blob([json], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `hanngu-backup-${getLocalDateKey()}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      setBackupMessage('Đã xuất file sao lưu thành công!');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                    <span>Xuất dữ liệu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyBackupJson()}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 cursor-pointer"
                  >
                    <ClipboardCopy className="w-4 h-4 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                    <span>Sao chép JSON</span>
                  </button>
                </>
              )}

              {onImportProgress && (
                <>
                  <label className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs font-bold cursor-pointer hover:opacity-90">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>Khôi phục file</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const ok = onImportProgress(String(reader.result ?? ''));
                          setBackupMessage(
                            ok ? 'Đã khôi phục tiến độ thành công!' : 'File không hợp lệ, vui lòng chọn file .json đã xuất.'
                          );
                        };
                        reader.readAsText(file);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    aria-expanded={showPasteRestore}
                    onClick={() => setShowPasteRestore((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#1D7A67]/60 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer"
                  >
                    <FileJson className="w-4 h-4 text-[#1D7A67] dark:text-[#34D399] shrink-0" />
                    <span>Dán JSON khôi phục</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {showPasteRestore && onImportProgress && (
            <div className="pt-3 border-t border-[#EAE3D5] dark:border-[#342F29] space-y-2.5">
              <label
                htmlFor="paste-restore-json"
                className="block text-xs font-semibold text-[#5C574F] dark:text-[#A8A095]"
              >
                Dán chuỗi JSON sao lưu (phù hợp cho iOS WKWebView):
              </label>
              <textarea
                id="paste-restore-json"
                rows={4}
                value={pasteJson}
                onChange={(e) => setPasteJson(e.target.value)}
                placeholder='{"curriculumSchemaVersion": 2, "xp": ...}'
                className="w-full rounded-xl bg-[#FAF6EE] dark:bg-[#25221E] border border-[#E5DDD0] dark:border-[#342F29] p-3 font-mono text-sm text-[#1C1B18] dark:text-[#F3EFE8] focus:border-[#1D7A67] focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePasteRestoreSubmit}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs font-bold cursor-pointer hover:opacity-90"
                >
                  Khôi phục từ JSON
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasteRestore(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#5C574F] dark:text-[#A8A095] cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
