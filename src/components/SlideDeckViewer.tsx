import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileUp,
  ImageIcon,
  Layers,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  AudioTrackAsset,
  ResolvedMediaSource,
  SlideItem,
  SlideSection,
} from '../types/materials';
import { isLocalMediaIndexed, resolveMediaSource } from '../utils/mediaStore';
import { speakChinese, stopSpeaking } from '../utils/speech';

export interface SlideDeckViewerProps {
  lessonNumber: number;
  slides: SlideItem[];
  speechRate: number;
  onImportRequest?: () => void;
}

type SectionFilterKey = 'all' | 'dialogue' | 'vocab' | 'grammar' | 'phonetics' | 'practice';

const SECTION_FILTERS: Array<{ key: SectionFilterKey; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'dialogue', label: 'Bài khóa' },
  { key: 'vocab', label: 'Từ vựng' },
  { key: 'grammar', label: 'Ngữ pháp' },
  { key: 'phonetics', label: 'Ngữ âm' },
  { key: 'practice', label: 'Luyện tập' },
];

const SECTION_LABELS: Record<SlideSection, string> = {
  cover: 'Bìa bài',
  objectives: 'Mục tiêu',
  dialogue: 'Bài khóa',
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  practice: 'Luyện tập',
  phonetics: 'Ngữ âm',
  summary: 'Tổng kết',
};

const SECTION_BADGE_COLORS: Record<SlideSection, string> = {
  cover: 'bg-[#C9372C]/10 text-[#C9372C] dark:bg-[#F87171]/15 dark:text-[#FCA5A5] border-[#C9372C]/25 dark:border-[#F87171]/30',
  objectives: 'bg-[#1D7A67]/10 text-[#1D7A67] dark:bg-[#34D399]/15 dark:text-[#6EE7B7] border-[#1D7A67]/25 dark:border-[#34D399]/30',
  dialogue: 'bg-[#2B5EB8]/10 text-[#2B5EB8] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD] border-[#2B5EB8]/25 dark:border-[#60A5FA]/30',
  vocab: 'bg-[#C4871D]/12 text-[#A06A0E] dark:bg-[#FBBF24]/15 dark:text-[#FCD34D] border-[#C4871D]/30 dark:border-[#FBBF24]/30',
  grammar: 'bg-[#7C3AED]/10 text-[#6D28D9] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD] border-[#7C3AED]/25 dark:border-[#A78BFA]/30',
  practice: 'bg-[#0F766E]/10 text-[#0F766E] dark:bg-[#2DD4BF]/15 dark:text-[#5EEAD4] border-[#0F766E]/25 dark:border-[#2DD4BF]/30',
  phonetics: 'bg-[#B45309]/10 text-[#B45309] dark:bg-[#F59E0B]/15 dark:text-[#FCD34D] border-[#B45309]/25 dark:border-[#F59E0B]/30',
  summary: 'bg-[#5C574F]/10 text-[#5C574F] dark:bg-[#A8A095]/15 dark:text-[#D6D0C6] border-[#5C574F]/25 dark:border-[#A8A095]/30',
};

