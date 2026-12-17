import React, { useEffect, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  BookMarked,
  BookOpen,
  Download,
  FolderCog,
  Gauge,
  GraduationCap,
  Languages,
  Moon,
  Palette,
  PenTool,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  UploadCloud,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { UserPreferences } from '../types/learning';
import { checkAndApplyOtaUpdate } from '../utils/otaUpdater';
import { isSfxEnabled, playFeedbackSound, setSfxEnabled } from '../utils/soundFeedback';

export type SecondaryToolId = 'writing' | 'dictionary' | 'pinyin' | 'grammar' | 'practice' | 'hsktest';

export interface MinimalShellProps {
  currentLessonNumber: number;
  totalLessons: number;
  masteredHsk1Count: number;
  totalHsk1Vocab: number;
  xp: number;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onOpenQuickLookup: () => void;
  onOpenImporter: () => void;
  onOpenTool: (tool: SecondaryToolId) => void;
  children: ReactNode;
}

const SECONDARY_TOOLS: {
  id: SecondaryToolId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'writing',
    label: 'Phòng tập viết 米字格',
    desc: 'Luyện nét bút thuận cho chữ Hán đang học',
    icon: PenTool,
  },
  {
    id: 'dictionary',
    label: 'Từ điển 623 từ HSK 1–3',
    desc: 'Tra nhanh Hán tự, Pinyin, Hán-Việt & bộ thủ',
    icon: BookOpen,
  },
  {
    id: 'pinyin',
    label: 'Pinyin & Thanh điệu',
    desc: 'Bảng thanh mẫu, vận mẫu, biến điệu & cặp âm',
    icon: Volume2,
  },
  {
    id: 'grammar',
    label: 'Ngữ pháp cơ bản',
    desc: 'Chủ ngữ, vị ngữ, tân ngữ, trạng ngữ, đại từ...',
    icon: BookOpen,
  },
  {
    id: 'practice',
    label: 'Ôn tập Flashcard & Trò chơi',
    desc: 'Ghi nhớ từ vựng theo lịch nhắc thông minh',
    icon: Sparkles,
  },
  {
    id: 'hsktest',
    label: 'Thi thử HSK 1–3',
    desc: 'Đề thi thử bấm giờ & chấm điểm tự động',
    icon: GraduationCap,
  },
];

