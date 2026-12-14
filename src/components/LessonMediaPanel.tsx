import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Film,
  Headphones,
  Lock,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  AudioTrackAsset,
  LessonMaterials,
  MaterialAvailability,
  PdfAsset,
  ResolvedMediaSource,
  VideoAsset,
} from '../types/materials';
import { getMediaAssetKey, resolveMediaSource } from '../utils/mediaStore';
import { speakChinese, stopSpeaking } from '../utils/speech';

export interface LessonMediaPanelProps {
  lessonMaterials: LessonMaterials;
  speechRate: number;
  importRevision: number;
  onOpenImporter: (presetFilter?: string) => void;
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function AvailabilityBadge({
  availability,
  label,
}: {
  availability?: MaterialAvailability;
  label?: string;
}) {
  const styles =
    availability === 'imported' || availability === 'local'
      ? 'bg-[#1D7A67]/12 text-[#1D7A67] dark:bg-[#34D399]/15 dark:text-[#6EE7B7] border-[#1D7A67]/25 dark:border-[#34D399]/30'
      : availability === 'remote-embed'
        ? 'bg-[#2B5EB8]/12 text-[#2B5EB8] dark:bg-[#60A5FA]/15 dark:text-[#93C5FD] border-[#2B5EB8]/25 dark:border-[#60A5FA]/30'
        : availability === 'tts-fallback'
          ? 'bg-[#C4871D]/12 text-[#A06A0E] dark:bg-[#FBBF24]/15 dark:text-[#FCD34D] border-[#C4871D]/30 dark:border-[#FBBF24]/30'
          : 'bg-[#5C574F]/10 text-[#5C574F] dark:bg-[#A8A095]/15 dark:text-[#D6D0C6] border-[#5C574F]/25 dark:border-[#A8A095]/30';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${styles}`}>
      {label ?? 'Đang kiểm tra...'}
    </span>
  );
}

export const LessonMediaPanel: React.FC<LessonMediaPanelProps> = ({
  lessonMaterials,
  speechRate,
  importRevision,
  onOpenImporter,
}) => {
  const [resolvedMap, setResolvedMap] = useState<Record<string, ResolvedMediaSource>>({});
  const [speakingState, setSpeakingState] = useState<{ lessonNumber: number; trackId: string } | null>(null);
  const [openDriveEmbeds, setOpenDriveEmbeds] = useState<Record<string, boolean>>({});
  const [showPptxClips, setShowPptxClips] = useState(false);

  const speakingTrackId =
    speakingState?.lessonNumber === lessonMaterials.lessonNumber ? speakingState.trackId : null;

  useEffect(() => {
    let cancelled = false;
    stopSpeaking();

    const allAssets: Array<AudioTrackAsset | VideoAsset | PdfAsset> = [
      ...lessonMaterials.textbookAudio,
      ...lessonMaterials.pptxAudio,
      ...lessonMaterials.workbookAudio,
      ...lessonMaterials.videos,
      ...lessonMaterials.pdfs,
    ];

    const resolveAll = async () => {
      const entries = await Promise.all(
        allAssets.map(async (asset) => {
          const key = getMediaAssetKey(asset);
          const resolved = await resolveMediaSource(asset);
          return [key, resolved] as const;
        }),
      );
      if (!cancelled) {
        setResolvedMap(Object.fromEntries(entries));
      }
    };

    void resolveAll();
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [lessonMaterials, lessonMaterials.lessonNumber, importRevision]);

  const handleToggleTts = (track: AudioTrackAsset, resolved?: ResolvedMediaSource) => {
    const text = resolved?.fallbackText ?? track.fallbackText ?? '';
    if (!text.trim()) return;

    if (speakingTrackId === track.id) {
      stopSpeaking();
      setSpeakingState(null);
      return;
    }

    const activeLesson = lessonMaterials.lessonNumber;
    setSpeakingState({ lessonNumber: activeLesson, trackId: track.id });
    const started = speakChinese(text, speechRate, () => {
      setSpeakingState((curr) =>
        curr && curr.lessonNumber === activeLesson && curr.trackId === track.id ? null : curr,
      );
    });
    if (!started) {
      setSpeakingState(null);
    }
  };

  const renderAudioTrack = (track: AudioTrackAsset) => {
    const key = getMediaAssetKey(track);
    const resolved = resolvedMap[key];
    const isPlayableFile =
      resolved &&
      (resolved.availability === 'local' || resolved.availability === 'imported') &&
      Boolean(resolved.url);
    const isDriveEmbed = resolved?.availability === 'remote-embed' && Boolean(resolved.embedUrl);
    const isTts = resolved?.availability === 'tts-fallback';
    const isDriveOpen = Boolean(openDriveEmbeds[track.id]);
    const isSpeakingThis = speakingTrackId === track.id;
    const durationText = formatDuration(track.durationSec);

    return (
      <div
        key={track.id}
        data-testid={`audio-track-${track.id}`}
        className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#141210] p-3.5 space-y-2.5"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#EAE3D5]/70 dark:bg-[#25221E] text-[11px] font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                {track.label}
              </span>
              <p className="text-sm font-semibold text-[#1C1B18] dark:text-[#F3EFE8]">
                {track.title}
              </p>
              {durationText && (
                <span className="text-xs text-[#5C574F] dark:text-[#A8A095] font-mono">
                  {durationText}
                </span>
              )}
            </div>
          </div>

          <AvailabilityBadge
            availability={resolved?.availability}
            label={resolved?.statusLabel}
          />
        </div>

        {isPlayableFile && resolved?.url ? (
          <audio
            controls
            src={resolved.url}
            preload="none"
            className="w-full h-11"
            aria-label={track.title}
          />
        ) : isDriveEmbed && resolved?.embedUrl ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid={`drive-embed-toggle-${track.id}`}
                onClick={() =>
                  setOpenDriveEmbeds((prev) => ({ ...prev, [track.id]: !prev[track.id] }))
                }
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2B5EB8]/10 dark:bg-[#60A5FA]/15 text-[#2B5EB8] dark:text-[#93C5FD] border border-[#2B5EB8]/25 dark:border-[#60A5FA]/30 hover:bg-[#2B5EB8]/15 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isDriveOpen ? 'Ẩn trình phát Google Drive' : 'Phát qua Google Drive'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenImporter('audio')}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>Nhập file / Đồng bộ</span>
              </button>

              {track.fallbackText && (
                <button
                  type="button"
                  onClick={() => handleToggleTts(track, resolved)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2] cursor-pointer"
                >
                  {isSpeakingThis ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
                  <span>{isSpeakingThis ? 'Dừng đọc AI' : 'Đọc mẫu AI'}</span>
                </button>
              )}
            </div>

            {isDriveOpen && (
              <iframe
                src={resolved.embedUrl}
                title={`Google Drive Audio: ${track.title}`}
                className="w-full h-24 rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white"
                allow="autoplay"
              />
            )}
          </div>
        ) : isTts ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid={`tts-fallback-btn-${track.id}`}
              onClick={() => handleToggleTts(track, resolved)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2] cursor-pointer"
            >
              {isSpeakingThis ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeakingThis ? 'Dừng giọng đọc AI' : 'Phát giọng đọc AI tích hợp'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenImporter('audio')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Nhập file / Đồng bộ</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C574F] dark:text-[#A8A095]">
            <span>Chưa có tệp âm thanh cục bộ.</span>
            <button
              type="button"
              onClick={() => onOpenImporter('audio')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Nhập file / Đồng bộ</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div data-testid="lesson-media-panel" className="space-y-5">
      {/* 1. Textbook Audio (SGK + PPTX) */}
      <section
        data-testid="media-textbook-audio"
        className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 sm:p-5 space-y-3.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#FCA5A5]">
              <Headphones className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Audio Giáo trình (SGK Bài {lessonMaterials.lessonNumber})
              </h3>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                {lessonMaterials.textbookAudio.length} track SGK · {lessonMaterials.pptxAudio.length} clip nhúng PPTX
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenImporter('audio')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FBF9F5] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Nhập file / Đồng bộ</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {lessonMaterials.textbookAudio.map((track) => renderAudioTrack(track))}
        </div>

        {lessonMaterials.pptxAudio.length > 0 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowPptxClips((prev) => !prev)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#5C574F] dark:text-[#A8A095] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] hover:bg-[#F4EFE6] dark:hover:bg-[#25221E] cursor-pointer"
            >
              {showPptxClips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>
                {showPptxClips
                  ? 'Ẩn danh sách clip audio trích từ PPTX'
                  : `Xem tất cả ${lessonMaterials.pptxAudio.length} clip audio trích từ PPTX`}
              </span>
            </button>

            {showPptxClips && (
              <div className="mt-2.5 space-y-2.5">
                {lessonMaterials.pptxAudio.map((clip) => renderAudioTrack(clip))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Cultural Video (CTIBooks) */}
      {lessonMaterials.videos.length > 0 && (
        <section
          data-testid="media-videos"
          className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 sm:p-5 space-y-3.5 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#2B5EB8]/10 dark:bg-[#60A5FA]/15 text-[#2B5EB8] dark:text-[#93C5FD]">
              <Film className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Video văn hóa & ngữ âm (CTIBooks)
              </h3>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                Video minh họa đi kèm Bài {lessonMaterials.lessonNumber}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {lessonMaterials.videos.map((video) => {
              const key = getMediaAssetKey(video);
              const resolved = resolvedMap[key];
              const hasPlayableVideo =
                resolved &&
                (resolved.availability === 'local' || resolved.availability === 'imported') &&
                Boolean(resolved.url);
              const bookUrl = `https://giaotrinhnewhsk.vn/me/books/${video.ctibooksBookId}`;

              return (
                <div
                  key={video.id}
                  data-testid={`video-asset-${video.id}`}
                  className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#141210] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                        {video.title}
                      </p>
                      <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                        Thời lượng: {formatDuration(video.durationSec)}
                      </p>
                    </div>
                    <AvailabilityBadge
                      availability={resolved?.availability}
                      label={resolved?.statusLabel}
                    />
                  </div>

                  {hasPlayableVideo && resolved?.url ? (
                    <video
                      controls
                      src={resolved.url}
                      preload="metadata"
                      className="w-full rounded-xl bg-black max-h-[380px]"
                      aria-label={video.title}
                    />
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 space-y-3">
                      <div className="flex items-start gap-2.5 text-xs text-[#5C574F] dark:text-[#A8A095]">
                        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#C4871D] dark:text-[#FBBF24]" />
                        <p>
                          Video này thuộc học liệu có đăng nhập trên <strong className="text-[#1C1B18] dark:text-[#F3EFE8]">giaotrinhnewhsk.vn</strong>. Nhập file MP4 đã tải hoặc đồng bộ qua CLI để phát trực tiếp ngoại tuyến.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          data-testid={`import-video-btn-${video.id}`}
                          onClick={() => onOpenImporter('video')}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] cursor-pointer"
                        >
                          <FileUp className="w-4 h-4" />
                          <span>Nhập video MP4</span>
                        </button>

                        <a
                          href={bookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Mở trên CTIBooks</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Workbook Audio (Google Drive SBT) */}
      <section
        data-testid="media-workbook-audio"
        className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 sm:p-5 space-y-3.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1D7A67]/12 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#6EE7B7]">
              <Headphones className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Audio Sổ tay bài tập (VBT / SBT Drive)
              </h3>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                {lessonMaterials.workbookAudio.length} file nghe luyện phát âm & bài tập Bài {lessonMaterials.lessonNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenImporter('audio')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FBF9F5] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#1D7A67]/50 cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Nhập file / Đồng bộ</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {lessonMaterials.workbookAudio.map((track) => renderAudioTrack(track))}
        </div>
      </section>

      {/* 4. PDF Resources (Textbook & Workbook Scripts / Answer Keys) */}
      <section
        data-testid="media-pdfs"
        className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 sm:p-5 space-y-3.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#C4871D]/12 dark:bg-[#FBBF24]/15 text-[#A06A0E] dark:text-[#FCD34D]">
              <FileText className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Tài liệu PDF (Đáp án & Nội dung bài nghe)
              </h3>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                Đáp án SGK, nội dung bài nghe VBT và đáp án VBT chính thức
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenImporter('pdf')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FBF9F5] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50 cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Nhập PDF</span>
          </button>
        </div>

        <div className="space-y-3">
          {lessonMaterials.pdfs.map((pdf) => {
            const key = getMediaAssetKey(pdf);
            const resolved = resolvedMap[key];
            const isPdfReady =
              resolved &&
              (resolved.availability === 'local' || resolved.availability === 'imported') &&
              Boolean(resolved.url);

            return (
              <div
                key={pdf.id}
                data-testid={`pdf-asset-${pdf.scope}`}
                className="rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FBF9F5] dark:bg-[#141210] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {pdf.title}
                    </p>
                    <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                      Dung lượng gốc: {formatBytes(pdf.sizeBytes)}
                    </p>
                  </div>
                  <AvailabilityBadge
                    availability={resolved?.availability}
                    label={resolved?.statusLabel}
                  />
                </div>

                {isPdfReady && resolved?.url ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={resolved.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Mở tab mới</span>
                      </a>
                      <a
                        href={resolved.url}
                        download={pdf.fileName}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1D7A67]/12 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#6EE7B7] border border-[#1D7A67]/25 dark:border-[#34D399]/30"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải PDF</span>
                      </a>
                    </div>

                    <iframe
                      src={resolved.url}
                      title={pdf.title}
                      className="w-full h-[460px] rounded-xl border border-[#EAE3D5] dark:border-[#342F29] bg-white"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-3.5 space-y-2.5">
                    <div className="flex items-start gap-2 text-xs text-[#5C574F] dark:text-[#A8A095]">
                      <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#C4871D] dark:text-[#FBBF24]" />
                      <span>
                        Chưa có tệp PDF này trong máy. Tải về từ CTIBooks rồi nhấn &ldquo;Nhập PDF&rdquo; để đọc trực tiếp tại đây.
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        data-testid={`import-pdf-btn-${pdf.scope}`}
                        onClick={() => onOpenImporter('pdf')}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] cursor-pointer"
                      >
                        <FileUp className="w-4 h-4" />
                        <span>Nhập PDF</span>
                      </button>

                      <a
                        href={pdf.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F4EFE6] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#EAE3D5] dark:border-[#342F29] hover:border-[#C9372C]/50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Mở link CTIBooks</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