function hasChineseChars(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

function isLikelyPinyin(text: string): boolean {
  return /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i.test(text) && !hasChineseChars(text);
}

const SlideDeckViewerInner: React.FC<SlideDeckViewerProps> = ({
  lessonNumber,
  slides,
  speechRate,
  onImportRequest,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionFilterKey>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [resolvedAudios, setResolvedAudios] = useState<Record<string, ResolvedMediaSource>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Stop speech when unmounting or switching lesson key
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const filterCounts = useMemo(() => {
    const counts: Record<SectionFilterKey, number> = {
      all: slides.length,
      dialogue: 0,
      vocab: 0,
      grammar: 0,
      phonetics: 0,
      practice: 0,
    };
    for (const s of slides) {
      if (s.section in counts) {
        counts[s.section as Exclude<SectionFilterKey, 'all'>] += 1;
      }
    }
    return counts;
  }, [slides]);

  const filteredSlides = useMemo(() => {
    if (sectionFilter === 'all') return slides;
    return slides.filter((s) => s.section === sectionFilter);
  }, [slides, sectionFilter]);

  const safeIndex = filteredSlides.length > 0 ? Math.min(currentIndex, filteredSlides.length - 1) : 0;
  const currentSlide = filteredSlides[safeIndex];

  const slideChineseText = useMemo(() => {
    if (!currentSlide) return '';
    return currentSlide.lines.filter((line) => hasChineseChars(line)).slice(0, 6).join('。');
  }, [currentSlide]);

  // Resolve embedded PPTX audio clips for the current slide
  useEffect(() => {
    let cancelled = false;
    if (!currentSlide || currentSlide.audioPaths.length === 0) {
      return;
    }

    const resolveAll = async () => {
      const entries = await Promise.all(
        currentSlide.audioPaths.map(async (audioPath, idx) => {
          const fname = audioPath.split('/').pop() || `slide-audio-${idx + 1}.mp3`;
          const syntheticAsset: AudioTrackAsset = {
            id: `pptx-${lessonNumber}-${fname}`,
            lessonNumber,
            source: 'pptx-embedded',
            label: `${lessonNumber}-S${currentSlide.slideNumber}`,
            title: `${currentSlide.heading} (${fname})`,
            localPath: audioPath,
            pptxAudioPath: audioPath,
            fallbackText: slideChineseText || currentSlide.heading,
          };
          const resolved = await resolveMediaSource(syntheticAsset);
          return [audioPath, resolved] as const;
        }),
      );

      if (!cancelled) {
        setResolvedAudios(Object.fromEntries(entries));
      }
    };

    void resolveAll();
    return () => {
      cancelled = true;
    };
  }, [currentSlide, lessonNumber, slideChineseText]);

  const visibleImages = useMemo(() => {
    if (!currentSlide) return [];
    return currentSlide.imagePaths.filter((imgPath) => {
      if (failedImages[imgPath]) return false;
      return isLocalMediaIndexed(imgPath);
    });
  }, [currentSlide, failedImages]);

  const handleFilterChange = (nextFilter: SectionFilterKey) => {
    setSectionFilter(nextFilter);
    setCurrentIndex(0);
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(filteredSlides.length - 1, prev + 1));
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleSpeakSlide = (textToSpeak: string) => {
    if (!textToSpeak.trim()) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    const started = speakChinese(textToSpeak, speechRate, () => {
      setIsSpeaking(false);
    });
    if (!started) {
      setIsSpeaking(false);
    }
  };

  if (slides.length === 0) {
    return (
      <div
        data-testid="slide-deck-viewer"
        className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-6 text-center"
      >
        <Layers className="w-8 h-8 mx-auto mb-2 text-[#5C574F] dark:text-[#A8A095]" />
        <p className="text-sm font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
          Chưa có dữ liệu slide cho Bài {lessonNumber}
        </p>
        {onImportRequest && (
          <button
            type="button"
            onClick={onImportRequest}
            className="mt-3 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2] cursor-pointer"
          >
            <FileUp className="w-4 h-4" />
            <span>Nhập file PPTX</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      data-testid="slide-deck-viewer"
      className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] overflow-hidden shadow-xs"
    >
      {/* Header + Section Filter Pills */}
      <div className="p-4 sm:p-5 border-b border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#25221E]/60">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#FCA5A5]">
              <Layers className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Slide bài giảng Bài {lessonNumber}
              </h3>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                {slides.length} slide từ giáo trình PPTX chính thức
              </p>
            </div>
          </div>

          <div
            data-testid="slide-counter"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F4EFE6] dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8]"
          >
            <span>
              Slide {filteredSlides.length > 0 ? safeIndex + 1 : 0} / {filteredSlides.length}
            </span>
            {currentSlide && sectionFilter !== 'all' && (
              <span className="text-[#5C574F] dark:text-[#A8A095] font-medium">
                (#{currentSlide.slideNumber})
              </span>
            )}
          </div>
        </div>

        {/* Section filter pills */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Lọc slide theo phần"
        >
          {SECTION_FILTERS.map((filter) => {
            const count = filterCounts[filter.key];
            const isActive = sectionFilter === filter.key;
            const isDisabled = filter.key !== 'all' && count === 0;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={isDisabled}
                data-testid={`slide-filter-${filter.key}`}
                onClick={() => handleFilterChange(filter.key)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  isActive
                    ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-xs cursor-pointer'
                    : isDisabled
                      ? 'bg-[#F4EFE6]/50 dark:bg-[#1C1A17]/40 text-[#5C574F]/45 dark:text-[#A8A095]/40 border-[#EAE3D5]/60 dark:border-[#342F29]/60 cursor-not-allowed'
                      : 'bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F4EFE6] dark:bg-[#25221E] text-[#5C574F] dark:text-[#A8A095]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Slide Content */}
      {currentSlide ? (
        <div className="p-4 sm:p-6 space-y-5">
          {/* Slide Top Meta + Prev/Next */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-lg border text-xs font-bold ${
                  SECTION_BADGE_COLORS[currentSlide.section]
                }`}
              >
                {SECTION_LABELS[currentSlide.section]}
              </span>
              <h4 className="text-base sm:text-lg font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                {currentSlide.heading || `Slide ${currentSlide.slideNumber}`}
              </h4>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="slide-prev-btn"
                onClick={handlePrev}
                disabled={safeIndex <= 0}
                aria-label="Slide trước"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#25221E] text-xs font-semibold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Trước</span>
              </button>
              <button
                type="button"
                data-testid="slide-next-btn"
                onClick={handleNext}
                disabled={safeIndex >= filteredSlides.length - 1}
                aria-label="Slide tiếp"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#25221E] text-xs font-semibold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span className="hidden sm:inline">Sau</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slide Body Grid: Text lines + Illustrations */}
          <div className={`grid gap-5 ${visibleImages.length > 0 ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
            <div className={visibleImages.length > 0 ? 'lg:col-span-7 space-y-2.5' : 'space-y-2.5'}>
              {currentSlide.lines.length > 0 ? (
                <div className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#141210] p-4 space-y-2.5">
                  {currentSlide.lines.map((line, idx) => {
                    const isHanzi = hasChineseChars(line);
                    const isPinyin = isLikelyPinyin(line);
                    return (
                      <div
                        key={`${currentSlide.slideNumber}-line-${idx}`}
                        className={`flex items-start justify-between gap-2 ${
                          idx > 0 ? 'pt-2 border-t border-[#EAE3D5]/60 dark:border-[#342F29]/60' : ''
                        }`}
                      >
                        <p
                          className={
                            isHanzi
                              ? 'font-hanzi text-lg sm:text-xl font-medium text-[#1C1B18] dark:text-[#F3EFE8] leading-relaxed'
                              : isPinyin
                                ? 'text-sm sm:text-base font-semibold text-[#2B5EB8] dark:text-[#60A5FA]'
                                : 'text-sm text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed'
                          }
                        >
                          {line}
                        </p>
                        {isHanzi && (
                          <button
                            type="button"
                            onClick={() => handleSpeakSlide(line)}
                            title={`Đọc câu: ${line}`}
                            aria-label={`Đọc câu: ${line}`}
                            className="inline-flex items-center justify-center shrink-0 min-w-[44px] min-h-[44px] rounded-xl text-[#C9372C] dark:text-[#FCA5A5] hover:bg-[#C9372C]/10 dark:hover:bg-[#F87171]/15 cursor-pointer transition-colors"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#EAE3D5] dark:border-[#342F29] p-4 text-sm text-[#5C574F] dark:text-[#A8A095]">
                  Slide trình chiếu trực quan (không có dòng văn bản rời).
                </div>
              )}
            </div>

            {visibleImages.length > 0 && (
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5C574F] dark:text-[#A8A095]">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Hình minh họa trên slide ({visibleImages.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  {visibleImages.map((imgPath, idx) => (
                    <div
                      key={imgPath}
                      className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FCFBF8] dark:bg-[#141210] p-2 flex items-center justify-center overflow-hidden"
                    >
                      <img
                        src={imgPath}
                        alt={`${currentSlide.heading || `Slide ${currentSlide.slideNumber}`} — minh họa ${idx + 1}`}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [imgPath]: true,
                          }))
                        }
                        className="max-h-56 w-auto max-w-full object-contain rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Slide Audio Playback Bar */}
          <div className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#F4EFE6]/70 dark:bg-[#25221E] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                <Volume2 className="w-4 h-4 text-[#C9372C] dark:text-[#FCA5A5]" />
                <span>
                  {currentSlide.audioPaths.length > 0
                    ? `Âm thanh gắn trên Slide #${currentSlide.slideNumber}`
                    : 'Đọc nội dung Slide bằng giọng AI'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {slideChineseText && (
                  <button
                    type="button"
                    data-testid="slide-tts-btn"
                    onClick={() => handleSpeakSlide(slideChineseText)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2] cursor-pointer"
                  >
                    {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
                    <span>{isSpeaking ? 'Dừng đọc AI' : 'Đọc tiếng Trung (AI)'}</span>
                  </button>
                )}

                {onImportRequest && currentSlide.audioPaths.length > 0 && (
                  <button
                    type="button"
                    onClick={onImportRequest}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>Nhập / Đồng bộ</span>
                  </button>
                )}
              </div>
            </div>

            {currentSlide.audioPaths.length > 0 && (
              <div className="space-y-2.5">
                {currentSlide.audioPaths.map((audioPath, idx) => {
                  const resolved = resolvedAudios[audioPath];
                  const fileName = audioPath.split('/').pop() || `Clip ${idx + 1}`;
                  const isPlayable =
                    resolved &&
                    (resolved.availability === 'local' || resolved.availability === 'imported') &&
                    Boolean(resolved.url);

                  return (
                    <div
                      key={audioPath}
                      className="rounded-xl bg-white dark:bg-[#1C1A17] border border-[#EAE3D5] dark:border-[#342F29] p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                          Clip PPTX #{idx + 1} ({fileName})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            isPlayable
                              ? 'bg-[#1D7A67]/12 text-[#1D7A67] dark:bg-[#34D399]/15 dark:text-[#6EE7B7]'
                              : 'bg-[#C4871D]/12 text-[#A06A0E] dark:bg-[#FBBF24]/15 dark:text-[#FCD34D]'
                          }`}
                        >
                          {resolved?.statusLabel ?? 'Đang kiểm tra tệp âm thanh...'}
                        </span>
                      </div>

                      {isPlayable && resolved?.url ? (
                        <audio
                          controls
                          src={resolved.url}
                          preload="none"
                          className="w-full h-11"
                          aria-label={`Audio slide ${currentSlide.slideNumber} - ${fileName}`}
                        />
                      ) : (
                        <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                          Chưa tìm thấy file MP3 gốc tại <code className="font-mono">{audioPath}</code>. Bạn có thể dùng nút &ldquo;Đọc tiếng Trung (AI)&rdquo; ở trên hoặc đồng bộ file PPTX audio.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Slide Strip Thumbnail / Quick Jump Rail */}
          <div className="pt-1">
            <div
              data-testid="slide-strip"
              className="flex items-center gap-2 overflow-x-auto pb-1.5"
              aria-label="Thanh chuyển nhanh slide"
            >
              {filteredSlides.map((slide, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={slide.slideNumber}
                    type="button"
                    data-testid={`slide-thumb-${slide.slideNumber}`}
                    onClick={() => {
                      setCurrentIndex(idx);
                      stopSpeaking();
                      setIsSpeaking(false);
                    }}
                    title={`Slide ${slide.slideNumber}: ${slide.heading}`}
                    className={`inline-flex items-center justify-center shrink-0 min-w-[44px] min-h-[44px] px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white border-[#C9372C] dark:border-[#DC4B40] shadow-xs'
                        : 'bg-[#FBF9F5] dark:bg-[#25221E] text-[#5C574F] dark:text-[#A8A095] border-[#EAE3D5] dark:border-[#342F29] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] hover:border-[#C9372C]/40'
                    }`}
                  >
                    #{slide.slideNumber}
                    {slide.audioPaths.length > 0 && (
                      <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 text-center text-sm text-[#5C574F] dark:text-[#A8A095]">
          Không có slide nào thuộc mục đã chọn.
        </div>
      )}
    </div>
  );
};

export const SlideDeckViewer: React.FC<SlideDeckViewerProps> = (props) => (
  <SlideDeckViewerInner key={`${props.lessonNumber}-${props.slides.length}`} {...props} />
);
