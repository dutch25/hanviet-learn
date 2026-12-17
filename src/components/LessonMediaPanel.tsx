import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Headphones,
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
  scope?: 'textbook' | 'workbook' | 'all';
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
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
  scope = 'all',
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
                <span>{isDriveOpen ? 'Ẩn trình phát Google Drive' : 'Phát bài nghe'}</span>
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
              <span>{isSpeakingThis ? 'Dừng đọc' : 'Nghe đọc mẫu'}</span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-[#5C574F] dark:text-[#A8A095]">
            Đang sẵn sàng phát bài nghe tiếp theo.
          </div>
        )}
      </div>
    );
  };

  return (
    <div data-testid="lesson-media-panel" className="space-y-4">
      {/* Textbook PPTX Audio Clips */}
      {(scope === 'all' || scope === 'textbook') && lessonMaterials.pptxAudio.length > 0 && (
        <section
          data-testid="media-textbook-audio"
          className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-[#FAF6EE]/80 dark:bg-[#211E1A] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#FCA5A5]">
                <Headphones className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                  File nghe Bài {lessonMaterials.lessonNumber}
                </h3>
                <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                  {lessonMaterials.pptxAudio.length} đoạn nghe trích từ bài giảng
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPptxClips((prev) => !prev)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-[#5C574F] dark:text-[#A8A095] hover:text-[#1C1B18] dark:hover:text-[#F3EFE8] cursor-pointer"
            >
              {showPptxClips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>{showPptxClips ? 'Thu gọn' : 'Mở danh sách nghe'}</span>
            </button>
          </div>

          {showPptxClips && (
            <div className="space-y-2">
              {lessonMaterials.pptxAudio.map((clip) => renderAudioTrack(clip))}
            </div>
          )}
        </section>
      )}

      {/* Workbook Audio (Google Drive SBT) */}
      {(scope === 'all' || scope === 'workbook') && lessonMaterials.workbookAudio.length > 0 && (
        <section
          data-testid="media-workbook-audio"
          className="rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] bg-white dark:bg-[#1C1A17] p-4 sm:p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1D7A67]/12 dark:bg-[#34D399]/15 text-[#1D7A67] dark:text-[#6EE7B7]">
              <Headphones className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                Bài nghe Sách Bài Tập (Bài {lessonMaterials.lessonNumber})
              </h3>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A095]">
                {lessonMaterials.workbookAudio.length} file nghe luyện tập
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {lessonMaterials.workbookAudio.map((track) => renderAudioTrack(track))}
          </div>
        </section>
      )}
    </div>
  );
};