export const MinimalShell: React.FC<MinimalShellProps> = ({
  currentLessonNumber,
  totalLessons,
  masteredHsk1Count,
  totalHsk1Vocab,
  xp,
  preferences,
  onUpdatePreferences,
  onOpenQuickLookup,
  onOpenImporter,
  onOpenTool,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [otaStatus, setOtaStatus] = useState<string | null>(null);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  const handleOtaUpdate = async () => {
    if (!Capacitor.isNativePlatform()) {
      setOtaStatus('Bản web luôn mới nhất ✓');
      window.setTimeout(() => setOtaStatus(null), 3000);
      return;
    }

    setOtaStatus('Đang kiểm tra...');
    const result = await checkAndApplyOtaUpdate();
    if (result.status === 'latest') {
      setOtaStatus(`Đã mới nhất (${result.detail ?? ''}) ✓`);
      window.setTimeout(() => setOtaStatus(null), 2500);
    } else if (result.status === 'error') {
      setOtaStatus(`Lỗi: ${result.detail ?? 'Không rõ'}`);
      window.setTimeout(() => setOtaStatus(null), 6000);
    }
  };

  const cycleSpeechRate = () => {
    const next = preferences.speechRate <= 0.65 ? 0.85 : preferences.speechRate <= 0.85 ? 1.0 : 0.65;
    onUpdatePreferences({ speechRate: next });
  };

  const rateShortLabel =
    preferences.speechRate <= 0.65 ? '0.65x' : preferences.speechRate <= 0.85 ? '0.85x' : '1.0x';

  const isDark = preferences.theme === 'dark';
  const isNativePlatform = Capacitor.isNativePlatform();
  const hsk1Percent = Math.min(100, Math.round((masteredHsk1Count / Math.max(1, totalHsk1Vocab)) * 100));

  return (
    <div className="min-h-dvh min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1B18] dark:text-[#F3EFE8] transition-colors duration-200">
      {/* Fixed blurred top status-bar backdrop so scrolled content never bleeds behind iOS notch/Dynamic Island */}
      <div
        aria-hidden="true"
        className="fixed h-[env(safe-area-inset-top)] top-0 inset-x-0 z-30 pointer-events-none bg-[#FBF9F5]/90 dark:bg-[#141210]/90 backdrop-blur-md"
      />

      {/* Minimal Top Header */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-md border-b border-[#EAE3D5] dark:border-[#342F29]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-1.5 sm:gap-3">
          {/* Brand + Compact Textbook Progress */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white flex items-center justify-center shadow-xs font-hanzi text-base sm:text-lg font-bold select-none shrink-0">
              汉
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-bold text-xs sm:text-sm tracking-tight text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                  <span className="sm:hidden">HánNgữ</span>
                  <span className="hidden sm:inline">HánNgữ Studio</span>
                </span>
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#5C574F] dark:text-[#D5CEC3] shrink-0 font-hanzi-sans">
                  新HSK教程 1
                </span>
              </div>
              <div className="text-[10px] sm:text-xs font-semibold text-[#6E675C] dark:text-[#A8A095] truncate">
                <span className="md:hidden">
                  Bài {currentLessonNumber}/{totalLessons}
                </span>
                <span className="hidden md:inline">
                  Bài {currentLessonNumber}/{totalLessons} · {masteredHsk1Count}/{totalHsk1Vocab} từ · {xp} XP
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls (320px-safe, all >= 44px touch targets) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenQuickLookup}
              aria-label="Tra cứu nhanh"
              title="Tra cứu nhanh từ vựng (Ctrl+K)"
              className="min-w-[44px] min-h-[44px] px-2 md:px-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#3A3731] dark:text-[#E5DFD5] text-xs font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">Tra cứu</span>
              <kbd className="hidden xl:inline px-1.5 py-0.5 text-[10px] rounded bg-[#F4EFE6] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] font-mono text-[#6E675C] dark:text-[#A8A095]">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => onUpdatePreferences({ showPinyin: !preferences.showPinyin })}
              aria-pressed={preferences.showPinyin}
              aria-label="Bật hoặc tắt phiên âm Pinyin"
              title="Bật/tắt phiên âm Pinyin"
              className={`min-w-[44px] min-h-[44px] px-2 sm:px-2.5 inline-flex items-center justify-center gap-1 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                preferences.showPinyin
                  ? 'bg-[#1D7A67]/10 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#34D399] border-[#1D7A67]/30 dark:border-[#34D399]/35'
                  : 'bg-white dark:bg-[#1C1A17] text-[#6E675C] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
              }`}
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>Pinyin</span>
            </button>

            <button
              type="button"
              data-testid="hanviet-toggle"
              onClick={() => onUpdatePreferences({ showHanViet: !preferences.showHanViet })}
              aria-pressed={preferences.showHanViet}
              aria-label="Bật hoặc tắt âm Hán-Việt"
              title="Bật/tắt hiển thị âm Hán-Việt"
              className={`hidden md:inline-flex min-h-[44px] px-2.5 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                preferences.showHanViet
                  ? 'bg-[#C4871D]/12 dark:bg-[#FBBF24]/15 text-[#9A630E] dark:text-[#FBBF24] border-[#C4871D]/30 dark:border-[#FBBF24]/35'
                  : 'bg-white dark:bg-[#1C1A17] text-[#6E675C] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5 shrink-0" />
              <span>Hán-Việt</span>
            </button>

            <button
              type="button"
              onClick={cycleSpeechRate}
              aria-label={`Đổi tốc độ đọc phát âm, hiện tại ${rateShortLabel}`}
              title="Đổi tốc độ đọc phát âm"
              className="hidden md:inline-flex min-h-[44px] px-2.5 items-center justify-center gap-1 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#3A3731] dark:text-[#E5DFD5] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/45 transition-colors cursor-pointer shrink-0"
            >
              <Gauge className="w-3.5 h-3.5 shrink-0 text-[#C4871D] dark:text-[#FBBF24]" />
              <span>{rateShortLabel}</span>
            </button>

            <button
              type="button"
              data-testid="theme-toggle"
              onClick={() => onUpdatePreferences({ theme: isDark ? 'light' : 'dark' })}
              aria-label="Chuyển đổi chế độ sáng/tối"
              aria-pressed={isDark}
              title={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              className={`hidden md:inline-flex min-w-[44px] min-h-[44px] px-2.5 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'bg-[#26221D] text-[#FBBF24] border-[#4A4033] hover:border-[#FBBF24]/50'
                  : 'bg-white text-[#3A3731] border-[#E5DDD0] hover:bg-[#F4EFE6] hover:border-[#C9372C]/40'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4 shrink-0" /> : <Moon className="w-4 h-4 shrink-0 text-[#5C574F]" />}
              <span className="hidden lg:inline">{isDark ? 'Sáng' : 'Tối'}</span>
            </button>

            <button
              type="button"
              data-testid="tools-drawer-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Tiện ích học tập"
              aria-expanded={drawerOpen}
              className="min-h-[44px] px-2 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] hover:bg-[#3A3731] dark:hover:bg-[#E5DFD5] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <FolderCog className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">Tiện ích</span>
              <span className="hidden sm:inline">Tiện ích học tập</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Sequential Lesson Workspace */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        {children}
      </main>

      {/* Slide-over "Tài liệu & Công cụ" Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Tiện ích học tập"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="animate-drawer-slide relative w-80 max-w-[90vw] bg-[#FCFBF8] dark:bg-[#1A1815] h-full shadow-2xl z-10 flex flex-col border-l border-[#EAE3D5] dark:border-[#342F29] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <div className="px-5 py-4 border-b border-[#EAE3D5] dark:border-[#342F29] flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8]">
                  Tiện ích học tập
                </h2>
                <p className="text-xs text-[#6E675C] dark:text-[#A8A095]">
                  Công cụ mở rộng & tùy chỉnh — không làm rối bài học chính
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#6E675C] dark:text-[#A8A095] hover:bg-[#EFE8DC] dark:hover:bg-[#26221D] cursor-pointer"
                aria-label="Đóng ngăn tài liệu và công cụ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-5">
              {/* 1. Material Importer CTA */}
              <section className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E675C] dark:text-[#A8A095]">
                  Học liệu CTIBooks & Google Drive
                </div>
                <button
                  type="button"
                  data-testid="open-importer-btn"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenImporter();
                  }}
                  className="w-full min-h-[44px] px-4 py-3 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] font-bold text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-4 h-4 shrink-0" />
                  <span>Nhập / Đồng bộ tài liệu CTIBooks & Drive</span>
                </button>
                <p className="text-[11px] text-[#6E675C] dark:text-[#A8A095] leading-relaxed">
                  Nhập PDF đáp án, video bài giảng, audio MP3 hoặc PPTX từ máy tính vào trình duyệt để học offline theo từng bài.
                </p>
              </section>

              {/* 2. Progress Summary */}
              <section className="p-3.5 rounded-2xl bg-[#F4EFE6]/80 dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3A3731] dark:text-[#E5DFD5]">
                    Tiến độ 新HSK 1
                  </span>
                  <span className="font-mono font-bold text-[#C9372C] dark:text-[#F87171]">
                    {masteredHsk1Count}/{totalHsk1Vocab} từ ({hsk1Percent}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#E6DEC8] dark:bg-[#342F29] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C9372C] to-[#D97706] dark:from-[#F87171] dark:to-[#FBBF24] rounded-full transition-all duration-300"
                    style={{ width: `${hsk1Percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#6E675C] dark:text-[#A8A095]">
                  <span>Đang học: Bài {currentLessonNumber}/{totalLessons}</span>
                  <span>{xp} XP</span>
                </div>
              </section>

              {/* 3. Study Preferences */}
              <section className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E675C] dark:text-[#A8A095]">
                  Tùy chỉnh hiển thị & Âm thanh
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    data-testid="drawer-theme-toggle"
                    aria-pressed={isDark}
                    onClick={() => onUpdatePreferences({ theme: isDark ? 'light' : 'dark' })}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] flex items-center justify-between text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {isDark ? <Sun className="w-4 h-4 text-[#FBBF24]" /> : <Moon className="w-4 h-4 text-[#5C574F]" />}
                      <span>Giao diện</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[11px]">
                      {isDark ? 'Tối' : 'Sáng'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="drawer-hanviet-toggle"
                    aria-pressed={preferences.showHanViet}
                    onClick={() => onUpdatePreferences({ showHanViet: !preferences.showHanViet })}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] flex items-center justify-between text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BookMarked className="w-4 h-4 text-[#C4871D] dark:text-[#FBBF24]" />
                      <span>Hiển thị âm Hán-Việt</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[11px]">
                      {preferences.showHanViet ? 'Bật' : 'Tắt'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={preferences.toneColors}
                    onClick={() => onUpdatePreferences({ toneColors: !preferences.toneColors })}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] flex items-center justify-between text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Palette className="w-4 h-4 text-[#C9372C] dark:text-[#F87171]" />
                      <span>Màu 4 thanh điệu</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[11px]">
                      {preferences.toneColors ? 'Bật' : 'Tắt'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={cycleSpeechRate}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] flex items-center justify-between text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-[#1D7A67] dark:text-[#34D399]" />
                      <span>Tốc độ đọc AI</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] font-mono text-[11px]">
                      {rateShortLabel}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={sfxOn}
                    onClick={() => {
                      const next = !sfxOn;
                      setSfxEnabled(next);
                      setSfxOn(next);
                      if (next) playFeedbackSound('correct');
                    }}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] flex items-center justify-between text-xs font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {sfxOn ? <Volume2 className="w-4 h-4 text-[#1D7A67]" /> : <VolumeX className="w-4 h-4 text-[#6E675C]" />}
                      <span>Âm hiệu ứng tương tác</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[11px]">
                      {sfxOn ? 'Bật' : 'Tắt'}
                    </span>
                  </button>
                </div>
              </section>

              {/* 4. Secondary Optional Tools (Open in dismissible modal, preserving active Lesson N) */}
              <section className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E675C] dark:text-[#A8A095]">
                  6 công cụ học tập mở rộng
                </div>
                <div className="space-y-1.5">
                  {SECONDARY_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        data-testid={`tool-btn-${tool.id}`}
                        onClick={() => {
                          setDrawerOpen(false);
                          onOpenTool(tool.id);
                        }}
                        className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 flex items-center gap-3 text-left transition-colors cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#C9372C] dark:text-[#F87171] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                            {tool.label}
                          </div>
                          <div className="text-[11px] text-[#6E675C] dark:text-[#A8A095] truncate">
                            {tool.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Footer: Capacitor OTA Update */}
            <div className="p-4 border-t border-[#EAE3D5] dark:border-[#342F29] bg-[#F7F2E9]/70 dark:bg-[#181512] space-y-2">
              <div className={`grid gap-2 ${isNativePlatform ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <button
                  type="button"
                  onClick={() => void handleOtaUpdate()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1D7A67] dark:bg-[#10B981] text-white dark:text-[#08241C] text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  title="Kiểm tra và tải bản cập nhật OTA mới nhất"
                >
                  <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${otaStatus === 'Đang kiểm tra...' ? 'animate-spin' : ''}`} />
                  <span className="truncate">Cập nhật</span>
                </button>
                {!isNativePlatform && (
                  <a
                    href="https://github.com/dutch25/hanviet-learn/releases/download/latest-ipa/HanNguStudio-unsigned.ipa"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#25221E] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-xs font-semibold text-[#1C1B18] dark:text-[#F3EFE8] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0 text-[#C9372C] dark:text-[#F87171]" />
                    <span>Tải .ipa</span>
                  </a>
                )}
              </div>
              {otaStatus && (
                <div aria-live="polite" className="text-[11px] font-semibold text-[#1D7A67] dark:text-[#34D399]">
                  {otaStatus}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
