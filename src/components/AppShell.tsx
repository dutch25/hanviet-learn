import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  BookMarked,
  BookOpen,
  BookOpenText,
  Compass,
  Download,
  Flame,
  Gauge,
  GraduationCap,
  Languages,
  Layers,
  Menu,
  Moon,
  Palette,
  PenTool,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/learning';
import type { AppShellProps } from '../types/navigation';
import { checkAndApplyOtaUpdate } from '../utils/otaUpdater';

interface NavItemDef {
  id: NavTab;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PINNED_BOTTOM_TABS: NavTab[] = ['dashboard', 'lessons', 'reading', 'practice'];

const NAV_GROUPS: { title: string; items: NavItemDef[] }[] = [
  {
    title: 'Nền tảng & Lộ trình',
    items: [
      { id: 'dashboard', label: 'Tổng quan & Lộ trình', sub: 'Tiến độ cá nhân', icon: Compass },
      { id: 'pinyin', label: 'Pinyin & 4 Thanh điệu', sub: 'Phát âm chuẩn', icon: Volume2 },
      { id: 'radicals', label: 'Bộ thủ & Chữ Hán', sub: 'Giải mã tượng hình', icon: Layers },
      { id: 'grammar', label: 'Từ loại & Cấu trúc câu', sub: 'Chủ ngữ · Tính từ · Đại từ · Giới từ', icon: BookMarked },
    ],
  },
  {
    title: 'Luyện tập & Kiểm tra',
    items: [
      { id: 'lessons', label: 'Khóa học HSK 1–3', sub: 'Từ vựng · Hội thoại · Ngữ pháp', icon: BookOpen },
      { id: 'reading', label: 'Bài đọc phân cấp', sub: 'Đọc hiểu & Tra từ tại chỗ', icon: BookOpenText },
      { id: 'writing', label: 'Phòng tập viết 米字格', sub: 'Mô phỏng thứ tự nét', icon: PenTool },
      { id: 'practice', label: 'Ôn tập SRS & Game', sub: 'Flashcard · Nghe · Ghép câu', icon: Sparkles },
      { id: 'hsktest', label: 'Thi thử HSK 1–3', sub: 'Nghe · Đọc · Chấm điểm', icon: GraduationCap },
    ],
  },
  {
    title: 'Tra cứu & Công cụ',
    items: [
      { id: 'dictionary', label: 'Từ điển Tiếng Trung', sub: 'Tra nhanh & Cách đọc Việt', icon: Search },
    ],
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onTabChange,
  xp,
  streakDays,
  masteredCount,
  totalVocab,
  preferences,
  onUpdatePreferences,
  onOpenQuickLookup,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [otaStatus, setOtaStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const handleOtaUpdate = async () => {
    if (!Capacitor.isNativePlatform()) {
      setOtaStatus('Bản web luôn mới nhất ✓');
      window.setTimeout(() => setOtaStatus(null), 3000);
      return;
    }

    setOtaStatus('Đang kiểm tra...');
    const result = await checkAndApplyOtaUpdate();
    if (result === 'latest') {
      setOtaStatus('Đã mới nhất ✓');
      window.setTimeout(() => setOtaStatus(null), 2500);
    } else if (result === 'error') {
      setOtaStatus('Lỗi mạng / thử lại');
      window.setTimeout(() => setOtaStatus(null), 2500);
    }
  };

  const cycleSpeechRate = () => {
    const next = preferences.speechRate <= 0.65 ? 0.85 : preferences.speechRate <= 0.85 ? 1.0 : 0.65;
    onUpdatePreferences({ speechRate: next });
  };

  const rateShortLabel =
    preferences.speechRate <= 0.65 ? '0.65x' : preferences.speechRate <= 0.85 ? '0.85x' : '1.0x';

  const rateLabel =
    preferences.speechRate <= 0.65 ? '0.65x Chậm' : preferences.speechRate <= 0.85 ? '0.85x Vừa' : '1.0x Chuẩn';

  const isDark = preferences.theme === 'dark';
  const isNativePlatform = Capacitor.isNativePlatform();
  const isSecondaryTab = !PINNED_BOTTOM_TABS.includes(activeTab);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 pt-6 pb-5 border-b border-[#EAE3D5] dark:border-[#342F29]">
        <div className="flex items-center gap-3 pr-10 lg:pr-0">
          <div className="w-11 h-11 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] text-white flex items-center justify-center shadow-sm font-hanzi text-2xl font-bold select-none shrink-0">
            汉
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base tracking-tight text-[#1C1B18] dark:text-[#F3EFE8] leading-tight">
              HánNgữ Studio
            </h1>
            <p className="text-xs text-[#6E675C] dark:text-[#A8A095] font-hanzi-sans mt-0.5">
              汉语工坊 · Học trực quan
            </p>
          </div>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto overscroll-contain" aria-label="Menu chính">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-3.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#6E675C] dark:text-[#A8A095]">
              {group.title}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white shadow-sm'
                      : 'text-[#3A3731] dark:text-[#E5DFD5] hover:bg-[#F1EAE0] dark:hover:bg-[#26221D] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8]'
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 ${
                      active ? 'text-white' : 'text-[#6E675C] dark:text-[#A8A095]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{item.label}</div>
                    <div
                      className={`text-[11px] truncate ${
                        active ? 'text-white/90' : 'text-[#6E675C] dark:text-[#A8A095]'
                      }`}
                    >
                      {item.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Sidebar Preferences + Mini Progress */}
      <div className="p-4 border-t border-[#EAE3D5] dark:border-[#342F29] bg-[#F7F2E9]/70 dark:bg-[#181512] space-y-3">
        {/* UX-04: Hán-Việt Toggle in Sidebar/Drawer Preferences */}
        <button
          type="button"
          data-testid="hanviet-toggle"
          aria-pressed={preferences.showHanViet}
          onClick={() => onUpdatePreferences({ showHanViet: !preferences.showHanViet })}
          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 flex items-center justify-between gap-2 text-xs font-semibold text-[#1C1B18] dark:text-[#F3EFE8] cursor-pointer transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <BookMarked className="w-4 h-4 text-[#C9372C] dark:text-[#F87171] shrink-0" />
            <span className="truncate">Hiển thị âm Hán-Việt</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
              preferences.showHanViet
                ? 'bg-[#1D7A67]/15 text-[#1D7A67] dark:bg-[#34D399]/20 dark:text-[#34D399]'
                : 'bg-[#F4EFE6] text-[#6E675C] dark:bg-[#26221D] dark:text-[#A8A095]'
            }`}
          >
            {preferences.showHanViet ? 'Bật' : 'Tắt'}
          </span>
        </button>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-[#3A3731] dark:text-[#E5DFD5]">Từ vựng đã thuộc</span>
            <span className="font-mono font-semibold text-[#C9372C] dark:text-[#F87171]">
              {masteredCount}/{totalVocab}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E6DEC8] dark:bg-[#2E2923] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C9372C] to-[#D97706] dark:from-[#F87171] dark:to-[#FBBF24] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((masteredCount / Math.max(1, totalVocab)) * 100))}%` }}
            />
          </div>
          <p className="text-[11px] text-[#6E675C] dark:text-[#A8A095] mt-2">
            Tiến độ tự động lưu trên thiết bị của bạn.
          </p>
        </div>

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
        <div aria-live="polite" className="text-[11px] font-semibold text-[#1D7A67] dark:text-[#34D399] min-h-[16px]">
          {otaStatus ?? ''}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh min-h-screen flex bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1B18] dark:text-[#F3EFE8] transition-colors duration-200">
      {/* Fixed blurred top status-bar backdrop so scrolled content never bleeds behind iOS notch/Dynamic Island */}
      <div
        aria-hidden="true"
        className="fixed h-[env(safe-area-inset-top)] top-0 inset-x-0 z-30 pointer-events-none bg-[#FBF9F5]/90 dark:bg-[#141210]/90 backdrop-blur-md"
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-[#FCFBF8] dark:bg-[#1A1815] border-r border-[#EAE3D5] dark:border-[#342F29] z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#FCFBF8] dark:bg-[#1A1815] h-full shadow-2xl z-10 flex flex-col border-r border-[#EAE3D5] dark:border-[#342F29] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#6E675C] dark:text-[#A8A095] hover:bg-[#EFE8DC] dark:hover:bg-[#26221D] cursor-pointer"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        {/* Top Utility Bar */}
        <header className="pt-[env(safe-area-inset-top)] bg-[#FBF9F5] dark:bg-[#141210] border-b border-[#EAE3D5] dark:border-[#342F29]">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            {/* Mobile Row 1 (dissolves on md+) */}
            <div className="flex items-center justify-between gap-1.5 md:contents">
              <div className="flex items-center gap-1.5 min-w-0 md:order-1">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden -ml-1 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#3A3731] dark:text-[#E5DFD5] hover:bg-[#EFE8DC] dark:hover:bg-[#26221D] cursor-pointer shrink-0"
                  aria-label="Mở menu điều hướng"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <span className="md:hidden font-bold text-xs sm:text-sm tracking-tight text-[#1C1B18] dark:text-[#F3EFE8] truncate">
                  HánNgữ Studio
                </span>
              </div>

              {/* Quick Search + Streak & XP Pills */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0 md:order-3">
                <button
                  type="button"
                  onClick={() => onOpenQuickLookup?.()}
                  aria-label="Tra cứu nhanh"
                  title="Tra cứu nhanh từ vựng (Ctrl+K)"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-[#3A3731] dark:text-[#E5DFD5] transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                </button>

                <div
                  className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-full bg-[#FFF4E5] dark:bg-[#2E2312] border border-[#F3D2A2] dark:border-[#6B501B] text-[#B45309] dark:text-[#FBBF24] text-[11px] sm:text-xs font-bold whitespace-nowrap"
                  title="Chuỗi ngày học liên tiếp"
                >
                  <Flame className="w-3.5 h-3.5 shrink-0 fill-[#EA580C] text-[#EA580C] dark:fill-[#FB923C] dark:text-[#FB923C]" />
                  <span>{streakDays} ngày</span>
                </div>
                <div
                  className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-full bg-[#FDECEC] dark:bg-[#331817] border border-[#F5C2BE] dark:border-[#6E2823] text-[#C9372C] dark:text-[#FCA5A5] text-[11px] sm:text-xs font-bold font-mono whitespace-nowrap"
                  title="Điểm kinh nghiệm tích lũy"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{xp} XP</span>
                </div>
              </div>
            </div>

            {/* Header Row 2 (<md: grid-cols-4 guaranteeing zero overflow at 320px; md+: flex row) */}
            <div className="grid grid-cols-4 gap-1 md:flex md:items-center md:gap-1.5 md:order-2 min-w-0">
              <span className="hidden xl:inline text-xs font-medium text-[#6E675C] dark:text-[#A8A095] shrink-0 mr-1">
                Tùy chỉnh:
              </span>

              <button
                type="button"
                onClick={() => onUpdatePreferences({ showPinyin: !preferences.showPinyin })}
                aria-pressed={preferences.showPinyin}
                aria-label="Bật hoặc tắt phiên âm Pinyin"
                className={`min-w-0 w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap overflow-hidden ${
                  preferences.showPinyin
                    ? 'bg-[#1D7A67]/10 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#34D399] border-[#1D7A67]/30 dark:border-[#34D399]/35'
                    : 'bg-white dark:bg-[#1C1A17] text-[#6E675C] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
                }`}
                title="Bật/tắt phiên âm Pinyin"
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Pinyin</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePreferences({ toneColors: !preferences.toneColors })}
                aria-pressed={preferences.toneColors}
                aria-label="Bật hoặc tắt màu thanh điệu"
                className={`min-w-0 w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap overflow-hidden ${
                  preferences.toneColors
                    ? 'bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171] border-[#C9372C]/30 dark:border-[#F87171]/35'
                    : 'bg-white dark:bg-[#1C1A17] text-[#6E675C] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
                }`}
                title="Tô màu chữ theo 4 thanh điệu"
              >
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span className="md:hidden truncate">Màu thanh</span>
                <span className="hidden md:inline">Màu thanh điệu</span>
              </button>

              <button
                type="button"
                onClick={cycleSpeechRate}
                aria-label={`Đổi tốc độ đọc phát âm, hiện tại ${rateLabel}`}
                className="min-w-0 w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#3A3731] dark:text-[#E5DFD5] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/45 transition-colors cursor-pointer whitespace-nowrap overflow-hidden"
                title="Đổi tốc độ đọc phát âm"
              >
                <Gauge className="w-3.5 h-3.5 shrink-0 text-[#C4871D] dark:text-[#FBBF24]" />
                <span className="sm:hidden truncate">{rateShortLabel}</span>
                <span className="hidden sm:inline truncate">{rateLabel}</span>
              </button>

              <button
                type="button"
                data-testid="theme-toggle"
                aria-label="Chuyển đổi chế độ sáng/tối"
                aria-pressed={isDark}
                onClick={() => onUpdatePreferences({ theme: isDark ? 'light' : 'dark' })}
                className={`min-w-0 w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap overflow-hidden ${
                  isDark
                    ? 'bg-[#26221D] text-[#FBBF24] border-[#4A4033] hover:border-[#FBBF24]/50'
                    : 'bg-white text-[#3A3731] border-[#E5DDD0] hover:bg-[#F4EFE6] hover:border-[#C9372C]/40'
                }`}
                title={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              >
                {isDark ? <Sun className="w-3.5 h-3.5 shrink-0" /> : <Moon className="w-3.5 h-3.5 shrink-0 text-[#5C574F]" />}
                <span className="md:hidden truncate">{isDark ? 'Sáng' : 'Tối'}</span>
                <span className="hidden md:inline">{isDark ? 'Chế độ sáng' : 'Chế độ tối'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdatePreferences({ showHanViet: !preferences.showHanViet })}
                aria-pressed={preferences.showHanViet}
                aria-label="Bật hoặc tắt âm Hán-Việt"
                className={`hidden xl:inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.showHanViet
                    ? 'bg-[#C4871D]/12 dark:bg-[#FBBF24]/15 text-[#9A630E] dark:text-[#FBBF24] border-[#C4871D]/30 dark:border-[#FBBF24]/35'
                    : 'bg-white dark:bg-[#1C1A17] text-[#6E675C] dark:text-[#A8A095] border-[#E5DDD0] dark:border-[#342F29] hover:bg-[#F4EFE6] dark:hover:bg-[#26221D]'
                }`}
                title="Bật/tắt hiển thị âm Hán-Việt"
              >
                <BookMarked className="w-3.5 h-3.5 shrink-0" />
                <span>Hán-Việt</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-8">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Điều hướng nhanh"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FCFBF8]/95 dark:bg-[#1A1815]/95 backdrop-blur-md border-t border-[#EAE3D5] dark:border-[#342F29] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.04)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.25)]"
        >
          <div className="grid grid-cols-5 min-h-[56px] max-w-lg mx-auto">
            {(
              [
                { id: 'dashboard', label: 'Trang chủ', icon: Compass },
                { id: 'lessons', label: 'Khóa học', icon: BookOpen },
                { id: 'reading', label: 'Bài đọc', icon: BookOpenText },
                { id: 'practice', label: 'Ôn tập', icon: Sparkles },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative min-h-[44px] py-1.5 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-[#C9372C] dark:text-[#F87171]'
                      : 'text-[#6E675C] dark:text-[#A8A095]'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#C9372C] dark:bg-[#F87171]" />
                  )}
                  <Icon className={`w-5 h-5 ${active ? 'scale-105' : ''} transition-transform`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              data-testid="bottom-menu-btn"
              className={`relative min-h-[44px] py-1.5 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                isSecondaryTab
                  ? 'text-[#C9372C] dark:text-[#F87171]'
                  : 'text-[#6E675C] dark:text-[#A8A095]'
              }`}
            >
              {isSecondaryTab && (
                <>
                  <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-[#C9372C] dark:bg-[#F87171]" />
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-4 w-1.5 h-1.5 rounded-full bg-[#C9372C] dark:bg-[#F87171]"
                  />
                </>
              )}
              <Menu className="w-5 h-5" />
              <span>Menu</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};
